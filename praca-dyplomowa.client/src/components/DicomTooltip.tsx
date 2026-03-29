import React from 'react';
import { Tooltip, Box, Typography } from '@mui/material';

interface DicomTooltipProps {
    tags?: Record<string, any>;
    children: React.ReactElement;
}

export default function DicomTooltip({ tags, children }: DicomTooltipProps) {
    if (!tags || Object.keys(tags).length === 0) {
        return children; // brak tooltipa
    }

    // Przygotuj zawartoœæ tooltipa – np. lista tagów w formie tabeli
    const content = (
        <Box sx={{ maxHeight: 300, overflow: 'auto', p: 1 }}>
            {Object.entries(tags).map(([tag, value]) => (
                <Box key={tag} sx={{ display: 'flex', gap: 1, fontSize: '0.75rem' }}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', minWidth: 80 }}>
                        {tag}
                    </Typography>
                    <Typography variant="caption" sx={{ wordBreak: 'break-word' }}>
                        {String(value)}
                    </Typography>
                </Box>
            ))}
        </Box>
    );

    return (
        <Tooltip title={content} arrow placement="right">
            {children}
        </Tooltip>
    );
}