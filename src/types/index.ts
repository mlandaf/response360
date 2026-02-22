export type CaseStatus = 'Pendiente' | 'En proceso' | 'Cerrado';

export type Channel =
  | 'WhatsApp'
  | 'Instagram'
  | 'Facebook'
  | 'Email'
  | 'Teléfono'
  | 'Presencial'
  | 'Web';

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

export const STATUSES: CaseStatus[] = ['Pendiente', 'En proceso', 'Cerrado'];

export const DEFAULT_RESPONSIBLES = ['María', 'José', 'Carla', 'Diego'];
