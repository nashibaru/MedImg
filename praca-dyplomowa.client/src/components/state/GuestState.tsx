import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import GoogleIcon from '@mui/icons-material/Google';
import { useTheme, alpha } from '@mui/material/styles';

interface GuestStateProps {
    onGoogleLogin: () => void;
}

export default function GuestState({ onGoogleLogin }: GuestStateProps){
    const theme = useTheme();

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2
        }}>
            <Chip
                label="Guest"
                size="small"
                sx={{
                    backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                    color: theme.palette.secondary.dark,
                    fontWeight: 500,
                    height: 28,
                }}
            />

            <Button
                variant="contained"
                size="small"
                startIcon={<GoogleIcon />}
                onClick={onGoogleLogin}
                sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500,
                    px: 2,
                    py: 0.5,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    '&:hover': {
                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                    }
                }}
            >
                Sign in with Google
            </Button>
        </Box>
    );
}