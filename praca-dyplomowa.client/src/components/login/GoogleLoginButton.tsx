import { useAuth } from "../../context/AuthContext";
import Button from '@mui/material/Button';
import GoogleIcon from '@mui/icons-material/Google';

export default function GoogleLoginButton() {
    const { login, isLoading } = useAuth();

    return (
        <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={() => login()}
            disabled={isLoading}
            startIcon={<GoogleIcon />}
            sx={{
                py: 1.5,
                bgcolor: '#016fb1',
                '&:hover': { bgcolor: '#00538a' }
            }}
        >
            {isLoading ? 'Signing in...' : 'Sign in with Google'}
        </Button>
    );
}