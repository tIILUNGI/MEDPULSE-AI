import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './auth/AuthContext';
import { I18nProvider } from './i18n';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Overview } from './pages/Overview';
import { GlobalHealth } from './pages/GlobalHealth';
import { Predictive } from './pages/Predictive';
import { Assistant } from './pages/Assistant';
import { Efficiency, Resources, Reports, Settings } from './pages/SimplePages';

const qc = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <I18nProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route index element={<Overview />} />
                <Route path="global-health" element={<GlobalHealth />} />
                <Route path="predictive" element={<Predictive />} />
                <Route path="efficiency" element={<Efficiency />} />
                <Route path="resources" element={<Resources />} />
                <Route path="assistant" element={<Assistant />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
