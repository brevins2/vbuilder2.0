import React, { useEffect, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, HelpCircle, Menu, Power } from 'lucide-react';

import { Button } from "@/components/ui/button";
import logo from '../assets/vbuilderlogo.png';
import AvatarCustom from './Avatar/Avatar';
import axiosInstance from '@/utils/axiosInstance';
import { useAuth } from '@/utils/AuthContext';
import { toast } from 'sonner';
import { Close } from '@mui/icons-material';

const EXTERNAL_LINKS = [
  {
    url: "https://vsupport.vlearned.com",
    label: "Support",
    icon: <HelpCircle className="h-4 w-4" />
  },
  {
    url: "https://vlearned.com/",
    label: "VLearned",
    icon: <HelpCircle className="h-4 w-4" />
  }
];

const COOKIES_TO_REMOVE = ['user_data', 'access_token', 'refresh_token'];

const TopNav = ({ isMenuOpen, toggleMenu, closeMenu }) => {
  const [userDetails, setUserDetails] = useState(null);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    const user = Cookies.get('user_details');
    if (user) {
      try {
        setUserDetails(JSON.parse(user));
      } catch (error) {
        setUserDetails(null);
      }
    }
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await axiosInstance.post('auth/logout');
    } catch (error) {
      toast.success('Logout successful');
      return;
    } finally {

      COOKIES_TO_REMOVE.forEach(name => {
        Cookies.remove(name);
        Cookies.remove(name, { domain: '.vlearned.com', path: '/' });
      });

      setUser(null);
      setUserDetails(null);
      navigate('/login', { replace: true });
    }
  }, [navigate, setUser]);

  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background shadow-sm">
      <div className="container flex h-14 items-center justify-between mx-auto">
        <div className="flex items-center gap-3">
          <Button onClick={toggleMenu} className="lg:hidden" size="icon" variant="ghost" aria-label={isMenuOpen ? "Close menu" : "Open menu"}>
            {isMenuOpen ? <Close size={20} /> : <Menu size={20} />}
          </Button>

          <Link to="/" className="flex items-center space-x-2" onClick={closeMenu}>
            <img src={logo} className="h-6" alt="VBuilder Logo" loading="lazy" />
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {EXTERNAL_LINKS.map((link, index) => (
            <Button key={index} variant="ghost" size="sm" asChild>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex gap-1.5 items-center text-primary hover:bg-primary/10 hover:text-primary font-medium px-3 py-1 rounded-md">
                {link.icon}
                {link.label}
              </a>
            </Button>
          ))}

          <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={handleLogout} aria-label="Logout">
            <Power className="h-8 w-8 bg-red-100 rounded p-1" color='red' />
          </Button>

          {userDetails && <AvatarCustom user={userDetails} />}
        </div>
      </div>
    </header>
  );
};

TopNav.propTypes = {
  isMenuOpen: PropTypes.bool.isRequired,
  toggleMenu: PropTypes.func.isRequired,
  closeMenu: PropTypes.func.isRequired
};

export default React.memo(TopNav);