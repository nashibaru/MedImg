import React from 'react';
import { Box, Chip, Typography, IconButton, Avatar } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import type { UserDTO } from '../../context/AuthContext';

interface LoggedInStateProps {
    user: UserDTO;
    onMenuOpen: (event: React.MouseEvent<HTMLElement>) => void;
}

export default function LoggedInState({ user, onMenuOpen }: LoggedInStateProps) {
    const theme = useTheme();

    return (
        <>
            <Box sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                gap: 1.5
            }}>
                <Chip
                    label={user.role || 'User'}
                    size="small"
                    sx={{
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.dark,
                        fontWeight: 500,
                        height: 28,
                    }}
                />
                <Typography
                    variant="body2"
                    color="text.primary"
                    fontWeight={500}
                    sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                    {user.displayName || user.email || 'User'}
                </Typography>
            </Box>

            <IconButton
                onClick={onMenuOpen}
                sx={{
                    border: `1px solid ${theme.palette.medColors?.border || theme.palette.divider}`,
                    p: 0.5,
                    '&:hover': {
                        backgroundColor: theme.palette.medColors?.highlight || alpha(theme.palette.primary.main, 0.08),
                    }
                }}
                aria-label="Open user menu"
            >
                <Avatar
                    src={user.pictureUrl}
                    sx={{
                        width: 36,
                        height: 36,
                        border: `2px solid ${theme.palette.medColors?.accent || theme.palette.grey[400]}`
                    }}
                >
                    {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                </Avatar>
            </IconButton>
        </>
    );
}