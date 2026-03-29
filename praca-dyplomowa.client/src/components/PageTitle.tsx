import { Box, Typography } from '@mui/material';

interface PageTitleProps {
    title: string;
}

export default function PageTitle({ title }: PageTitleProps) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', my: 3 }}>
            <Typography variant="h4" component="h1">
                { title }
            </Typography>
        </Box>
    );
}