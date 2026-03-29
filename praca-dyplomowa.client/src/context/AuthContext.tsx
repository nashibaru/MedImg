import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/ApiClient.ts';
import { useNavigate } from 'react-router-dom';

export interface UserDTO {
    id: string | null;
    displayName: string | null;
    pictureUrl: string | undefined;
    email: string | null;
    locale: string | null;
    isGuest?: boolean;
    role?: 'user' | 'guest' | 'admin';
}

interface AuthContextType {
    user: UserDTO | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    isGuest: boolean;
    isProcessingOAuth?: boolean;

    login: (provider?: 'google') => void;
    logout: () => Promise<void>;
    checkAuth: (retryCount?: number) => Promise<void>;
    loginAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserDTO | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isGuest, setIsGuest] = useState<boolean>(false);
    const [isProcessingOAuth, setIsProcessingOAuth] = useState<boolean>(false);

    const navigate = useNavigate();

    const checkAuth = useCallback(async (): Promise<void> => {
        if (isGuest) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            const response = await api.get<UserDTO>('/auth/me');

            if (!response.data.role) {
                response.data.role = 'user';
            }

            setUser(response.data);
            setError(null);

            if (window.location.pathname.includes('auth-callback') && response.data) {
                console.log('✅ Authentication successful, redirecting to dashboard');
                setIsProcessingOAuth(false);
                navigate('/images', { replace: true });
            }
        } catch (err) {
            console.error('Auth error:', err);
            setUser(null);
            setError('Authentication required');
            setIsProcessingOAuth(false);
        } finally {
            setIsLoading(false);
        }
    }, [isGuest, isProcessingOAuth, navigate]);

    useEffect(() => {
        const handleOAuthCallback = async () => {
            const params = new URLSearchParams(window.location.search);
            const hasOAuthParams = params.has('code') || params.has('state');

            if (hasOAuthParams) {
                console.log('🔐 OAuth callback detected');
                setIsProcessingOAuth(true);
                window.history.replaceState({}, '', window.location.pathname);
                await new Promise(resolve => setTimeout(resolve, 1500));
                await checkAuth();
            }
        };

        handleOAuthCallback();
    }, [checkAuth]);

    const login = useCallback((provider: 'google' = 'google') => {
        const backendUrl = 'https://localhost:7198';
        const returnUrl = encodeURIComponent(`${window.location.origin}/auth-callback`);
        const loginUrl = `${backendUrl}/api/auth/login/${provider}?returnUrl=${returnUrl}`;

        window.location.href = loginUrl;
    }, []);

    const loginAsGuest = useCallback(() => {
        const guestUser: UserDTO = {
            id: `guest-${Date.now()}`,
            displayName: 'Guest User',
            pictureUrl: undefined,
            email: null,
            locale: navigator.language,
            isGuest: true,
            role: 'guest'
        };
        setUser(guestUser);
        setIsGuest(true);
        setError(null);
        setIsLoading(false);
        navigate('/images');
    }, [navigate]);

    // 6. Logout - fetch dla kompatybilności
    const logout = useCallback(async () => {
        if (isGuest) {
            // Logout dla gościa - tylko lokalny
            setUser(null);
            setIsGuest(false);
            setError(null);
            navigate('/');
        } else {
            try {
                await api.post('/auth/logout');
                setUser(null);
                setIsGuest(false);
                setError(null);
                navigate('/');
            } catch (err) {
                console.error('Logout failed:', err);
            }
        }
    }, [isGuest, navigate]);

    useEffect(() => {
        if (user?.role === 'guest') {
            setIsGuest(true);
        } else if (user) {
            setIsGuest(false);
        }
    }, [user]);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    // 7. Auto-refresh token
    useEffect(() => {
        if (!user || isGuest) return; // Dodajemy sprawdzenie isGuest

        const interval = setInterval(async () => {
            try {
                await api.post('/auth/refresh');
                console.log('🔄 Token auto-refreshed');
            } catch (err) {
                console.error('Auto-refresh failed:', err);
            }
        }, 14 * 60 * 1000);

        return () => clearInterval(interval);
    }, [user, isGuest]);

    const contextValue: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        isProcessingOAuth,
        error,
        login,
        logout,
        checkAuth,
        isGuest,
        loginAsGuest
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};