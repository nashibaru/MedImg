import { AppBar, Toolbar, Typography, Box, Container } from '@mui/material';
import NavbarLogo from './NavbarLogo';
import ThemeToggle from '../theme/ThemeToggle';
import MenuToggle from './MenuToggle';
import GuestState from '../state/GuestState';
import LoggedInState from '../state/LoggedInState';
import { useAuth } from "../../context/AuthContext";
import { useState } from 'react';

export default function Navbar() {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const { user, isAuthenticated, login } = useAuth();

    const handleGoogleLogin = () => {
        login('google');
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const isGuest = user?.role === 'guest';

    return (
        <AppBar position="sticky" elevation={0}>
            <Container maxWidth="xl">
                <Toolbar disableGutters sx={{ display: 'flex', justifyContent: 'space-between', py: 1, minHeight: 64 }}>

                    {/* Logo po lewej stronie */}
                    <NavbarLogo />

                    {/* Prawa strona - kontrole */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

                        <ThemeToggle />

                        {isAuthenticated && user ? (
                            <>
                                {isGuest
                                    ? <GuestState onGoogleLogin={handleGoogleLogin} />
                                    : <LoggedInState user={user} onMenuOpen={handleMenuOpen} />}

                                {!isGuest && <MenuToggle anchorEl={anchorEl} onClose={handleMenuClose} />}
                            </>
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }} >
                                Not signed in
                            </Typography>
                        )}
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
}