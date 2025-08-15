import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../utils/AuthContext';
import logo from '../assets/vbuilderlogo.png';

import {
  Home,
  ClipboardList,
  Building2,
  Award,
  Users,
  Bot,
  Medal,
  UserCircle,
  ExternalLink,
  ChevronRight,
  FolderTree,
  X,
} from 'lucide-react';

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Payments } from '@mui/icons-material';

const NAVIGATION_CONFIG = {
  dashboard: {
    title: "Dashboard",
    icon: <Home className="h-5 w-5" />,
    description: "Get an overview of your VBuilder environment.",
    path: (user) => `/account/home/${user}`
  },
  assessments: {
    title: "Assessments",
    icon: <ClipboardList className="h-5 w-5" />,
    description: "Manage all assessment content and configurations.",
    path: (user) => `/account/questions/${user}`
  },
  organization: {
    title: "Organization",
    icon: <Building2 className="h-5 w-5" />,
    description: "Manage organization settings and details.",
    path: (user, organizationId, role) =>
      role === 'Super Administrator'
        ? `/account/organizations`
        : `/account/organization/${organizationId}`
  },
  users: {
    title: "Users",
    icon: <Users className="h-5 w-5" />,
    description: "Manage users, students, and their access.",
    path: (user) => `/account/users/${user}`
  },
  payments: {
    title: "Payment History",
    icon: <Payments className="h-5 w-5" />,
    description: "Manage and view payment history.",
    path: (user) => `/account/payments/payment_history`
  },
  questiontype: {
    title: "Question Types",
    icon: <FolderTree className="h-5 w-5" />,
    description: "Configure questions and examples",
    path: (user) => `/account/questiontype/${user}`,
    children: {
      questionTypes: {
        title: "Question Types",
        path: (user) => `/account/questiontype/${user}`
      },
      questionExamples: {
        title: "Question Examples",
        path: (user) => `/account/questiontype/questionexamples`
      }
    }
  },
  certifications: {
    title: "Certifications",
    icon: <Award className="h-5 w-5" />,
    description: "Manage certification programs and achievements.",
    path: (user) => `/account/certifications/${user}`
  },
  ai: {
    title: "VAI Assistant",
    icon: <Bot className="h-5 w-5" />,
    description: "AI-powered tools and assistance for content creation.",
    path: (user) => `/account/aiassistant/${user}`
  },
  subscriptions: {
    title: "Subscriptions",
    icon: <Medal className="h-5 w-5" />,
    description: "Manage subscription plans and billing.",
    path: () => `/account/subscription`
  },
  profile: {
    title: "Profile",
    icon: <UserCircle className="h-5 w-5" />,
    description: "Manage your account and personal settings.",
    path: (user) => `/account/profile/${user}`
  }
};

const ROLE_ACCESS = {
  Student: ['dashboard', 'profile', 'assessments', 'organization', 'certifications'],
  Teacher: ['dashboard', 'profile', 'users', 'questiontype', 'assessments', 'certifications', 'ai'],
  user: ['dashboard', 'profile', 'users', 'questiontype', 'assessments', 'certifications', 'ai'],
  Administrator: ['dashboard', 'profile', 'users', 'certifications', 'ai', 'questiontype', 'assessments', 'organization', 'payments'],
  'Super Administrator': ['dashboard', 'profile', 'organization', 'subscriptions']
};

const Sidebar = ({ role, isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const isActive = useCallback(
    (path) => location.pathname.startsWith(path),
    [location.pathname]
  );

  useEffect(() => {
    const path = location.pathname;

    if (path.includes('/questiontype/questionexamples/')) {
      setActiveTab('questiontype');
      return;
    }

    const tab = Object.entries(NAVIGATION_CONFIG).find(([_, config]) =>
      path.includes(config.path(user?.user, user?.organizationId, role).split('/')[2])
    )?.[0] || 'dashboard';

    setActiveTab(tab);
  }, [location.pathname, role, user]);

  const visibleTabs = useMemo(
    () => [...new Set(ROLE_ACCESS[role] || ROLE_ACCESS.user)],
    [role]
  );

  const navRoutes = useMemo(() => {
    const routes = visibleTabs
      .filter(tab => tab === activeTab)
      .flatMap(tab => {
        const config = NAVIGATION_CONFIG[tab];
        const baseRoute = {
          title: tab === 'users' && role === 'Administrator' ? 'Users' : config.title,
          href: config.path(user?.user, user?.organizationId, role),
          icon: config.icon
        };

        if (config.children) {
          return [
            baseRoute,
            ...Object.values(config.children).map(child => ({
              title: child.title,
              href: child.path(user?.user, user?.organizationId, role),
              icon: <ChevronRight className="h-4 w-4 ml-4" />
            }))
          ];
        }
        return [baseRoute];
      });

    return routes.length ? routes : [{
      title: NAVIGATION_CONFIG.dashboard.title,
      href: NAVIGATION_CONFIG.dashboard.path(user?.user),
      icon: NAVIGATION_CONFIG.dashboard.icon
    }];
  }, [activeTab, role, user, visibleTabs]);

  const currentTabConfig = NAVIGATION_CONFIG[activeTab] || NAVIGATION_CONFIG.dashboard;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between py-4 px-4 border-b">
        <Link
          to={NAVIGATION_CONFIG.dashboard.path(user?.user)}
          className="flex items-center gap-2"
          onClick={onClose}
        >
          <img src={logo} alt="VBuilder Logo" className="h-8" />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex h-full">
        <div className="w-14 bg-muted/40 border-r flex flex-col items-center py-4">
          {visibleTabs.map(tab => {
            const config = NAVIGATION_CONFIG[tab];
            const title = tab === 'organization' && role !== 'Super Administrator'
              ? 'My Organization'
              : config.title;

            return (
              <Button
                key={tab}
                variant="ghost"
                size="icon"
                className={cn(
                  "w-10 h-10 mb-1 rounded-md transition-all duration-200",
                  activeTab === tab
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
                onClick={() => setActiveTab(tab)}
                title={title}
              >
                {config.icon}
              </Button>
            );
          })}
        </div>

        <div className="flex-1 flex flex-col">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold">
              {activeTab === 'organization' && role !== 'Super Administrator'
                ? 'My Organization'
                : currentTabConfig.title}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {currentTabConfig.description}
            </p>
          </div>

          <ScrollArea className="flex-1">
            <nav className="px-2 py-3 space-y-1">
              {navRoutes.map((route, index) => (
                <Link
                  key={route.href}
                  to={route.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive(route.href)
                      ? "bg-primary/10 text-primary shadow-sm"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground",
                    route.icon?.props?.className?.includes('ml-4') ? "pl-8" : "" // Add extra padding for child items
                  )}
                  onClick={onClose}
                >
                  {route.icon || <ChevronRight className="h-4 w-4" />}
                  <span>{route.title}</span>
                  {isActive(route.href) && <ChevronRight className="ml-auto h-4 w-4" />}
                </Link>
              ))}
            </nav>
          </ScrollArea>

          <div className="p-3 border-t">
            <a
              href="https://vlearned.com"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-muted transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-5 w-5" />
              <span>Go to VLearned</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="left" className="p-0 w-64">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      <div className="hidden md:flex md:h-screen md:w-64 md:flex-col md:fixed md:inset-y-0 border-r bg-background">
        <SidebarContent />
      </div>
    </>
  );
};

Sidebar.propTypes = {
  role: PropTypes.string.isRequired,
  isOpen: PropTypes.bool,
  onClose: PropTypes.func
};

Sidebar.defaultProps = {
  isOpen: false,
  onClose: () => { }
};

export default Sidebar;