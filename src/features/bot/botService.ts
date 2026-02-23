import type { Case, Channel, Priority, Tipificacion } from '../../types';

// ── Tipificación por keywords ─────────────────────────────────────────────────

const TIPIFICACION_RULES: { keywords: string[]; tipo: Tipificacion }[] = [
  {
    keywords: ['pedido', 'entrega', 'demora', 'tardó', 'tardo', 'llegó tarde', 'llego tarde', 'retraso', 'demoró', 'demoro', 'no llegó', 'no llego'],
    tipo: 'Demora en entrega',
  },
  {
    keywords: ['cobro', 'factura', 'duplicado', 'cargo', 'precio', 'pago', 'cobrado', 'monto', 'descuento', 'sobreprecios', 'sobrecobro'],
    tipo: 'Cobro incorrecto',
  },
  {
    keywords: ['defectuoso', 'roto', 'dañado', 'daño', 'dano', 'falla', 'fallo', 'no funciona', 'averiado', 'incompleto', 'mal estado'],
    tipo: 'Producto defectuoso',
  },
  {
    keywords: ['atención', 'atencion', 'trato', 'personal', 'mala', 'grosero', 'empleado', 'empleados', 'mal trato', 'maltrato', 'descortés'],
    tipo: 'Mala atención',
  },
  {
    keywords: ['no prestaron', 'no realizaron', 'no hicieron', 'cancelaron', 'cancelado', 'no cumplieron', 'incumplimiento', 'no ejecutaron'],
    tipo: 'Servicio no prestado',
  },
  {
    keywords: ['información', 'informacion', 'datos', 'incorrecto', 'error', 'erróneo', 'equivocado', 'publicado', 'anunciado', 'engaño'],
    tipo: 'Información incorrecta',
  },
];

export function tipifyCase(description: string): Tipificacion {
  const lower = description.toLowerCase();
  for (const rule of TIPIFICACION_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.tipo;
    }
  }
  return 'Otro';
}

// ── Prioridad ─────────────────────────────────────────────────────────────────

const HIGH_PRIORITY_KEYWORDS = [
  'urgente', 'inmediato', 'emergencia', 'crítico', 'critico',
  'fraude', 'denuncia', 'robo', 'ilegal', 'estafa',
];

export function calculatePriority(tipificacion: Tipificacion, description: string): Priority {
  const lower = description.toLowerCase();
  if (HIGH_PRIORITY_KEYWORDS.some((kw) => lower.includes(kw))) return 'Alta';

  switch (tipificacion) {
    case 'Cobro incorrecto':      return 'Alta';
    case 'Producto defectuoso':   return 'Media';
    case 'Demora en entrega':     return 'Media';
    case 'Servicio no prestado':  return 'Media';
    case 'Mala atención':         return 'Baja';
    case 'Información incorrecta':return 'Baja';
    default:                      return 'Baja';
  }
}

// ── Respuestas del bot ────────────────────────────────────────────────────────

