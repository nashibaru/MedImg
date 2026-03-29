import { useAuth } from '../../context/AuthContext';
import GoogleLoginButton from './GoogleLoginButton';
import GuestButton from './GuestButton';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';

export default function LoginCard() {
    const { error } = useAuth();
    return (
        <Paper sx={{ flex: 1, p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h4" color="text.primary" gutterBottom fontWeight={600}>
                Welcome Back
            </Typography>

            <Typography variant="body2" color="text.secondary">
                Sign in to access the full repository features or continue as guest to browse public cases.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {error}
                </Alert>
            )}

            <Stack spacing={2} sx={{ mt: 2 }}>
                <GoogleLoginButton />
                <Divider sx={{ color: 'grey.400' }}>or</Divider>
                <GuestButton />
            </Stack>

            <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'grey.200' }}>
                <Typography variant="caption" color="grey.600" display="block">
                    By continuing, you agree to our{' '}
                    <Typography component="span" variant="caption" sx={{ color: 'primary.main', cursor: 'pointer' }}>
                        Terms of Service
                    </Typography>{' '}
                    and{' '}
                    <Typography component="span" variant="caption" sx={{ color: 'primary.main', cursor: 'pointer' }}>
                        Privacy Policy
                    </Typography>
                </Typography>

                <Typography variant="caption" color="grey.600" sx={{ mt: 1, display: 'block' }}>
                    Medical data is fully anonymized in compliance with HIPAA and GDPR regulations.
                </Typography>
            </Box>
        </Paper>
    );
}