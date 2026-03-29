//import { useEffect, useState } from 'react';
//import {
//    Accordion, AccordionSummary, AccordionDetails,
//    Typography, List, ListItem, ListItemText, IconButton,
//    Box, CircularProgress
//} from '@mui/material';
//import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
//import DownloadIcon from '@mui/icons-material/Download';
//import VisibilityIcon from '@mui/icons-material/Visibility';
//import { fetchPublicSeries, API_BASE_URL } from '../services/series';
//import type { PublicSeries } from '../services/seriesType';
//import Thumbnail from './imageGrid/Thumbnail';
//import DicomTooltip from './DicomTooltip';

//export default function PublicSeriesList(isGuest : any) {
//    const [seriesList, setSeriesList] = useState<PublicSeries[]>([]);
//    const [loading, setLoading] = useState(true);

//    useEffect(() => {
//        fetchPublicSeries()
//            .then(data => setSeriesList(data))
//            .finally(() => setLoading(false));
//    }, []);

//    const handleDownloadSeries = (seriesId: string) => {
//        if (!seriesId) return;
//        window.open(`${API_BASE_URL}/api/dicom/series/${seriesId}/archive`, '_blank');
//    };

//    const handleDownloadInstance = (instanceId: string) => {
//        if (!instanceId) return;
//        window.open(`${API_BASE_URL}/api/dicom/download/${instanceId}/file`, '_blank');
//    };

//    const handlePreviewInstance = (instanceId: string) => {
//        window.open(`${API_BASE_URL}/api/dicom/instances/${instanceId}/preview`, '_blank');
//    };

//    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>;

//    return (
//        <Box>
//            {seriesList.map(series => (
//                <Accordion key={series.seriesId} sx={{ mb: 2 }}>
//                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
//                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
//                            <Thumbnail item={series} />
//                            <Box sx={{ ml: 2, flex: 1 }}>
//                                <DicomTooltip tags={{
//                                    'Study': series.studyDescription,
//                                    'Series': series.seriesDescription,
//                                    'Modality': series.modality,
//                                    'Body Part': series.bodyPart
//                                }}>
//                                    <Typography variant="subtitle1">Series ID: {series.seriesId}</Typography>
//                                </DicomTooltip>
//                            </Box>
//                            {!isGuest && <IconButton
//                                component="span" // zamiast buttona
//                                onClick={(e) => { e.stopPropagation(); handleDownloadSeries(series.seriesId); }}
//                            >
//                                <DownloadIcon />
//                            </IconButton>}
//                        </Box>
//                    </AccordionSummary>
//                    <AccordionDetails>
//                        <List>
//                            {series.instances.map(inst => (
//                                <ListItem key={inst.instanceId} secondaryAction={
//                                    <Box>
//                                        <IconButton edge="end" onClick={() => handlePreviewInstance(inst.instanceId)}>
//                                            <VisibilityIcon />
//                                        </IconButton>
//                                        {!isGuest && <IconButton edge="end" onClick={() => handleDownloadInstance(inst.instanceId)}>
//                                            <DownloadIcon />
//                                        </IconButton>}
//                                    </Box>
//                                }>
//                                    <ListItemText primary={inst.sopInstanceUID} />
//                                </ListItem>
//                            ))}
//                        </List>
//                    </AccordionDetails>
//                </Accordion>
//            ))}
//        </Box>
//    );
//}

import { Typography, List, ListItem, ListItemText, IconButton, Box, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { API_BASE_URL } from '../services/series';
import type { PublicSeries } from '../services/seriesType';
import Thumbnail from './imageGrid/Thumbnail';
import DicomTooltip from './DicomTooltip';

interface PublicSeriesListProps {
    series: PublicSeries[];
    isGuest?: boolean;
}

export default function PublicSeriesList({ series, isGuest = false }: PublicSeriesListProps) {
    const handleDownloadSeries = (seriesId: string) => {
        if (!seriesId) return;
        window.open(`${API_BASE_URL}/api/dicom/series/${seriesId}/archive`, '_blank');
    };

    const handleDownloadInstance = (instanceId: string) => {
        if (!instanceId) return;
        window.open(`${API_BASE_URL}/api/dicom/download/${instanceId}/file`, '_blank');
    };

    const handlePreviewInstance = (instanceId: string) => {
        window.open(`${API_BASE_URL}/api/dicom/instances/${instanceId}/preview`, '_blank');
    };

    return (
        <Box>
            {series.map(seriesItem => (
                <Accordion key={seriesItem.seriesId} sx={{ mb: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <Thumbnail item={seriesItem} />
                            <Box sx={{ ml: 2, flex: 1 }}>
                                <DicomTooltip tags={{
                                    'Study': seriesItem.studyDescription,
                                    'Series': seriesItem.seriesDescription,
                                    'Modality': seriesItem.modality,
                                    'Body Part': seriesItem.bodyPart
                                }}>
                                    <Typography variant="subtitle1">Series ID: {seriesItem.seriesId}</Typography>
                                </DicomTooltip>
                            </Box>
                            {!isGuest && (
                                <IconButton
                                    component="span"
                                    onClick={(e) => { e.stopPropagation(); handleDownloadSeries(seriesItem.seriesId); }}
                                >
                                    <DownloadIcon />
                                </IconButton>
                            )}
                        </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                        <List>
                            {seriesItem.instances.map(inst => (
                                <ListItem key={inst.instanceId} secondaryAction={
                                    <Box>
                                        <IconButton edge="end" onClick={() => handlePreviewInstance(inst.instanceId)}>
                                            <VisibilityIcon />
                                        </IconButton>
                                        {!isGuest && (
                                            <IconButton edge="end" onClick={() => handleDownloadInstance(inst.instanceId)}>
                                                <DownloadIcon />
                                            </IconButton>
                                        )}
                                    </Box>
                                }>
                                    <ListItemText primary={inst.sopInstanceUID} />
                                </ListItem>
                            ))}
                        </List>
                    </AccordionDetails>
                </Accordion>
            ))}
        </Box>
    );
}