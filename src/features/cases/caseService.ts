import type { Case, CaseStatus } from '../../types';
import { generateSeedData } from '../../utils/seed';
import { generateId } from '../../utils/formatters';

const CASES_KEY = 'r360_cases';
const SEQ_KEY = 'r360_seq';
const RESPONSIBLES_KEY = 'r360_responsibles';

function loadCases(): Case[] {
  const raw = localStorage.getItem(CASES_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as Case[];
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
