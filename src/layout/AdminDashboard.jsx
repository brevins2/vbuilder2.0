import { Outlet, useOutletContext } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const currentRole = user?.role || 'Guest';

  return (
    <div className="space-y-6">
      <Outlet context={{ currentRole, ...useOutletContext() }} />
    </div>
  );
};

export default AdminDashboard; 