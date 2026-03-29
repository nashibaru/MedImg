import { Fab } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom'

export default function AddImgButton() {
    const navigate = useNavigate();

    return (
        <Fab
            variant='extended'
            color="primary"
            aria-label="dodaj obrazy"
            sx={{ position: 'fixed', bottom: 16, right: 16, fontSize: 15 }}
            onClick={() => navigate('/add-images')}
        >
            Add Images <AddIcon sx={{ marginBottom: 0.18, fontSize: 26 }} />
        </Fab>
    );
}