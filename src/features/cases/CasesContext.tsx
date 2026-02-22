import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
} from 'react';
import type { Case, CaseStatus } from '../../types';
import { caseService } from './caseService';

interface CasesState {
  cases: Case[];
  responsibles: string[];
  loaded: boolean;
}

type CasesAction =
  | { type: 'INIT'; cases: Case[]; responsibles: string[] }
  | { type: 'ADD'; newCase: Case }
  | { type: 'UPDATE'; updated: Case }
  | { type: 'SET_RESPONSIBLES'; list: string[] };

function casesReducer(state: CasesState, action: CasesAction): CasesState {
  switch (action.type) {
    case 'INIT':
      return { ...state, cases: action.cases, responsibles: action.responsibles, loaded: true };
    case 'ADD':
      return { ...state, cases: [action.newCase, ...state.cases] };
    case 'UPDATE':
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.updated.id ? action.updated : c
        ),
      };
    case 'SET_RESPONSIBLES':
      return { ...state, responsibles: action.list };
    default:
      return state;
  }
}

interface CasesContextType {
  cases: Case[];
  responsibles: string[];
  loaded: boolean;
  createCase: (data: {
    client: string;
    channel: Case['channel'];
    date: string;
    description: string;
    responsible: string | null;
  }) => Case;
  changeStatus: (id: string, status: CaseStatus, note?: string) => Case | undefined;
  assignResponsible: (id: string, responsible: string | null) => Case | undefined;
  getCaseById: (id: string) => Case | undefined;
  updateResponsibles: (list: string[]) => void;
}

const CasesContext = createContext<CasesContextType | undefined>(undefined);

export function CasesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(casesReducer, {
    cases: [],
    responsibles: [],
    loaded: false,
  });

  useEffect(() => {
    const cases = caseService.init();
    const responsibles = caseService.getResponsibles();
    dispatch({ type: 'INIT', cases, responsibles });
  }, []);

  const createCase: CasesContextType['createCase'] = (data) => {
    const newCase = caseService.create(data);
    dispatch({ type: 'ADD', newCase });
    return newCase;
  };

  const changeStatus: CasesContextType['changeStatus'] = (id, status, note) => {
    const updated = caseService.updateStatus(id, status, note);
    if (updated) dispatch({ type: 'UPDATE', updated });
    return updated;
  };

  const assignResponsible: CasesContextType['assignResponsible'] = (
    id,
    responsible
  ) => {
    const updated = caseService.assignResponsible(id, responsible);
    if (updated) dispatch({ type: 'UPDATE', updated });
    return updated;
  };

  const getCaseById = (id: string) => state.cases.find((c) => c.id === id);

  const updateResponsibles = (list: string[]) => {
    caseService.saveResponsibles(list);
    dispatch({ type: 'SET_RESPONSIBLES', list });
  };

  return (
    <CasesContext.Provider
      value={{
        cases: state.cases,
        responsibles: state.responsibles,
        loaded: state.loaded,
        createCase,
        changeStatus,
        assignResponsible,
        getCaseById,
        updateResponsibles,
      }}
    >
      {children}
    </CasesContext.Provider>
  );
}

export function useCases(): CasesContextType {
  const ctx = useContext(CasesContext);
  if (!ctx) throw new Error('useCases must be used within CasesProvider');
  return ctx;
}
