import { useNavigate } from "react-router-dom";
import Cookies from 'js-cookie';
import { useAuth } from "../../utils/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { LogOut, User, ExternalLink, Settings } from "lucide-react";
import PropTypes from "prop-types";
import { useState } from "react";

const AvatarCustom = () => {
    const { setUser, user } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => {
        try {
            // Detect environment to set appropriate cookie options
            const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
            const cookieOptions = isLocalhost 
                ? { path: '/' } 
                : { path: '/', domain: '.vlearned.com' };
            
            // Clear cookies with environment-aware settings
            Cookies.remove('user_details', cookieOptions);
            Cookies.remove('access_token', cookieOptions);
            Cookies.remove('refresh_token', cookieOptions);
            
            setUser(null);
            
            // Navigate to login page
            window.location.href = '/login';
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const getUserInitials = () => {
        if (!user?.name) return "U";
        
        const nameParts = user.name.split(" ");
        if (nameParts.length > 1) {
            return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
        }
        
        return user.name[0].toUpperCase();
    };

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <button className="outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full">
                    <Avatar className="cursor-pointer border h-9 w-9 bg-primary/10">
                        {user?.profileImage ? (
                            <AvatarImage src={user.profileImage} alt={user?.name || "User"} />
                        ) : (
                            <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                                {getUserInitials()}
                            </AvatarFallback>
                        )}
                    </Avatar>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 p-2" align="end">
                <div className="flex p-2 gap-3 items-center border-b mb-2 pb-2">
                    <Avatar className="h-10 w-10 border bg-primary/10">
                        {user?.profileImage ? (
                            <AvatarImage src={user.profileImage} alt={user?.name || "User"} />
                        ) : (
                            <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                                {getUserInitials()}
                            </AvatarFallback>
                        )}
                    </Avatar>
                    <div>
                        <p className="font-medium">{user?.name || "User"}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-36">{user?.email || "user@example.com"}</p>
                        <p className="text-xs font-medium text-primary">{user?.role || "Guest"}</p>
                    </div>
                </div>
                
                <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => {
                    navigate(`/account/profile/${user?.user}`);
                    setOpen(false);
                }}>
                    <User className="h-4 w-4" /> 
                    <span>Profile</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => {
                    window.open('https://vlearned.com', '_blank');
                }}>
                    <ExternalLink className="h-4 w-4" /> 
                    <span>Go to VLearned</span>
                </DropdownMenuItem>
                
                {/* <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => {
                    navigate(`/account/profile/${user?.user}/settings`);
                    setOpen(false);
                }}>
                    <Settings className="h-4 w-4" /> 
                    <span>Settings</span>
                </DropdownMenuItem> */}
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                    onClick={handleLogout}
                    className="text-destructive focus:text-destructive cursor-pointer gap-2"
                >
                    <LogOut className="h-4 w-4" /> 
                    <span>Logout</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

AvatarCustom.propTypes = {
    user: PropTypes.shape({
        name: PropTypes.string,
        email: PropTypes.string,
        role: PropTypes.string,
        user: PropTypes.string,
        profileImage: PropTypes.string
    })
};

export default AvatarCustom; 