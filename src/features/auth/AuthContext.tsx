import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
} from 'react';
import type { UserSession } from '../../types';
import { authService } from './authService';

interface AuthState {
  session: UserSession | null;
  loading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'LOGIN_SUCCESS'; session: UserSession }
  | { type: 'LOGIN_ERROR'; error: string }
  | { type: 'LOGOUT' }
  | { type: 'LOADED'; session: UserSession | null };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOADED':
      return { ...state, loading: false, session: action.session };
    case 'LOGIN_SUCCESS':
      return { ...state, session: action.session, error: null };
    case 'LOGIN_ERROR':
      return { ...state, error: action.error };
    case 'LOGOUT':
      return { ...state, session: null, error: null };
    default:
      return state;
  }
}

interface AuthContextType {
  session: UserSession | null;
  loading: boolean;
  error: string | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    session: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const session = authService.getSession();
    dispatch({ type: 'LOADED', session });
  }, []);

  const login = (username: string, password: string): boolean => {
    const session = authService.login(username, password);
    if (session) {
      dispatch({ type: 'LOGIN_SUCCESS', session });
      return true;
    }
    dispatch({ type: 'LOGIN_ERROR', error: 'Credenciales inválidas' });
    return false;
  };

  const logout = () => {
    authService.logout();
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider
      value={{
        session: state.session,
        loading: state.loading,
        error: state.error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
