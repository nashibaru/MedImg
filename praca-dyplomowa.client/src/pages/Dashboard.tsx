//import { Container } from '@mui/material';
//import { useAuth } from '../context/AuthContext';
//import PageTitle from '../components/PageTitle';
//import AddImgButton from '../components/AddImgButton';
//import PublicSeriesList from '../components/PublicSeriesList';

//export default function Dashboard() {
//    const { user } = useAuth();
//    const isGuest = user?.role === 'guest';

//    return (
//        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

//            <PageTitle title='Medical Images' />
//            <PublicSeriesList isGuest={isGuest} />
//            {!isGuest && <AddImgButton />}

//        </Container>
//    );
//}

import { useState, useEffect, useMemo, useRef } from 'react';
import { Container, Box, CircularProgress, Stack } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import PageTitle from '../components/PageTitle';
import AddImgButton from '../components/AddImgButton';
import PublicSeriesList from '../components/PublicSeriesList';
import SeriesFilters from '../components/SeriesFilters';
import { fetchPublicSeries } from '../services/series';
import type { PublicSeries } from '../services/seriesType';

export default function Dashboard() {
    const { user } = useAuth();
    const isGuest = user?.role === 'guest';
    const [series, setSeries] = useState<PublicSeries[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        modality: '',
        search: '',
        rowsMin: '',
        rowsMax: '',
        colsMin: '',
        colsMax: '',
        bitsAllocated: '',
        photometric: ''
    });
    const hasFetched = useRef(false);

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchPublicSeries()
            .then(data => {
                console.log("Fetched series:", data);
                setSeries(data);
            })
            .finally(() => setLoading(false));
    }, []);

    const modalities = useMemo(() => {
        const mods = new Set(series.map(s => s.modality).filter(Boolean));
        return Array.from(mods).sort();
    }, [series]);

    const photometricOptions = useMemo(() => {
        const opts = new Set(series.map(s => s.photometricInterpretation).filter(Boolean));
        return Array.from(opts).sort();
    }, [series]);

    const filteredSeries = useMemo(() => {
        return series.filter(s => {
            if (filters.modality && s.modality !== filters.modality) return false;
            if (filters.search) {
                const searchLower = filters.search.toLowerCase();
                const inDesc = (s.studyDescription?.toLowerCase().includes(searchLower) ||
                    s.seriesDescription?.toLowerCase().includes(searchLower));
                if (!inDesc) return false;
            }
            if (filters.rowsMin && (Number(s.rows) < Number(filters.rowsMin))) return false;
            if (filters.rowsMax && (Number(s.rows) > Number(filters.rowsMax))) return false;
            if (filters.colsMin && (Number(s.columns) < Number(filters.colsMin))) return false;
            if (filters.colsMax && (Number(s.columns) > Number(filters.colsMax))) return false;
            if (filters.bitsAllocated && s.bitsAllocated !== filters.bitsAllocated) return false;
            if (filters.photometric && s.photometricInterpretation !== filters.photometric) return false;
            return true;
        });
    }, [series, filters]);

    return (
        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row">
            <PageTitle title="Medical Images" />
            <SeriesFilters modalities={modalities} photometricOptions={photometricOptions} filters={filters} onFilterChange={setFilters} />
        </Stack>
        {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                <CircularProgress />
            </Box>
        ) : (
            <PublicSeriesList series={filteredSeries} isGuest={isGuest} />
        )}
        {!isGuest && <AddImgButton />}
    </Container>
    );
}