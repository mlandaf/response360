import type { Case, CaseStatus, Channel, Message } from '../../types';
import { generateSeedData } from '../../utils/seed';
import { generateId } from '../../utils/formatters';
import {
  tipifyCase,
  calculatePriority,
  generateBotResponse,
  generateAgentSummary,
  autoAssign,
} from '../bot/botService';

const CASES_KEY = 'r360_cases';
const SEQ_KEY = 'r360_seq';
const RESPONSIBLES_KEY = 'r360_responsibles';

function loadCases(): Case[] {
  const raw = localStorage.getItem(CASES_KEY);
  if (raw) {
    try {
      // Use unknown[] so TypeScript allows nullish-coalescing for legacy fields
      const parsed = JSON.parse(raw) as unknown[];
      return parsed.map((c): Case => {
        const r = c as Record<string, unknown>;
        return {
          ...(r as unknown as Case),
          source: (r.source as Case['source']) ?? 'manual',
          tipificacion: (r.tipificacion as Case['tipificacion']) ?? null,
          priority: (r.priority as Case['priority']) ?? null,
          messages: (r.messages as Case['messages']) ?? [],
          aiSummary: (r.aiSummary as Case['aiSummary']) ?? null,
          isEscalated: (r.isEscalated as boolean) ?? false,
        };
      });
    } catch {
      return [];
    }
  }
  return [];
}

function saveCases(cases: Case[]): void {
  localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}

function getSeq(): number {
  const raw = localStorage.getItem(SEQ_KEY);
  return raw ? parseInt(raw, 10) : 0;
}

function setSeq(n: number): void {
  localStorage.setItem(SEQ_KEY, String(n));
}

function newMsgId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const caseService = {
  init(): Case[] {
    let cases = loadCases();
    if (cases.length === 0) {
      cases = generateSeedData(60);
      saveCases(cases);
      setSeq(cases.length);
    } else if (getSeq() === 0) {
      setSeq(cases.length);
    }
    return cases;
  },

  getAll(): Case[] {
    return loadCases();
  },

  getById(id: string): Case | undefined {
    return loadCases().find((c) => c.id === id);
  },

  create(data: {
    client: string;
    channel: Case['channel'];
    date: string;
    description: string;
    responsible: string | null;
  }): Case {
    const cases = loadCases();
    const seq = getSeq() + 1;
    setSeq(seq);

    const tipificacion = tipifyCase(data.description);
    const priority = calculatePriority(tipificacion, data.description);

    const newCase: Case = {
      id: generateId(seq),
      client: data.client,
      channel: data.channel,
      date: data.date,
      description: data.description,
      responsible: data.responsible,
      status: 'Pendiente',
      createdAt: new Date().toISOString(),
      closedAt: null,
      history: [],
      source: 'manual',
      tipificacion,
      priority,
      messages: [],
      aiSummary: null,
      isEscalated: false,
    };

    cases.unshift(newCase);
    saveCases(cases);
    return newCase;
  },

  createFromRRSS(data: {
    client: string;
    channel: Channel;
    description: string;
  }): Case {
    const cases = loadCases();
    const seq = getSeq() + 1;
    setSeq(seq);

    const id = generateId(seq);
    const tipificacion = tipifyCase(data.description);
    const priority = calculatePriority(tipificacion, data.description);
    const now = new Date().toISOString();
    const botTs = new Date(Date.now() + 2000).toISOString();

    const messages: Message[] = [
      {
        id: newMsgId(),
        sender: 'client',
        senderName: data.client,
        content: data.description,
        timestamp: now,
      },
      {
        id: newMsgId(),
        sender: 'bot',
        senderName: 'Bot Response360',
        content: generateBotResponse(id, tipificacion, data.client, priority),
        timestamp: botTs,
      },
    ];

    const newCase: Case = {
      id,
      client: data.client,
      channel: data.channel,
      date: now.split('T')[0],
      description: data.description,
      responsible: null,
      status: 'Pendiente',
      createdAt: now,
      closedAt: null,
      history: [],
      source: 'rrss',
      tipificacion,
      priority,
      messages,
      aiSummary: null,
      isEscalated: false,
    };

    cases.unshift(newCase);
    saveCases(cases);
    return newCase;
  },

  createPresencial(data: {
    client: string;
    description: string;
    responsibles: string[];
  }): Case {
    const cases = loadCases();
    const seq = getSeq() + 1;
    setSeq(seq);

    const tipificacion = tipifyCase(data.description);
    const priority = calculatePriority(tipificacion, data.description);
    const responsible = autoAssign(data.responsibles, cases);
    const now = new Date().toISOString();

    const newCase: Case = {
      id: generateId(seq),
      client: data.client,
      channel: 'Presencial',
      date: now.split('T')[0],
      description: data.description,
      responsible,
      status: 'Pendiente',
      createdAt: now,
      closedAt: null,
      history: [],
      source: 'presencial',
      tipificacion,
      priority,
      messages: [],
      aiSummary: null,
      isEscalated: false,
    };

    cases.unshift(newCase);
    saveCases(cases);
    return newCase;
  },

  updateStatus(
    id: string,
    newStatus: CaseStatus,
    note: string = ''
  ): Case | undefined {
    const cases = loadCases();
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;

    const c = { ...cases[idx] };
    const oldStatus = c.status;

    c.history = [
      ...c.history,
      {
        timestamp: new Date().toISOString(),
        user: 'Admin',
        fromStatus: oldStatus,
        toStatus: newStatus,
        note,
      },
    ];
    c.status = newStatus;

    if (newStatus === 'Cerrado') {
      c.closedAt = new Date().toISOString();
    } else {
      c.closedAt = null;
    }

    cases[idx] = c;
    saveCases(cases);
    return c;
  },

  assignResponsible(id: string, responsible: string | null): Case | undefined {
    const cases = loadCases();
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;

    cases[idx] = { ...cases[idx], responsible };
    saveCases(cases);
    return cases[idx];
  },

  escalateCase(id: string, responsible: string): Case | undefined {
    const cases = loadCases();
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;

    const c = { ...cases[idx] };
    const aiSummary = generateAgentSummary(c);
    const now = new Date().toISOString();

    c.isEscalated = true;
    c.responsible = responsible;
    c.aiSummary = aiSummary;
    c.history = [
      ...c.history,
      {
        timestamp: now,
        user: 'Bot',
        fromStatus: c.status,
        toStatus: 'En proceso',
        note: `Derivado a agente: ${responsible}. Resumen IA generado.`,
      },
    ];
    if (c.status === 'Pendiente') {
      c.status = 'En proceso';
    }

    cases[idx] = c;
    saveCases(cases);
    return c;
  },

  addMessage(
    id: string,
    msg: Omit<Message, 'id' | 'timestamp'>
  ): Case | undefined {
    const cases = loadCases();
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;

    const newMsg: Message = {
      ...msg,
      id: newMsgId(),
      timestamp: new Date().toISOString(),
    };

    cases[idx] = {
      ...cases[idx],
      messages: [...cases[idx].messages, newMsg],
    };
    saveCases(cases);
    return cases[idx];
  },

  getResponsibles(): string[] {
    const raw = localStorage.getItem(RESPONSIBLES_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as string[];
      } catch {
        // fall through
      }
    }
    const defaults = ['María', 'José', 'Carla', 'Diego'];
    localStorage.setItem(RESPONSIBLES_KEY, JSON.stringify(defaults));
    return defaults;
  },

  saveResponsibles(list: string[]): void {
    localStorage.setItem(RESPONSIBLES_KEY, JSON.stringify(list));
  },
};
