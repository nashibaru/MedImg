import { Snackbar, Alert } from '@mui/material';

interface SnackbarAlertProps {
    open: boolean;
    message: string;
    severity: 'success' | 'error';
    onClose: () => void;
    autoHideDuration?: number;
}

export default function SnackbarAlert({ open, message, severity = 'success', onClose, autoHideDuration = 4000 }: SnackbarAlertProps) {
    return (
        <Snackbar
            open={open}
            autoHideDuration={autoHideDuration}
            onClose={onClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
            <Alert severity={severity} onClose={onClose}>
                {message}
            </Alert>
        </Snackbar>
    );
}