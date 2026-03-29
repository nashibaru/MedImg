import IconButton from '@mui/material/IconButton';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useTheme as useAppTheme } from '../../context/ThemeContext';
import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';

export default function ThemeToggle() {
    const { mode, toggleTheme } = useAppTheme();
    const theme = useTheme();

    return (
        <IconButton
            onClick={toggleTheme}
            sx={{
                border: `1px solid ${theme.palette.medColors?.border || theme.palette.divider}`,
                borderRadius: 2,
                p: 1,
                backgroundColor: theme.palette.background.paper,
                '&:hover': {
                    backgroundColor: theme.palette.medColors?.highlight || alpha(theme.palette.primary.main, 0.08),
                }
            }}
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
        >
            {mode === 'dark' ? (
                <Brightness7Icon sx={{
                    color: theme.palette.warning.main
                }} />
            ) : (
                <Brightness4Icon sx={{
                    color: theme.palette.primary.main
                }} />
            )}
        </IconButton>
    );
}