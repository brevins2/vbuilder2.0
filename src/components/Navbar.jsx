import React, { useEffect, useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { Menu, X } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {Avatar} from './ui/avatar';
import DropdownMenu from './DropdownMenu';
import axios from 'axios';
import { Notifications } from '@mui/icons-material';
import { Tooltip } from '@mui/material';
import { useAuth } from '../utils/AuthContext';

// const user = JSON.parse(localStorage.getItem('user'));
const apiUrl = import.meta.env.VITE_API_BASE_URL;

const Navbar = ({ isOpen, toggleSidebar }) => {
  const { user, token } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [userData, setUserData] = useState([]);
  const dropdownRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user) {
      console.error('User not found in localStorage');
      return;
    }
    try {
      if (user?.role === 'creator' || user?.role === 'viewer') {
        const response = await axios.get(
          `${apiUrl}/notifications/user/${user?.user_id}`,
        );
        if (response.status === 200) {
          const unreadNotifications = response.data.notifications.filter(
            (notification) => notification.status === 'unread',
          );
          setNotifications(unreadNotifications);
        }
      } else {
        const response = await axios.get(`${apiUrl}/notifications`);
        if (response.status === 200) {
          const unreadNotifications = response.data.notifications.filter(
            (notification) => notification.status === 'unread',
          );
          setAdminNotifications(unreadNotifications);
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Polling mechanism
  useEffect(() => {
    const interval = setInterval(fetchNotifications, 5000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.user_id) {
        try {
          const response = await axios.get(`${apiUrl}/auth/${user?.user_id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (response.status == 200) {
            setUserData(response.data.user);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };

    fetchUserData();
  }, []);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => setDropdownOpen((prev) => !prev);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/home':
        return 'Dashboard';
      case '/content-upload':
        return 'Content Upload';
      case '/manage-content':
        return 'Manage Content';
      case '/content-insights':
        return 'Content Insights';
      case '/monetization':
        return 'Monetization';
      case '/ai-assistant':
        return 'Ai Assistant';
      case '/profile':
        return 'Profile';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="fixed top-0 z-30 w-full py-3 bg-background">
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="text-gray-500 focus:outline-none focus:text-gray-700"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="ml-4 text-xl font-semibold">{getPageTitle()}</h1>
        </div>
        <div className="flex items-center gap-4 md:mr-56">
          <Tooltip title="Notifications">
            <Link to="/notifications" className="relative hover:text-amber-400">
              <Notifications />
              <div className="absolute text-sm font-bold text-amber-400 -inset-3 left-2 animate-zoom">
                {user?.role === 'creator' || user?.role === 'viewer'
                  ? notifications.length
                  : adminNotifications.length}
              </div>
            </Link>
          </Tooltip>

          <button
            onClick={toggleDropdown}
            className="z-50 flex items-center gap-1 text-white hover:text-slate-400"
          >
            <div>
              <h2 className="hidden text-lg font-semibold text-white capitalize md:block">
                {userData.name}
              </h2>
            </div>
            <Avatar
              src={
                userData.profileImage
                  ? `${apiUrl}/${userData.profileImage}`
                  : 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'
              }
              alt={userData.name}
              className="w-12 h-12 border rounded-full border-slate-200"
            />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div ref={dropdownRef}>
              <DropdownMenu
                onProfile={() => navigate('/profile')}
                toggleDropdown={toggleDropdown}
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

Navbar.propTypes = {
  toggleSidebar: PropTypes.func.isRequired,
  isOpen: PropTypes.bool.isRequired,
};

export default Navbar;