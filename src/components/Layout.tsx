import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export default function Layout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-blue-100 text-blue-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="font-bold text-lg text-gray-900">Response360</span>
            </div>

            <nav className="hidden sm:flex items-center gap-1">
              <NavLink to="/dashboard" className={linkClass}>
                Panel
              </NavLink>
              <NavLink to="/rrss" className={linkClass}>
                🤖 Bot RRSS
              </NavLink>
              <NavLink to="/presencial" className={linkClass}>
                👤 Presencial
              </NavLink>
              <NavLink to="/new" className={linkClass}>
                Nuevo Reclamo
              </NavLink>
              <NavLink to="/settings" className={linkClass}>
                Configuración
              </NavLink>
            </nav>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 hidden sm:inline">
                {session?.username}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-red-600 transition cursor-pointer"
              >
                Cerrar sesión
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          <nav className="sm:hidden flex items-center gap-1 pb-3 overflow-x-auto">
            <NavLink to="/dashboard" className={linkClass}>
              Panel
            </NavLink>
            <NavLink to="/rrss" className={linkClass}>
              Bot RRSS
            </NavLink>
            <NavLink to="/presencial" className={linkClass}>
              Presencial
            </NavLink>
            <NavLink to="/new" className={linkClass}>
              Nuevo
            </NavLink>
            <NavLink to="/settings" className={linkClass}>
              Config
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
