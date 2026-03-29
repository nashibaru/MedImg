import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import medimglogo from '../../assets/medimglogo.png';
import { useTheme } from '@mui/material/styles';
import { useTheme as useAppTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';

export default function NavbarLogo() {
    const { mode } = useAppTheme();
    const theme = useTheme();

    return (
        <Box
            component={Link}
            to='/images'
            sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexShrink: 0
        }}>
            <img
                src={medimglogo}
                alt="MedImg Logo"
                style={{
                    height: 40,
                    filter: mode === 'dark' ? 'brightness(1.2) contrast(1.1)' : 'none'
                }}
            />
            <Typography
                variant="h6"
                sx={{
                    fontWeight: 600,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                    display: { xs: 'none', sm: 'block' }
                }}
            >
                Repository
            </Typography>
        </Box>
    );
}