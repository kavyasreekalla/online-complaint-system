import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CitizenDashboardPage from './CitizenDashboardPage';

const DashboardPage = () => {
  const { user } = useAuth();

  if (user?.role === 'agent' || user?.role === 'admin') {
    return <Navigate to="/track" replace />;
  }

  if (user?.role === 'citizen') {
    return <CitizenDashboardPage />;
  }

  return <Navigate to="/login" replace />;
};

export default DashboardPage;
