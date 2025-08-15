import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import HomePage from '../components/HomePage';
import HomeAnalytics from '../components/HomeCharts';
import HomeSummary from '../components/HomeSummary';

const Dashboard = () => {
  const { user } = useAuth();
  const { currentRole } = useOutletContext() || { currentRole: user?.role || 'Guest' };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <HomePage />
      
      {/* Summary Cards */}
      <HomeSummary />
      
      {/* Analytics Section */}
      {(currentRole === 'Administrator' || currentRole === 'Teacher') && (
        <HomeAnalytics />
      )}
    </div>
  );
};

export default Dashboard; 