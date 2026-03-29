import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowGuests?: boolean;
}

export default function ProtectedRoute({ children, allowGuests = false }: ProtectedRouteProps) {
    const { user, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) return <div role="status" aria-live="polite">Loading...</div>; 

    if (!user) return <Navigate to="/" replace state={{ from: location.pathname }} />;

    if (user.role === 'guest' && !allowGuests) {
        return <Navigate to="/images" replace />;
    }

    return <>{children}</>;
}