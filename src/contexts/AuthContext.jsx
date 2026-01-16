import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Check if user is logged in on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            // Check localStorage for existing session
            const storedUser = localStorage.getItem('user');
            const token = localStorage.getItem('authToken');
            
            if (storedUser && token) {
                setUser(JSON.parse(storedUser));
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            // TODO: Replace with actual API call
            // Simulating API call
            const response = await new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        success: true,
                        user: {
                            id: '1',
                            email: email,
                            name: 'John Doe',
                            avatar: null,
                        },
                        token: 'mock-jwt-token',
                    });
                }, 1000);
            });

            if (response.success) {
                setUser(response.user);
                setIsAuthenticated(true);
                localStorage.setItem('user', JSON.stringify(response.user));
                localStorage.setItem('authToken', response.token);
                return { success: true };
            }

            return { success: false, error: 'Invalid credentials' };
        } catch (error) {
            console.error('Login failed:', error);
            return { success: false, error: error.message };
        }
    };

    const signup = async (userData) => {
        try {
            // TODO: Replace with actual API call
            // Simulating API call
            const response = await new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        success: true,
                        user: {
                            id: '1',
                            email: userData.email,
                            name: userData.fullName,
                            avatar: null,
                        },
                        token: 'mock-jwt-token',
                    });
                }, 1000);
            });

            if (response.success) {
                setUser(response.user);
                setIsAuthenticated(true);
                localStorage.setItem('user', JSON.stringify(response.user));
                localStorage.setItem('authToken', response.token);
                return { success: true };
            }

            return { success: false, error: 'Registration failed' };
        } catch (error) {
            console.error('Signup failed:', error);
            return { success: false, error: error.message };
        }
    };

    const logout = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
    };

    const updateUser = (userData) => {
        setUser(prev => ({ ...prev, ...userData }));
        localStorage.setItem('user', JSON.stringify({ ...user, ...userData }));
    };

    const value = {
        user,
        loading,
        isAuthenticated,
        login,
        signup,
        logout,
        updateUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
