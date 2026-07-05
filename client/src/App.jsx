import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AgentDashboardPage from './pages/AgentDashboardPage';
import AgentTrackerPage from './pages/AgentTrackerPage';
import CitizenTrackerPage from './pages/CitizenTrackerPage';
import ComplaintFormPage from './pages/ComplaintFormPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import NotificationsPage from './pages/NotificationsPage';
import RegisterPage from './pages/RegisterPage';

const TrackerPage = () => {
  const { user } = useAuth();

  if (user?.role === 'agent' || user?.role === 'admin') {
    return <AgentTrackerPage />;
  }

  if (user?.role === 'citizen') {
    return <CitizenTrackerPage />;
  }

  return <CitizenTrackerPage />;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
      <Route
        path="/register"
        element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/dashboard" replace />}
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/complaints/new" element={<ComplaintFormPage />} />
          <Route path="/track" element={<TrackerPage />} />
          <Route path="/agent" element={<AgentDashboardPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
