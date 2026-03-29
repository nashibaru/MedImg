import React from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../assets/Theme';

const ThemeWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { mode } = useTheme();
    const theme = getTheme(mode);

    return (
        <MuiThemeProvider theme={theme}>
            <CssBaseline />
            {children}
        </MuiThemeProvider>
    );
};

export default ThemeWrapper;