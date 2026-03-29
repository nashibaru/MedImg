import { Box, Container } from '@mui/material';
import AboutApp from '../components/login/AboutApp';
import LoginCard from '../components/login/LoginCard';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export default function LoginPage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) navigate('/images', { replace: true });
    }, [user, navigate]);

    if (user) return null;

    return (
        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
            <Box sx={{ width: '100%', display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4, py: 4 }}>

                {/* Lewa kolumna - Opis aplikacji */}
                <AboutApp />

                {/* Prawa kolumna - Formularz logowania */}
                <LoginCard />
            </Box>
        </Container>
    );
}