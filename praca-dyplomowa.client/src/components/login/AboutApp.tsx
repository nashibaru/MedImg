import React from 'react';
import { Box, Typography } from '@mui/material';
import medimglogo from '../../assets/medimglogo.png';

export default function AboutApp() {
    return (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4, mt: 2 }}>
                <Box component="img" src={medimglogo} alt="MedImg Logo" sx={{
                        maxWidth: { xs: '80%', sm: '70%', md: '400px' },
                        width: '100%',
                        height: 'auto',
                        filter: 'drop-shadow(0 4px 12px rgba(1, 111, 177, 0.15))' }}
                />
            </Box>

            <Typography variant="h5" color="text.primary" gutterBottom fontWeight={600}>
                Anonymized Medical Imaging Platform
            </Typography>

            <Typography variant="body1" color="text.secondary" >
                A secure repository for anonymized medical images dedicated to education,
                research, and AI model training.
            </Typography>

            <Box sx={{ mt: 3 }}>
                {['Browse anonymized DICOM images', 'Contribute to medical research', 'Train AI models safely'].map((item, idx) => (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'secondary.main' }} />
                        <Typography variant="body2" color="text.primary">{item}</Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}