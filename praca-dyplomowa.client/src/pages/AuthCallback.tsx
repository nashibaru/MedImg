import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
    const { checkAuth, isLoading, isProcessingOAuth, user } = useAuth();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return (
        <div>
            <h1>Authenticating...</h1>
            <p>Please wait while we complete the authentication process.</p>
            {isProcessingOAuth && <p>Processing OAuth callback...</p>}
            {isLoading && <p>Checking authentication status...</p>}
            {user && <p>Authentication successful! Redirecting...</p>}
        </div>
    );
}