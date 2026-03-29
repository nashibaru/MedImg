import React, { useState } from 'react';
import { Container, Typography, Box, Button, List, ListItem, ListItemIcon, ListItemText, Checkbox, IconButton, Paper, CircularProgress, Tooltip } from '@mui/material';
import { Folder as FolderIcon, InsertDriveFile as FileIcon, Delete as DeleteIcon, Warning as WarningIcon } from '@mui/icons-material';
import { uploadFile, checkInstance, createBinding } from '../services/series';
import DicomTooltip from '../components/DicomTooltip';
import DicomPopper from '../components/DicomPopper';
import PageTitle from '../components/PageTitle';
import SnackbarAlert from '../components/SnackbarAlert';
import parseDicomFile from '../utils/dicomParser';

interface FileItem {
    id: string;
    file: File;
    isPrivate: boolean;
    forcedPrivate?: boolean;
    warningMessage?: string;
}

export default function AddImages() {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [uploading, setUploading] = useState(false);
    const [parsedTags, setParsedTags] = useState<Record<string, Record<string, string>>>({});
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
    const [checking, setChecking] = useState<Record<string, boolean>>({});

    const addFileWithValidation = async (file: File, isPrivateDefault: boolean) => {
        const fileId = `${file.name}-${Date.now()}-${Math.random()}`; // tymczasowe id
        setChecking(prev => ({ ...prev, [fileId]: true }));

        try {
            const tags = await parseDicomFile(file);
            const sopInstanceUid = tags['SOP Instance UID'];
            if (!sopInstanceUid) {
                setSnackbar({ open: true, message: 'Cannot read SOPInstanceUID from DICOM', severity: 'error' });
                return;
            }

            const check = await checkInstance(sopInstanceUid);
            if (check.exists) {
                if (check.isOwnedByCurrentUser) {
                    setSnackbar({ open: true, message: 'You have already added this instance', severity: 'error' });
                    return;
                }
                if (check.isPublicElsewhere) {
                    setFiles(prev => [...prev, {
                        id: fileId,
                        file,
                        isPrivate: true,
                        forcedPrivate: true,
                        warningMessage: 'This instance is already public by another user, so it has been set as private.',
                    }]);
                } else {
                    setFiles(prev => [...prev, {
                        id: fileId,
                        file,
                        isPrivate: isPrivateDefault,
                    }]);
                }
            } else {
                setFiles(prev => [...prev, {
                    id: fileId,
                    file,
                    isPrivate: isPrivateDefault,
                }]);
            }
            setParsedTags(prev => ({ ...prev, [fileId]: tags }));
        } catch (err) {
            setSnackbar({ open: true, message: 'Error parsing DICOM', severity: 'error' });
        } finally {
            setChecking(prev => ({ ...prev, [fileId]: false }));
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files) return;
        const selectedFiles = Array.from(event.target.files);
        selectedFiles.forEach(file => addFileWithValidation(file, false));
        // Reset inputa, aby umo¿liwiæ ponowny wybór tych samych plików
        event.target.value = '';
    };

    const handleFolderSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files) return;
        const allFiles = Array.from(event.target.files);
        // Filtrujemy tylko pliki z rozszerzeniem .dcm (lub .dicom)
        const selectedFiles = allFiles.filter(file =>
            file.name.toLowerCase().endsWith('.dcm') ||
            file.name.toLowerCase().endsWith('.dicom')
        );
        selectedFiles.forEach(file => addFileWithValidation(file, false));
        event.target.value = '';
    };

    // Usuniêcie pliku z listy
    const handleRemoveFile = (id: string) => {
        setFiles((prev) => prev.filter((item) => item.id !== id));
    };

    // Zmiana statusu prywatnoœci dla pliku
    const handlePrivacyChange = (id: string, checked: boolean) => {
        setFiles((prev) =>
            prev.map((item) => (item.id === id ? { ...item, isPrivate: checked } : item))
        );
    };

    const handleUpload = async () => {
        if (files.length === 0) return;
        setUploading(true);
        try {
            const uploadResults = await Promise.all(
                files.map(async (item) => {
                    const sopUid = parsedTags[item.id]?.['SOP Instance UID'];
                    console.log(`SOP: ` + sopUid);
                    const result = await uploadFile(item.file, item.isPrivate, sopUid);
                    return {
                        instanceId: result.instanceId,
                        seriesId: result.seriesId,
                        isPrivate: item.isPrivate,
                        sopUid,
                    };
                })
            );

            await Promise.all(
                uploadResults.map(res => createBinding({
                    instanceId: res.instanceId,
                    seriesId: res.seriesId,
                    isPrivate: res.isPrivate,
                    sopInstanceUid: res.sopUid,
                }))
            );

            setSnackbar({ open: true, message: 'File(s) uploaded', severity: 'success' });
            setFiles([]);
            setParsedTags({});
        } catch (error) {
            setSnackbar({ open: true, message: 'Upload error', severity: 'error' });
        } finally {
            setUploading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            <PageTitle title='Add Images' />

            {/* Przycisk wyboru plików */}
            <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
                <Button variant="contained" component="label" disabled={uploading}>
                    Choose images
                    <input type="file" multiple hidden onChange={handleFileSelect} disabled={uploading} />
                </Button>
                <Button variant="outlined" component="label" disabled={uploading} startIcon={<FolderIcon />}>
                    Choose folder
                    <input type="file" /* @ts-ignore – webkitdirectory jest niestandardowy */
                        webkitdirectory="" directory=""
                        multiple hidden onChange={handleFolderSelect} disabled={uploading}
                    />
                </Button>
            </Box>

            {/* Lista plików */}
            {files.length > 0 && (
                <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Added files:
                    </Typography>
                    <List>
                        {files.map((item) => (
                            <DicomTooltip key={item.id} tags={parsedTags[item.id]}>
                                <ListItem
                                    onMouseEnter={(e) => {
                                        setAnchorEl(e.currentTarget);
                                        setHoveredItemId(item.id);
                                    }}
                                    onMouseLeave={() => {
                                        setAnchorEl(null);
                                        setHoveredItemId(null);
                                    }}
                                    secondaryAction={
                                        <IconButton edge="end" onClick={() => handleRemoveFile(item.id)} disabled={uploading}>
                                            <DeleteIcon />
                                        </IconButton>
                                    }
                                    divider
                                >
                                    <ListItemIcon>
                                        {item.warningMessage ? (
                                            <Tooltip title={item.warningMessage}>
                                                <WarningIcon color="warning" sx={{ mr: 1 }} />
                                            </Tooltip>
                                        ) : <FileIcon />
                                        }
                                    </ListItemIcon>
                                    <ListItemText primary={item.file.name} />
                                    <Checkbox
                                        checked={item.isPrivate}
                                        onChange={(e) => handlePrivacyChange(item.id, e.target.checked)}
                                        title="Private"
                                        disabled={uploading}
                                    />
                                </ListItem>
                            </DicomTooltip>

                        ))}
                    </List>
                </Paper>
            )}

            {/* Przycisk wysy³ki (widoczny tylko gdy s¹ pliki) */}
            {files.length > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleUpload}
                        disabled={uploading || files.length === 0}
                        startIcon={uploading ? <CircularProgress size={20} /> : null}
                    >
                        {uploading ? 'Sending...' : 'Send'}
                    </Button>
                </Box>
            )}

            <SnackbarAlert open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} />
        </Container>
    );
}