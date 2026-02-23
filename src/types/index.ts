export type CaseStatus = 'Pendiente' | 'En proceso' | 'Cerrado';

export type Channel =
  | 'WhatsApp'
  | 'Instagram'
  | 'Facebook'
  | 'Email'
  | 'Teléfono'
  | 'Presencial'
  | 'Web';

export type Tipificacion =
  | 'Producto defectuoso'
  | 'Demora en entrega'
  | 'Cobro incorrecto'
  | 'Mala atención'
  | 'Servicio no prestado'
  | 'Información incorrecta'
  | 'Otro';

export type Priority = 'Alta' | 'Media' | 'Baja';

export type CaseSource = 'rrss' | 'presencial' | 'manual';

export interface Message {
  id: string;
  sender: 'client' | 'bot' | 'agent';
  senderName: string;
  content: string;
  timestamp: string;
}

export interface HistoryEvent {
  timestamp: string;
  user: string;
  fromStatus: CaseStatus;
  toStatus: CaseStatus;
  note: string;
}

export interface Case {
  id: string;
  client: string;
  channel: Channel;
  date: string;
  description: string;
  responsible: string | null;
  status: CaseStatus;
  createdAt: string;
  closedAt: string | null;
  history: HistoryEvent[];
  source: CaseSource;
  tipificacion: Tipificacion | null;
  priority: Priority | null;
  messages: Message[];
  aiSummary: string | null;
  isEscalated: boolean;
}

export interface UserSession {
  username: string;
  loggedInAt: string;
}

export const CHANNELS: Channel[] = [
  'WhatsApp',
  'Instagram',
  'Facebook',
  'Email',
  'Teléfono',
  'Presencial',
  'Web',
];

export const RRSS_CHANNELS: Channel[] = ['Instagram', 'Facebook', 'WhatsApp'];

export const STATUSES: CaseStatus[] = ['Pendiente', 'En proceso', 'Cerrado'];

export const TIPIFICACIONES: Tipificacion[] = [
  'Producto defectuoso',
  'Demora en entrega',
  'Cobro incorrecto',
  'Mala atención',
  'Servicio no prestado',
  'Información incorrecta',
  'Otro',
];

export const PRIORITIES: Priority[] = ['Alta', 'Media', 'Baja'];

export const DEFAULT_RESPONSIBLES = ['María', 'José', 'Carla', 'Diego'];
