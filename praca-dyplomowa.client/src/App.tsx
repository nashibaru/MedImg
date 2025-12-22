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
//import { useEffect, useState } from 'react';

//interface User {
//    id: string;
//    displayName: string;
//    pictureUrl?: string;
//    email: string;
//}

//function App() {
//    const [user, setUser] = useState<User | null>(null);
//    const [loading, setLoading] = useState(true);

//    useEffect(() => {
//        checkAuth();
//    }, []);

//    const checkAuth = async () => {
//        try {
//            const response = await fetch('http://localhost:5247/api/auth/me', {
//                credentials: 'include',
//                headers: {
//                    'Accept': 'application/json',
//                }
//            });

//            if (response.ok) {
//                const userData = await response.json();
//                setUser(userData);
//            } else if (response.status === 401) {
//                // Niezalogowany - to normalne
//                setUser(null);
//            } else {
//                console.error('Auth check failed with status:', response.status);
//            }
//        } catch (error) {
//            console.error('Auth check failed:', error);
//            // W przypadku b³êdu CORS, poka¿ przycisk logowania
//            setUser(null);
//        } finally {
//            setLoading(false);
//        }
//    };

//    const handleLogin = () => {
//        const returnUrl = encodeURIComponent('http://localhost:5173/dashboard');
//        window.location.href = `http://localhost:5247/api/auth/login/google?returnUrl=${returnUrl}`;
//    };

//    const handleLogout = async () => {
//        try {
//            await fetch('http://localhost:5247/api/auth/logout', {
//                method: 'POST',
//                credentials: 'include'
//            });
//        } catch (error) {
//            console.error('Logout error:', error);
//        } finally {
//            setUser(null);
//            // Prze³aduj stronê aby wyczyœciæ cookies
//            window.location.href = 'http://localhost:5173';
//        }
//    };

//    if (loading) {
//        return (
//            <div style={{
//                display: 'flex',
//                justifyContent: 'center',
//                alignItems: 'center',
//                height: '100vh'
//            }}>
//                <div>Loading...</div>
//            </div>
//        );
//    }

//    return (
//        <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
//            <h1>Google Authentication Demo</h1>

//            {user ? (
//                <div>
//                    <div style={{
//                        display: 'flex',
//                        alignItems: 'center',
//                        gap: 16,
//                        marginBottom: 32
//                    }}>
//                        {user.pictureUrl && (
//                            <img
//                                src={user.pictureUrl}
//                                alt={user.displayName}
//                                style={{ width: 64, height: 64, borderRadius: '50%' }}
//                            />
//                        )}
//                        <div>
//                            <h2>Welcome, {user.displayName}!</h2>
//                            <p>{user.email}</p>
//                        </div>
//                    </div>

//                    <div style={{
//                        backgroundColor: '#f5f5f5',
//                        padding: 24,
//                        borderRadius: 8,
//                        marginBottom: 24
//                    }}>
//                        <h3>Dashboard</h3>
//                        <p>You are successfully logged in with Google OAuth!</p>
//                    </div>

//                    <button
//                        onClick={handleLogout}
//                        style={{
//                            padding: '12px 24px',
//                            backgroundColor: '#dc3545',
//                            color: 'white',
//                            border: 'none',
//                            borderRadius: 4,
//                            cursor: 'pointer'
//                        }}
//                    >
//                        Logout
//                    </button>

//                    {/* Przycisk do debugowania */}
//                    <button
//                        onClick={checkAuth}
//                        style={{
//                            padding: '12px 24px',
//                            marginLeft: '12px',
//                            backgroundColor: '#6c757d',
//                            color: 'white',
//                            border: 'none',
//                            borderRadius: 4,
//                            cursor: 'pointer'
//                        }}
//                    >
//                        Check Auth Status
//                    </button>
//                </div>
//            ) : (
//                <div style={{ textAlign: 'center', padding: 48 }}>
//                    <h2>Please log in to continue</h2>
//                    <button
//                        onClick={handleLogin}
//                        style={{
//                            padding: '16px 32px',
//                            fontSize: '18px',
//                            backgroundColor: '#4285F4',
//                            color: 'white',
//                            border: 'none',
//                            borderRadius: 8,
//                            cursor: 'pointer',
//                            display: 'inline-flex',
//                            alignItems: 'center',
//                            gap: 12,
//                            margin: '0 auto'
//                        }}
//                    >
//                        <svg width="24" height="24" viewBox="0 0 48 48">
//                            <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
//                            <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
//                            <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
//                            <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
//                        </svg>
//                        Sign in with Google
//                    </button>

//                    <div style={{ marginTop: '24px', fontSize: '14px', color: '#666' }}>
//                        <p>If you see CORS errors, check:</p>
//                        <ul style={{ textAlign: 'left', display: 'inline-block' }}>
//                            <li>Backend is running on http://localhost:5247</li>
//                            <li>CORS is properly configured in Program.cs</li>
//                            <li>Google Cloud Console redirect URIs are correct</li>
//                        </ul>
//                    </div>
//                </div>
//            )}
//        </div>
//    );
//}

//export default App;
import './App.css'

function App() {

    const handleLoginWithGoogle = () => {
        window.location.href = 'http://localhost:5247/api/auth/login/google?returnUrl=http://localhost:5173';
    }

    return (
        <>
            <div>
                <button onClick={handleLoginWithGoogle}>
                    Sign in with Google
                </button>
            </div>
        </>
    )
}

export default App