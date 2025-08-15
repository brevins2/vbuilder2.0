import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/top-nav";
import Cookies from "js-cookie";
import { RoleSelector } from "../components/ui/role-selector";

const DashboardLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, setUser } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user exists in AuthContext, if not, try to get from cookie
        if (!user) {
            const storedUser = Cookies.get('user_details');
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch (error) {
                    console.error("Error parsing user data from cookie:", error);
                }
            } else {
                // No user data found, redirect to login
                navigate("/login", { 
                    replace: true,
                    state: { from: location.pathname }
                });
            }
        }
        
        setLoading(false);
    }, [user, location, navigate, setUser]);

    // Handle logout
    const handleLogout = () => {
        // Clear cookies
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const cookieOptions = isLocalhost 
            ? { path: '/' } 
            : { path: '/', domain: '.vlearned.com' };
        
        Cookies.remove('user_details', cookieOptions);
        Cookies.remove('access_token', cookieOptions);
        Cookies.remove('refresh_token', cookieOptions);
        
        // Clear user from context
        setUser(null);
        
        // Redirect to login
        navigate("/login");
    };

    // Show loading state while checking auth
    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-muted/10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // Show auth required message if no user
    if (!user) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-muted/10">
                <div className="flex flex-col items-center max-w-md text-center p-6 bg-background rounded-lg shadow-md">
                    <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
                    <h1 className="text-xl font-semibold mb-2">Authentication Required</h1>
                    <p className="text-muted-foreground mb-6">
                        You need to be logged in to access this page. Please log in to continue.
                    </p>
                    <Button 
                        onClick={() => navigate("/login")}
                        className="mt-2"
                    >
                        Go to Login
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar 
                role={user.role} 
                isOpen={sidebarOpen} 
                setIsOpen={setSidebarOpen} 
            />
            
            <div className="flex-1 flex flex-col overflow-hidden">
                <TopNav 
                    isMenuOpen={sidebarOpen} 
                    setMenuOpen={setSidebarOpen} 
                />
                
                <main className="flex-1 overflow-auto bg-muted/10 p-4">
                    <div className="container mx-auto">
                        {/* Role Selector - only visible for Super Administrator */}
                        {user.role === 'Super Administrator' && (
                            <div className="mb-6 flex justify-end">
                                <RoleSelector currentRole={user.role} />
                            </div>
                        )}
                        
                        <Outlet context={{ role: user.role }} />
                    </div>
                </main>
                
                <footer className="border-t py-2 px-4 text-center text-xs text-muted-foreground">
                    <p>© {new Date().getFullYear()} VBuilder - A VLearned Platform</p>
                </footer>
            </div>
        </div>
    );
};

export default DashboardLayout; 