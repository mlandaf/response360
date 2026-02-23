import type { Case, CaseSource, CaseStatus, Channel } from '../types';
import { generateId } from './formatters';
import { DEFAULT_RESPONSIBLES } from '../types';
import { tipifyCase, calculatePriority, generateBotResponse } from '../features/bot/botService';

const CLIENTS = [
  'Distribuidora El Sol', 'Panadería La Esquina', 'Taller Mecánico Ruiz',
  'Farmacia San José', 'Librería Lecturas', 'Café Aroma', 'Ferretería Central',
  'Tienda Moda Plus', 'Restaurante Don Pedro', 'Electrónica López',
  'Peluquería Style', 'Gimnasio PowerFit', 'Clínica Dental Sonrisa',
  'Hotel Bella Vista', 'Imprenta Rápida', 'Floristería Margarita',
  'Zapatería el Paso', 'Veterinaria Amigos', 'Pastelería Dulce Hogar',
  'Lavandería Express', 'Óptica Visión Clara', 'Papelería Creativos',
  'Barbería Classic', 'Joyería Brillante', 'Carnicería El Gaucho',
  'Verdulería Fresca', 'Heladería Polar', 'Pizzería Napoli',
  'Carpintería Madera Noble', 'Autolavado Brillo',
];

const DESCRIPTIONS = [
  'El cliente reporta que su pedido llegó con productos dañados y solicita reembolso completo.',
  'Reclamo por cobro duplicado en la tarjeta de crédito por la compra realizada la semana pasada.',
  'El servicio contratado no fue entregado en la fecha acordada, solicitan compensación.',
  'Producto recibido no corresponde con lo solicitado en la orden de compra original.',
  'Queja por mala atención del personal de servicio al cliente en la sucursal principal.',
  'Solicitan garantía por producto defectuoso adquirido hace menos de un mes.',
  'Reclamo por demora excesiva en la entrega del pedido, ya pasaron más de 15 días.',
  'El cliente indica que la factura tiene datos incorrectos y necesita corrección urgente.',
  'Problema con la instalación del servicio contratado, el técnico no se presentó.',
  'Reclamo por diferencia de precio entre lo publicado en la web y lo cobrado en tienda.',
  'El cliente reporta fallas recurrentes en el producto desde el primer día de uso.',
  'Solicitan devolución de dinero por servicio no prestado según contrato firmado.',
  'Queja por ruido excesivo del equipo instalado, no cumple con especificaciones prometidas.',
  'El cliente no recibió la confirmación de su pedido y desconoce el estado del mismo.',
  'Reclamo por incumplimiento de promoción anunciada en redes sociales de la empresa.',
  'Producto llegó incompleto, faltan accesorios incluidos según la descripción del paquete.',
  'El cliente reporta que el soporte técnico no resolvió su problema después de tres contactos.',
  'Solicitan cambio de producto por talla incorrecta, pero la tienda no acepta devoluciones.',
  'Reclamo por filtración de datos personales después de realizar compra en línea.',
  'El servicio de postventa no responde a las solicitudes realizadas hace más de una semana.',
];

const RRSS_CLIENTS: Record<string, string[]> = {
  Instagram: ['@maria_g', '@pedro_r', '@lucia92', '@tienda_sol', '@cafe_lima'],
  Facebook: ['Carlos Mendoza', 'Rosa Huanca', 'Luis Torres', 'Ana Castillo', 'Diego Salazar'],
  WhatsApp: ['+51 987 654 321', '+51 912 345 678', '+51 945 123 456', '+51 901 234 567'],
};

const ALL_CHANNELS: Channel[] = ['WhatsApp', 'Instagram', 'Facebook', 'Email', 'Teléfono', 'Presencial', 'Web'];
const STATUSES: CaseStatus[] = ['Pendiente', 'En proceso', 'Cerrado'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  d.setHours(Math.floor(Math.random() * 12) + 8, Math.floor(Math.random() * 60));
  return d.toISOString();
}

function getSource(channel: Channel): CaseSource {
  if (['Instagram', 'Facebook', 'WhatsApp'].includes(channel)) return 'rrss';
  if (channel === 'Presencial') return 'presencial';
  return 'manual';
}

function getRrssClient(channel: Channel): string {
  const options = RRSS_CLIENTS[channel as keyof typeof RRSS_CLIENTS];
  if (options) return randomItem(options);
  return randomItem(CLIENTS);
}

export function generateSeedData(count: number = 60): Case[] {
  const cases: Case[] = [];

  for (let i = 1; i <= count; i++) {
    const status = randomItem(STATUSES);
    const channel = randomItem(ALL_CHANNELS);
    const source = getSource(channel);
    const createdAt = randomDate(45);
    const responsible = Math.random() > 0.2 ? randomItem(DEFAULT_RESPONSIBLES) : null;
    const date = createdAt.split('T')[0];
    const description = randomItem(DESCRIPTIONS);
    const client = source === 'rrss' ? getRrssClient(channel) : randomItem(CLIENTS);
    const id = generateId(i);

    const tipificacion = tipifyCase(description);
    const priority = calculatePriority(tipificacion, description);

    const history: Case['history'] = [];

    if (status === 'En proceso' || status === 'Cerrado') {
      const ts = new Date(new Date(createdAt).getTime() + 3600000 * (1 + Math.random() * 24));
      history.push({
        timestamp: ts.toISOString(),
        user: 'Admin',
        fromStatus: 'Pendiente',
        toStatus: 'En proceso',
        note: 'Caso asignado para revisión.',
      });
    }

    if (status === 'Cerrado') {
      const lastTs = history.length > 0 ? new Date(history[history.length - 1].timestamp) : new Date(createdAt);
      const ts = new Date(lastTs.getTime() + 3600000 * (2 + Math.random() * 48));
      history.push({
        timestamp: ts.toISOString(),
        user: 'Admin',
        fromStatus: 'En proceso',
        toStatus: 'Cerrado',
        note: 'Caso resuelto satisfactoriamente.',
      });
    }

    const messages: Case['messages'] = [];
    if (source === 'rrss') {
      const botMsgTs = new Date(new Date(createdAt).getTime() + 60000).toISOString();
      messages.push({
        id: `msg-${i}-1`,
        sender: 'client',
        senderName: client,
        content: description,
        timestamp: createdAt,
      });
      messages.push({
        id: `msg-${i}-2`,
        sender: 'bot',
        senderName: 'Bot Response360',
        content: generateBotResponse(id, tipificacion, client, priority),
        timestamp: botMsgTs,
      });
    }

    cases.push({
      id,
      client,
      channel,
      date,
      description,
      responsible,
      status,
      createdAt,
      closedAt: status === 'Cerrado' && history.length > 0
        ? history[history.length - 1].timestamp
        : null,
      history,
      source,
      tipificacion,
      priority,
      messages,
      aiSummary: null,
      isEscalated: false,
    });
  }

  return cases;
}
