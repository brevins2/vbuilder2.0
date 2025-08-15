import { Outlet, useOutletContext } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const currentRole = user?.role || 'Teacher';

  return (
    <div className="space-y-6">
      <Outlet context={{ currentRole, ...useOutletContext() }} />
    </div>
  );
};

export default TeacherDashboard; 