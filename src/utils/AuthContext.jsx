import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { CircularProgress } from "@mui/material";
import axiosInstance from "./axiosInstance";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const checkUserData = async () => {
            try {
                const userData = Cookies.get("user_data");
                const accessToken = Cookies.get("access_token");

                if (userData && accessToken) {
                    try {
                        const parsedUser = JSON.parse(userData);
                        
                        // Handle role transformation if needed
                        if (parsedUser.role === 'user') {
                            const adminUser = { ...parsedUser, role: 'Administrator' };
                            setUser(adminUser);
                            setIsAuthenticated(true);
                            // Update the cookie with the correct role
                            Cookies.set('user_data', JSON.stringify(adminUser), { 
                                expires: 7, 
                                domain: window.location.hostname.includes('localhost') ? undefined : '.vlearned.com',
                                path: '/', 
                                secure: !window.location.hostname.includes('localhost'),
                                sameSite: 'None'
                            });
                        } else {
                            setUser(parsedUser);
                            setIsAuthenticated(true);
                        }
                    } catch (parseError) {
                        console.error("Failed to parse user data", parseError);
                        // Try to verify login with backend if parsing fails
                        await verifyLoginWithBackend();
                    }
                } else {
                    // If we have a token but no user data, try to get user info from backend
                    if (accessToken && !userData) {
                        await verifyLoginWithBackend();
                    } else {
                        setUser(null);
                        setIsAuthenticated(false);
                    }
                }
            } catch (error) {
                console.error("Error checking user data:", error);
                setUser(null);
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
            }
        };

        const verifyLoginWithBackend = async () => {
            try {
                const { data } = await axiosInstance.get("/auth/check-login");
                if (data.loggedIn && data.user) {
                    const userDetails = data.user;
                    
                    setUser(userDetails);
                    setIsAuthenticated(true);
                    
                    // Set cookie with appropriate domain
                    Cookies.set('user_data', JSON.stringify(userDetails), { 
                        expires: 7, 
                        domain: window.location.hostname.includes('localhost') ? undefined : '.vlearned.com',
                        path: '/', 
                        secure: !window.location.hostname.includes('localhost'),
                        sameSite: 'None'
                    });
                } else {
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } catch (error) {
                console.error("Failed to verify login with backend:", error);
                setUser(null);
                setIsAuthenticated(false);
            }
        };

        checkUserData();
    }, []);

    const logout = () => {
        // Clear cookies with proper domain
        const cookieOptions = {
            path: '/',
            domain: window.location.hostname.includes('localhost') ? undefined : '.vlearned.com'
        };
        
        Cookies.remove('user_data', cookieOptions);
        Cookies.remove('access_token', cookieOptions);
        Cookies.remove('refresh_token', cookieOptions);
        
        setUser(null);
        setIsAuthenticated(false);
    };

    if (loading) return <p className="flex h-screen justify-center w-full items-center"><CircularProgress size={40} color="success" /></p>;

    return (
        <AuthContext.Provider value={{ user, setUser, isAuthenticated, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
