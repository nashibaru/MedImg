import React, { useState } from 'react';
import { Popper, Paper, Fade, Typography, Box } from '@mui/material';

interface DicomPopperProps {
    tags?: Record<string, any>;
    open: React.ReactElement;
    anchorEl: HTMLElement | null;
    children: React.ReactElement;
}

export default function DicomPopper({ tags, open, anchorEl, children }: DicomPopperProps) {
    return (
        <>
            {children}
            <Popper open={open} anchorEl={anchorEl} placement="right-start" transition>
                {({ TransitionProps }) => (
                    <Fade {...TransitionProps} timeout={350}>
                        <Paper sx={{ p: 2, maxWidth: 400, maxHeight: 300, overflow: 'auto' }}>
                            {tags ? (
                                Object.entries(tags).map(([name, value]) => (
                                    <Typography key={name} variant="caption" display="block">
                                        <strong>{name}:</strong> {String(value)}
                                    </Typography>
                                ))
                            ) : (
                                <Typography variant="body2">Parsing DICOM...</Typography>
                            )}
                        </Paper>
                    </Fade>
                )}
            </Popper>
        </>
    );
}