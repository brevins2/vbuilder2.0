import { Outlet, useOutletContext } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const SuperAdminDashboard = () => {
  const { user } = useAuth();
  const currentRole = user?.role || 'Super Administrator';

  return (
    <div className="space-y-6">
      <Outlet context={{ currentRole, ...useOutletContext() }} />
    </div>
  );
};

export default SuperAdminDashboard; 