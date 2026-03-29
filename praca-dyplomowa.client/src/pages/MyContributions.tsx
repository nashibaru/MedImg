import { useEffect, useState } from 'react';
import { Container, Box, CircularProgress, Accordion, AccordionSummary, AccordionDetails, Typography, Grid } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { fetchMyInstances, updateInstancePrivacy, deleteInstance } from '../services/series';
import type { Instance } from '../services/seriesType';
import InstanceCard from '../components/InstanceCard';
import { useAuth } from '../context/AuthContext';
import PageTitle from '../components/PageTitle';
import AddImgButton from '../components/AddImgButton';
import SnackbarAlert from '../components/SnackbarAlert';

export default function MyContributions() {
    const [instances, setInstances] = useState<Instance[]>([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const { user } = useAuth();

    const loadInstances = () => {
        setLoading(true);
        fetchMyInstances()
            .then(data => setInstances(data))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadInstances();
    }, []);

    const grouped = instances.reduce((acc, inst) => {
        if (!acc[inst.seriesId]) acc[inst.seriesId] = [];
        acc[inst.seriesId].push(inst);
        return acc;
    }, {} as Record<string, Instance[]>);

    const handlePrivacyToggle = async (instanceId: string, currentPrivate: boolean) => {
        try {
            await updateInstancePrivacy(instanceId, !currentPrivate);
            setInstances(prev => prev.map(i => i.instanceId === instanceId ? { ...i, isPrivate: !currentPrivate } : i));
            setSnackbar({ open: true, message: 'Privacy updated', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Update error', severity: 'error' });
        }
    };

    const handleDelete = async (instanceId: string) => {
        if (!window.confirm('Delete this instance?')) return;
        try {
            await deleteInstance(instanceId);
            setInstances(prev => prev.filter(i => i.instanceId !== instanceId));
            setSnackbar({ open: true, message: 'Instance deleted', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Delete error', severity: 'error' });
        }
    };

    return (
        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            <PageTitle title='My Contributions' />

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 4, mx: 'auto' }}>
                    <CircularProgress />
                </Box>
            ) : (
                    Object.entries(grouped).map(([seriesId, instList]) => (
                        <Accordion key={seriesId} defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <Typography variant="h6">Series: {seriesId}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid container spacing={2}>
                                    {instList.map(inst => (
                                        <InstanceCard
                                            key={inst.instanceId}
                                            instance={inst}
                                            onPrivacyToggle={handlePrivacyToggle}
                                            onDelete={handleDelete}
                                        />
                                    ))}
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    ))
            )}

            <SnackbarAlert open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} />
            <AddImgButton />
        </Container>
    );
}