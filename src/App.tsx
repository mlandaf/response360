import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { CasesProvider } from './features/cases/CasesContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './features/auth/LoginPage';
import DashboardPage from './features/cases/DashboardPage';
import NewCasePage from './features/cases/NewCasePage';
import CaseDetailPage from './features/cases/CaseDetailPage';
import ChatPage from './features/cases/ChatPage';
import PresencialPage from './features/cases/PresencialPage';
import RRSSPage from './features/rrss/RRSSPage';
import SettingsPage from './features/settings/SettingsPage';

function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <CasesProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/new" element={<NewCasePage />} />
              <Route path="/case/:id" element={<CaseDetailPage />} />
              <Route path="/chat/:id" element={<ChatPage />} />
              <Route path="/presencial" element={<PresencialPage />} />
              <Route path="/rrss" element={<RRSSPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </CasesProvider>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
