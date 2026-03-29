import { useAuth } from '../../context/AuthContext';
import { Button } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

export default function GuestButton() {
    const { loginAsGuest, isLoading } = useAuth();

    const handleGuestLogin = () => {
        console.log('👤 Starting guest session...');
        loginAsGuest();
    };

    return (
        <Button
            fullWidth
            variant="outlined"
            size="large"
            onClick={handleGuestLogin}
            disabled={isLoading}
            startIcon={<PersonOutlineIcon />}
            sx={{
                py: 1.5,
                borderColor: 'primary.main',
                color: 'primary.main',
                '&:hover': { borderColor: 'primary.dark' }
            }}
        >
            Continue as Guest
        </Button>
    );
}