const BOT_RESPONSES: Record<Tipificacion, string[]> = {
  'Producto defectuoso': [
    'Hola {client}, lamentamos que hayas recibido un producto en mal estado. Hemos registrado tu reclamo con el código {id}. Nuestro equipo de calidad lo revisará en las próximas 24 horas.',
    'Estimado/a {client}, recibimos tu reporte sobre el producto defectuoso. El caso {id} ya fue registrado. Por favor conserva el producto hasta que un agente se comunique contigo.',
    'Gracias por avisarnos, {client}. Tu reclamo {id} sobre producto defectuoso ha sido escalado a prioridad {priority}. Te contactaremos pronto para coordinar la devolución o reposición.',
  ],
  'Demora en entrega': [
    'Hola {client}, entendemos tu preocupación por la demora en tu pedido. Registramos el caso {id} y ya estamos verificando el estado de tu entrega con el área logística.',
    'Estimado/a {client}, tu reclamo {id} por demora ha sido registrado. En las próximas horas un agente te informará la nueva fecha estimada de entrega.',
    'Gracias por comunicarte, {client}. Hemos tomado nota de la demora en tu pedido (caso {id}). Lamentamos el inconveniente y trabajamos para resolverlo a la brevedad.',
  ],
  'Cobro incorrecto': [
    'Hola {client}, recibimos tu reclamo {id} sobre un cobro que no reconoces. Este caso es de alta prioridad. Nuestro equipo financiero lo revisará en menos de 2 horas hábiles.',
    'Estimado/a {client}, entendemos la urgencia de un cobro incorrecto. El caso {id} fue registrado como prioritario. Te solicitamos que conserves tus comprobantes de pago para agilizar la revisión.',
    'Gracias, {client}. El reclamo {id} por cobro incorrecto fue enviado directamente al área de facturación. Te notificaremos en breve con los resultados de la revisión.',
  ],
  'Mala atención': [
    'Hola {client}, lamentamos la experiencia que tuviste con nuestro equipo. Tu reclamo {id} ha sido registrado y será revisado por el área de Recursos Humanos para tomar las medidas correspondientes.',
    'Estimado/a {client}, agradecemos que nos hayas comunicado este inconveniente. El caso {id} fue derivado a supervisión para su seguimiento. Nos comprometemos a mejorar nuestro servicio.',
    'Gracias por tu reporte, {client}. El reclamo {id} sobre la atención recibida ayudará a mejorar nuestros estándares. En breve un supervisor se comunicará contigo.',
  ],
  'Servicio no prestado': [
    'Hola {client}, entendemos la frustración de no recibir el servicio contratado. Registramos el caso {id} y nuestro equipo de operaciones lo atenderá con prioridad.',
    'Estimado/a {client}, tu reclamo {id} por servicio no prestado ya está en manos del área correspondiente. Te contactaremos para reprogramar o gestionar un reembolso según corresponda.',
    'Gracias por comunicarte, {client}. El caso {id} fue escalado al equipo de operaciones. Nos comprometemos a resolver esta situación en el menor tiempo posible.',
  ],
  'Información incorrecta': [
    'Hola {client}, lamentamos la confusión generada por información incorrecta. Registramos el caso {id} y ya notificamos al área de marketing para corregir la publicación.',
    'Estimado/a {client}, tu reclamo {id} sobre información incorrecta ha sido recibido. Un agente te contactará para aclarar los detalles y ofrecerte las condiciones correctas.',
    'Gracias, {client}. El caso {id} fue derivado al área correspondiente. Nos comprometemos a brindar información clara y verificada en todos nuestros canales.',
  ],
  'Otro': [
    'Hola {client}, recibimos tu mensaje y registramos tu reclamo con el código {id}. Un agente revisará tu caso y se comunicará contigo pronto.',
    'Estimado/a {client}, gracias por contactarnos. Tu reclamo {id} ha sido registrado exitosamente. Nuestro equipo lo atenderá a la brevedad.',
    'Gracias por comunicarte, {client}. Hemos tomado nota de tu caso ({id}) y lo procesaremos lo antes posible. Disculpa los inconvenientes.',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateBotResponse(
  caseId: string,
  tipificacion: Tipificacion,
  client: string,
  priority: Priority
): string {
  const template = pick(BOT_RESPONSES[tipificacion]);
  return template
    .replace(/{client}/g, client)
    .replace(/{id}/g, caseId)
    .replace(/{priority}/g, priority.toLowerCase());
}

// ── Resumen para derivación a agente ─────────────────────────────────────────

export function generateAgentSummary(caseData: Case): string {
  const msgCount = caseData.messages.length;
  const clientMsgs = caseData.messages.filter((m) => m.sender === 'client').length;
  return `RESUMEN DEL CASO ${caseData.id}

Cliente: ${caseData.client}
Canal: ${caseData.channel}
Fecha de ingreso: ${new Date(caseData.createdAt).toLocaleString('es-ES')}
Tipificación: ${caseData.tipificacion ?? 'No tipificado'}
Prioridad: ${caseData.priority ?? 'No definida'}

Descripción del reclamo:
"${caseData.description}"

Historial de conversación: ${msgCount} mensaje${msgCount !== 1 ? 's' : ''} (${clientMsgs} del cliente).

El bot ya respondió con acuse de recibo. Se requiere intervención humana para resolver el caso. Por favor revisar la conversación completa antes de responder al cliente.`;
}

// ── Auto-asignación por menor carga ──────────────────────────────────────────

export function autoAssign(responsibles: string[], cases: Case[]): string | null {
  if (responsibles.length === 0) return null;
  const load: Record<string, number> = {};
  for (const r of responsibles) load[r] = 0;
  for (const c of cases) {
    if (c.responsible && c.status !== 'Cerrado' && load[c.responsible] !== undefined) {
      load[c.responsible]++;
    }
  }
  return responsibles.reduce((min, r) => (load[r] < load[min] ? r : min), responsibles[0]);
}

// ── Mensajes de muestra para el simulador RRSS ───────────────────────────────

export interface SampleMessage {
  channel: Channel;
  client: string;
  message: string;
}

export const RRSS_SAMPLE_MESSAGES: SampleMessage[] = [
  {
    channel: 'Instagram',
    client: '@maria_gomez92',
    message: 'Me llegó el pedido completamente roto y nadie me responde!! Ya van 3 días. Quiero mi reembolso urgente.',
  },
  {
    channel: 'Facebook',
    client: 'Carlos Mendoza',
    message: 'Tienen un cobro duplicado en mi tarjeta. El viernes me descontaron dos veces el mismo monto. Necesito solución YA.',
  },
  {
    channel: 'WhatsApp',
    client: '+51 987 654 321',
    message: 'Buen día, hice un pedido hace 15 días y todavía no llega. El servicio de entrega no da información. Por favor ayúdenme.',
  },
  {
    channel: 'Instagram',
    client: '@tienda_el_sol',
    message: 'El producto que recibimos no corresponde con lo que pedimos. La factura dice un modelo y nos enviaron otro completamente diferente.',
  },
  {
    channel: 'Facebook',
    client: 'Rosa Huanca',
    message: 'Una de sus empleadas me trató muy mal cuando fui a reclamar. Fue muy grosera y no me quiso atender. Esto no puede quedar así.',
  },
  {
    channel: 'WhatsApp',
    client: '+51 912 345 678',
    message: 'Contraté el servicio técnico para el lunes y nunca llegaron. Ya son las 6pm y nadie me avisa nada. Quiero cancelar y que me devuelvan el dinero.',
  },
  {
    channel: 'Instagram',
    client: '@panaderia_esquina',
    message: 'En su web publicaron un precio y en tienda me cobraron el doble. Eso es publicidad engañosa. Exijo que cumplan con el precio anunciado.',
  },
  {
    channel: 'Facebook',
    client: 'Diego Salazar',
    message: 'El equipo que instalaron hace 3 días ya falló. Hace un ruido horrible y deja de funcionar a ratos. El soporte no contesta.',
  },
  {
    channel: 'WhatsApp',
    client: '+51 945 123 456',
    message: 'Mi pedido llegó incompleto. Según la descripción debía traer 3 accesorios y solo vino con 1. Necesito que me envíen lo que falta.',
  },
  {
    channel: 'Instagram',
    client: '@ferreteria_central',
    message: 'El producto que compraron para nosotros tiene una falla desde el primer día. Ya lo llevamos al técnico y dijo que es de fábrica. Queremos cambio.',
  },
  {
    channel: 'Facebook',
    client: 'Ana Castillo',
    message: 'Me prometieron que el servicio incluía instalación gratuita y ahora me cobran extra. Eso no estaba en el contrato. Esto es un fraude.',
  },
  {
    channel: 'WhatsApp',
    client: '+51 901 234 567',
    message: 'Buenos días, hice una compra online y me llegó una confirmación de pago pero no tengo número de pedido. No sé si mi orden está registrada.',
  },
  {
    channel: 'Instagram',
    client: '@cafe_aroma_lima',
    message: 'La promoción que publicaron en sus stories ya no está disponible cuando voy a pagar. Incumplimiento de oferta publicada en redes sociales.',
  },
  {
    channel: 'Facebook',
    client: 'Luis Torres',
    message: 'Después de comprar en su tienda online empecé a recibir spam y mensajes extraños. Creo que filtraron mis datos personales. Exijo una explicación.',
  },
  {
    channel: 'WhatsApp',
    client: '+51 978 456 123',
    message: 'Pedí cambio de talla hace una semana y todavía no me dan solución. La tienda dice que no aceptan devoluciones pero el producto está sin usar.',
  },
];
