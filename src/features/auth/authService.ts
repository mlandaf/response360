import type { UserSession } from '../../types';

const SESSION_KEY = 'r360_session';

const VALID_CREDENTIALS = { username: 'admin', password: 'admin123' };

export const authService = {
  login(username: string, password: string): UserSession | null {
    if (
      username === VALID_CREDENTIALS.username &&
      password === VALID_CREDENTIALS.password
    ) {
      const session: UserSession = {
        username,
        loggedInAt: new Date().toISOString(),
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }
    return null;
  },

  getSession(): UserSession | null {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserSession;
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
  },
};
