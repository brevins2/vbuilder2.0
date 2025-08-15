import { Outlet, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import React, { useEffect, useCallback, useState } from 'react';
import { Loader2 } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import TopNav from '../components/top-nav';
import { ProjectProvider } from '../contexts/ProjectContext';
import { useSubscription } from './subscription';
import { useAuth } from '../utils/AuthContext';

const AppRoutes = ({ onLogout, role }) => {
  const { status, product, loading } = useSubscription();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => setMenuOpen(prev => !prev), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const redirectIfNotAuthenticated = useCallback(() => {
    if (!user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    redirectIfNotAuthenticated();
  }, [redirectIfNotAuthenticated]);

  if (loading) {
    return (
      <div className="flex h-screen w-full justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <ProjectProvider>
      <div className="flex min-h-screen flex-col">
        <TopNav 
          onLogout={onLogout} 
          isMenuOpen={isMenuOpen} 
          toggleMenu={toggleMenu} 
          closeMenu={closeMenu} 
        />
        <div className="flex flex-1">
          <Sidebar 
            role={role} 
            isOpen={isMenuOpen} 
            onClose={closeMenu} 
          />
          <main className={`flex-1 p-4 transition-all duration-300 ease-in-out lg:ml-64 bg-gray-100 ${isMenuOpen ? 'ml-64' : 'ml-0'}`}>
            <div className="container mx-auto">
              <Outlet context={{ role, status, product }} />
            </div>
          </main>
        </div>
      </div>
    </ProjectProvider>
  );
};

AppRoutes.propTypes = {
  onLogout: PropTypes.func.isRequired,
  role: PropTypes.string.isRequired,
};

export default AppRoutes;