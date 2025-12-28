//import { Routes, Route, Navigate } from "react-router-dom";
//import Login from "./pages/Login";
//import Dashboard from "./pages/Dashboard";
//import AuthCallback from "./pages/AuthCallback";
////import TestLogin from "./pages/TestLogin";

//export default function App() {
//    return (
//        <Routes>
//            <Route path="/login" element={<Login />} />
//            <Route path="/auth/callback" element={<AuthCallback />} />
//            <Route path="/dashboard" element={<Dashboard />} />
//            <Route path="*" element={<Navigate to="/" />} />
//        </Routes>
//    );
//}
//import './App.css'


import { useState, useEffect, useCallback } from 'react';
import './App.css';

// ======================= TYPY =======================
interface UserDTO {
    id: string | null;
    displayName: string | null;
    pictureUrl: string | null;
    email: string | null;
    locale: string | null;
}

// ======================= APP =======================
function App() {
    const [userData, setUserData] = useState<UserDTO | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const refreshAccessToken = async (): Promise<boolean> => {
        try {
            const response = await fetch('https://localhost:7198/api/auth/refresh', {
                method: 'POST',
                credentials: 'include',
            });

            if (response.ok) {
                console.log('✅ Token refreshed');
                return true;
            }
            return false;
        } catch (err) {
            console.error('❌ Token refresh failed:', err);
            return false;
        }
    };

    // Check auth with detailed logging
    const checkAuth = useCallback(async (retryCount = 0): Promise<void> => {
        try {
            setLoading(true);

            const response = await fetch('https://localhost:7198/api/auth/me', {
                method: 'GET',
                credentials: 'include',
            });

            if (response.ok) {
                const data: UserDTO = await response.json();
                setUserData(data);
                setError(null);
                return;
            }

            // Jeśli 401 i to pierwsza próba, spróbuj refresh token
            if (response.status === 401 && retryCount === 0) {
                const refreshed = await refreshAccessToken();
                if (refreshed) {
                    // Ponów żądanie po odświeżeniu tokena
                    await checkAuth(1);
                    return;
                }
            }

            // Jeśli nadal nie działa
            setUserData(null);
            setError('Authentication required');

        } catch (err) {
            console.error('Auth error:', err);
            setError('Network error');
            setUserData(null);
        } finally {
            setLoading(false);
        }
    }, []);

    // Auto-refresh token przed wygaśnięciem (co 14 minut dla 15-minutowego tokena)
    useEffect(() => {
        const interval = setInterval(async () => {
            if (userData) {
                console.log('🔄 Auto-refreshing token...');
                await refreshAccessToken();
            }
        }, 14 * 60 * 1000); // 14 minut

        return () => clearInterval(interval);
    }, [userData]);

    // Sprawdź czy token jest ważny przy załadowaniu
    useEffect(() => {
        checkAuth();

        // Sprawdź czy URL zawiera parametry z Google OAuth (powrót z logowania)
        const params = new URLSearchParams(window.location.search);
        if (params.has('code') || params.has('state')) {
            // Wyczyść URL po odebraniu callbacku
            window.history.replaceState({}, '', window.location.pathname);
            setTimeout(() => checkAuth(), 1000);
        }
    }, [checkAuth]);

    // Handlery
    const handleLoginWithGoogle = () => {
        window.location.href = `https://localhost:7198/api/auth/login/google?returnUrl=${encodeURIComponent(window.location.href)}`;
    };

    const handleLogout = async () => {
        try {
            await fetch('https://localhost:7198/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
            setUserData(null);
            setError(null);
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <h2>Loading...</h2>
            </div>
        );
    }

    return (
        <div style={{
            maxWidth: '800px',
            margin: '0 auto',
            padding: '20px',
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif'
        }}>
            <h1 style={{ marginBottom: '30px' }}>🔐 Authentication Demo</h1>

            {error && !userData && (
                <div style={{
                    padding: '15px',
                    marginBottom: '20px',
                    backgroundColor: '#fff3f3',
                    border: '1px solid #ffcdd2',
                    borderRadius: '8px',
                    color: '#d32f2f'
                }}>
                    ⚠️ {error}
                </div>
            )}

            {userData ? (
                // ✅ LOGGED IN VIEW
                <div style={{
                    padding: '25px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '12px',
                    backgroundColor: '#fafafa'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                        {userData.pictureUrl && (
                            <img
                                src={userData.pictureUrl}
                                alt="Profile"
                                style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    marginRight: '20px',
                                    border: '3px solid #4CAF50'
                                }}
                            />
                        )}
                        <div>
                            <h2 style={{ margin: '0 0 5px 0', color: '#1a237e' }}>
                                Welcome, {userData.displayName}!
                            </h2>
                            <p style={{ color: '#666', margin: 0 }}>{userData.email}</p>
                        </div>
                    </div>

                    <div style={{
                        backgroundColor: '#e8f5e9',
                        padding: '15px',
                        borderRadius: '8px',
                        marginBottom: '20px'
                    }}>
                        <h4 style={{ margin: '0 0 10px 0' }}>🎉 Authentication Successful!</h4>
                        <p style={{ margin: 0, fontSize: '14px' }}>
                            You are now authenticated with JWT tokens stored in secure HTTP-only cookies.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={() => checkAuth()}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#2196F3',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer'
                            }}
                        >
                            🔄 Refresh Session
                        </button>

                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#f44336',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer'
                            }}
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            ) : (
                // 🔒 NOT LOGGED IN VIEW
                <div style={{
                    padding: '25px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '12px',
                    backgroundColor: '#fafafa',
                    textAlign: 'center'
                }}>
                    <div style={{ marginBottom: '30px' }}>
                        <h2 style={{ color: '#666' }}>Please log in to continue</h2>
                        <p style={{ color: '#999' }}>
                            This demo uses secure HTTP-only cookies and automatic token refresh.
                        </p>
                    </div>

                    <button
                        onClick={handleLoginWithGoogle}
                        style={{
                            padding: '15px 30px',
                            backgroundColor: '#4285F4',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto',
                            gap: '10px'
                        }}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="white" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="white" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="white" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Sign in with Google
                    </button>

                    <div style={{ marginTop: '30px', fontSize: '14px', color: '#999' }}>
                        <p>🔐 Tokens auto-refresh every 14 minutes</p>
                        <p>🍪 Cookies are HTTP-only and secure</p>
                        <p>🔄 Session persists across page refreshes</p>
                    </div>
                </div>
            )}

            {/* Status bar */}
            <div style={{
                marginTop: '30px',
                padding: '15px',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#666',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    Status: <strong>{userData ? '✅ Authenticated' : '🔒 Not authenticated'}</strong>
                </div>
                <div>
                    Auto-refresh: <strong>Enabled</strong>
                </div>
            </div>
        </div>
    );
}

export default App;