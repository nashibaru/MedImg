import { Box, Select, MenuItem, TextField, IconButton, Tooltip, Button, Popover, FormControl } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import CropIcon from '@mui/icons-material/Crop';
import { useState } from 'react';

interface Filters {
    modality: string;
    search: string;
    rowsMin: string;
    rowsMax: string;
    colsMin: string;
    colsMax: string;
    bitsAllocated: string;
    photometric: string;
}

interface SeriesFiltersProps {
    modalities: string[];
    photometricOptions: (string | undefined)[];
    filters: Filters;
    onFilterChange: (newFilters: Filters) => void;
}

export default function SeriesFilters({ modalities, photometricOptions, filters, onFilterChange, }: SeriesFiltersProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    const handleChange = (field: keyof Filters, value: string) => {
        onFilterChange({ ...filters, [field]: value });
    };

    const clearFilters = () => {
        onFilterChange({
            modality: '',
            search: '',
            rowsMin: '',
            rowsMax: '',
            colsMin: '',
            colsMax: '',
            bitsAllocated: '',
            photometric: '',
        });
        handleClose();
    };

    return (
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', my: 3, mx: 2 }}>
            <Tooltip title="Modality" placement="top" arrow>
                <FormControl size="small" sx={{ minWidth: 20 }}>
                    <Select
                        value={filters.modality}
                        onChange={(e) => handleChange('modality', e.target.value)}
                        displayEmpty
                    >
                        <MenuItem value="">All</MenuItem>
                        {modalities.map(mod => <MenuItem key={mod} value={mod}>{mod}</MenuItem>)}
                    </Select>
                </FormControl>
            </Tooltip>

            <Tooltip title="Search in description" placement="top" arrow>
                <TextField
                    size="small"
                    placeholder="Search"
                    value={filters.search}
                    onChange={(e) => handleChange('search', e.target.value)}
                    sx={{ minWidth: 120 }}
                    InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{ mr: 0.5 }} /> }}
                />
            </Tooltip>

            <Tooltip title="Bits allocated" placement="top" arrow>
                <FormControl size="small" sx={{ minWidth: 20 }}>
                    <Select
                        value={filters.bitsAllocated}
                        onChange={(e) => handleChange('bitsAllocated', e.target.value)}
                        displayEmpty
                    >
                        <MenuItem value="">Bits</MenuItem>
                        <MenuItem value="8">8</MenuItem>
                        <MenuItem value="16">16</MenuItem>
                        <MenuItem value="32">32</MenuItem>
                    </Select>
                </FormControl>
            </Tooltip>

            {/*<Tooltip title="Photometric interpretation">*/}
            {/*    <FormControl size="small" sx={{ minWidth: 100 }}>*/}
            {/*        <Select*/}
            {/*            value={filters.photometric}*/}
            {/*            onChange={(e) => handleChange('photometric', e.target.value)}*/}
            {/*            displayEmpty*/}
            {/*        >*/}
            {/*            <MenuItem value="">Photometric</MenuItem>*/}
            {/*            {photometricOptions.map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}*/}
            {/*        </Select>*/}
            {/*    </FormControl>*/}
            {/*</Tooltip>*/}

            <Button
                size="small"
                variant="outlined"
                startIcon={<CropIcon />}
                onClick={handleClick}
            >
                Dimensions
            </Button>

            <Tooltip title="Clear all filters" placement="top" arrow>
                <IconButton size="small" onClick={clearFilters}>
                    <ClearIcon />
                </IconButton>
            </Tooltip>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Box sx={{ p: 2, width: 280, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <TextField
                        size="small"
                        label="Min rows"
                        type="number"
                        value={filters.rowsMin}
                        onChange={(e) => handleChange('rowsMin', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label="Max rows"
                        type="number"
                        value={filters.rowsMax}
                        onChange={(e) => handleChange('rowsMax', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label="Min cols"
                        type="number"
                        value={filters.colsMin}
                        onChange={(e) => handleChange('colsMin', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label="Max cols"
                        type="number"
                        value={filters.colsMax}
                        onChange={(e) => handleChange('colsMax', e.target.value)}
                    />
                </Box>
            </Popover>
        </Box>
    );
}