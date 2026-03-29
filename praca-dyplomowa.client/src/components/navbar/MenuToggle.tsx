import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SettingsIcon from '@mui/icons-material/Settings';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import FolderSharedIcon from '@mui/icons-material/FolderShared';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface MenuToggleProps {
    anchorEl: HTMLElement | null;
    onClose: () => void;
}

export default function MenuToggle({ anchorEl, onClose }: MenuToggleProps) {
    const theme = useTheme();
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        onClose();
        logout();
    };

    const handleMyContributions = () => {
        onClose();
        navigate('/my-contributions');
    };

    const handleSettings = () => {
        onClose();
        // na razie tylko zamykamy, póŸniej mo¿na dodaæ nawigacjê do ustawieñ
    };

    return (
        <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={onClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
                paper: {
                    sx: {
                        mt: 1.5,
                        minWidth: 200,
                        borderRadius: 2,
                        border: `1px solid ${theme.palette.medColors?.border || theme.palette.divider}`,
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                    }
                }
            }}
        >
            <MenuItem
                onClick={handleMyContributions}
                sx={{ py: 1.5 }}
            >
                <FolderSharedIcon fontSize="small" sx={{ mr: 2, color: 'text.secondary' }} />
                My Contributions
            </MenuItem>
            <MenuItem
                onClick={handleSettings}
                sx={{ py: 1.5 }}
            >
                <SettingsIcon fontSize="small" sx={{ mr: 2, color: 'text.secondary' }} />
                Settings
            </MenuItem>
            <MenuItem
                onClick={handleLogout}
                sx={{ py: 1.5, color: theme.palette.error.main }}
            >
                <ExitToAppIcon fontSize="small" sx={{ mr: 2, color: 'inherit' }} />
                Logout
            </MenuItem>
        </Menu>
    );
}