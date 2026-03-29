//// theme.ts
//import { createTheme } from '@mui/material/styles';

//export const theme = createTheme({
//    palette: {
//        primary: {
//            main: '#016fb1', // G³ówny kolor - b³êkitny
//            light: '#4a9ed4',
//            dark: '#00538a',
//            contrastText: '#ffffff',
//        },
//        secondary: {
//            main: '#2a9e9f', // Drugi kolor - turkusowy
//            light: '#5bc0c0',
//            dark: '#1d7071',
//            contrastText: '#ffffff',
//        },
//        background: {
//            default: '#f5f8fb', // Jasne t³o
//            paper: '#ffffff',
//        },
//        text: {
//            primary: '#083a4a', // Ciemny morski dla tekstu
//            secondary: '#016fb1', // B³êkitny dla podtekstu
//        },
//        grey: {
//            100: '#f5f8fb',
//            200: '#e9f2f9',
//            300: '#d9e7f2',
//            400: '#8cb6d3', // Jasny niebieski
//            500: '#5a8cb3',
//            600: '#2a6689',
//            700: '#083a4a', // Ciemny morski
//            800: '#052734',
//            900: '#000101', // Prawie czarny
//        },
//        common: {
//            black: '#000101',
//            white: '#ffffff',
//        },
//        // Dodatkowe kolory specyficzne dla aplikacji
//        medColors: {
//            accent: '#8cb6d3',
//            border: '#e9f2f9',
//            success: '#2a9e9f', // U¿ywamy turkusowego jako success
//            warning: '#f39c12',
//            error: '#e74c3c',
//            info: '#016fb1', // U¿ywamy b³êkitnego jako info
//        },
//    },
//    typography: {
//        fontFamily: [
//            'Inter',
//            'Roboto',
//            '-apple-system',
//            'BlinkMacSystemFont',
//            '"Segoe UI"',
//            '"Helvetica Neue"',
//            'Arial',
//            'sans-serif',
//        ].join(','),
//        h1: {
//            color: '#083a4a',
//            fontWeight: 700,
//        },
//        h2: {
//            color: '#083a4a',
//            fontWeight: 600,
//        },
//        h3: {
//            color: '#016fb1',
//            fontWeight: 600,
//        },
//        h4: {
//            color: '#016fb1',
//            fontWeight: 500,
//        },
//        h5: {
//            color: '#2a9e9f',
//            fontWeight: 500,
//        },
//        h6: {
//            color: '#083a4a',
//            fontWeight: 500,
//        },
//        body1: {
//            color: '#083a4a',
//        },
//        body2: {
//            color: '#2a6689',
//        },
//    },
//    shape: {
//        borderRadius: 12, // Nowoczesne zaokr¹glenia
//    },
//    components: {
//        MuiButton: {
//            styleOverrides: {
//                root: {
//                    textTransform: 'none',
//                    fontWeight: 500,
//                    borderRadius: 8,
//                },
//                containedPrimary: {
//                    background: 'linear-gradient(135deg, #016fb1 0%, #2a9e9f 100%)',
//                    '&:hover': {
//                        background: 'linear-gradient(135deg, #00538a 0%, #1d7071 100%)',
//                        boxShadow: '0 6px 20px rgba(1, 111, 177, 0.25)',
//                    },
//                },
//                outlinedPrimary: {
//                    borderColor: '#016fb1',
//                    color: '#016fb1',
//                    '&:hover': {
//                        backgroundColor: 'rgba(1, 111, 177, 0.08)',
//                        borderColor: '#00538a',
//                    },
//                },
//            },
//        },
//        MuiCard: {
//            styleOverrides: {
//                root: {
//                    borderRadius: 16,
//                    border: '1px solid #e9f2f9',
//                    boxShadow: '0 4px 20px rgba(8, 58, 74, 0.06)',
//                    overflow: 'hidden',
//                },
//            },
//        },
//        MuiAppBar: {
//            styleOverrides: {
//                root: {
//                    backgroundColor: '#ffffff',
//                    color: '#083a4a',
//                    boxShadow: '0 2px 12px rgba(8, 58, 74, 0.08)',
//                },
//            },
//        },
//        MuiPaper: {
//            styleOverrides: {
//                root: {
//                    backgroundImage: 'none', // Usuwa domyœlny gradient
//                },
//            },
//        },
//        MuiDivider: {
//            styleOverrides: {
//                root: {
//                    borderColor: '#e9f2f9',
//                },
//            },
//        },
//        MuiTextField: {
//            styleOverrides: {
//                root: {
//                    '& .MuiOutlinedInput-root': {
//                        borderRadius: 8,
//                        '& fieldset': {
//                            borderColor: '#d9e7f2',
//                        },
//                        '&:hover fieldset': {
//                            borderColor: '#8cb6d3',
//                        },
//                        '&.Mui-focused fieldset': {
//                            borderColor: '#016fb1',
//                        },
//                    },
//                },
//            },
//        },
//    },
//});

//// Rozszerz typy MUI o nasze custom kolory
//declare module '@mui/material/styles' {
//    interface Palette {
//        medColors: {
//            accent: string;
//            border: string;
//            success: string;
//            warning: string;
//            error: string;
//            info: string;
//        };
//    }
//    interface PaletteOptions {
//        medColors: {
//            accent: string;
//            border: string;
//            success: string;
//            warning: string;
//            error: string;
//            info: string;
//        };
//    }
//}

//declare module '@mui/material/Button' {
//    interface ButtonPropsColorOverrides {
//        medColors: true;
//    }
//}

// theme/index.ts
import { createTheme, alpha } from '@mui/material';
import type { PaletteMode } from '@mui/material';

// Wspólne kolory niezale¿ne od trybu
const colors = {
    primary: {
        main: '#016fb1',
        light: '#4a9ed4',
        dark: '#00538a',
    },
    secondary: {
        main: '#2a9e9f',
        light: '#5bc0c0',
        dark: '#1d7071',
    },
    // Neutralne kolory dla obu trybów - bazowane na Twojej palecie
    neutral: {
        50: '#fafcfd',
        100: '#f5f8fb',
        200: '#e9f2f9',
        300: '#d9e7f2',
        400: '#8cb6d3',  // Jasny niebieski
        500: '#5a8cb3',
        600: '#2a6689',
        700: '#083a4a',  // Ciemny morski
        800: '#052734',
        900: '#000101',  // Prawie czarny
    },
    // Status colors
    status: {
        success: '#2a9e9f',
        warning: '#f39c12',
        error: '#e74c3c',
        info: '#016fb1',
    },
};

// Funkcja tworz¹ca theme w zale¿noœci od trybu
export const getTheme = (mode: PaletteMode) => {
    const isDark = mode === 'dark';

    return createTheme({
        palette: {
            mode,
            // Kolory podstawowe (bez zmian w obu trybach)
            primary: {
                main: colors.primary.main,
                light: colors.primary.light,
                dark: colors.primary.dark,
                contrastText: isDark ? colors.neutral[900] : '#ffffff',
            },
            secondary: {
                main: colors.secondary.main,
                light: colors.secondary.light,
                dark: colors.secondary.dark,
                contrastText: isDark ? colors.neutral[900] : '#ffffff',
            },
            // Background zmienia siê w zale¿noœci od trybu
            background: {
                default: isDark ? colors.neutral[900] : colors.neutral[100],
                paper: isDark ? colors.neutral[800] : '#ffffff',
            },
            // Tekst zmienia siê w zale¿noœci od trybu
            text: {
                primary: isDark ? colors.neutral[100] : colors.neutral[700],
                secondary: isDark ? colors.neutral[400] : colors.neutral[600],
                disabled: isDark ? alpha(colors.neutral[100], 0.38) : alpha(colors.neutral[900], 0.38),
            },
            // Divider
            divider: isDark ? alpha(colors.neutral[100], 0.12) : alpha(colors.neutral[900], 0.12),
            // Grey scale dostosowany do trybu
            grey: colors.neutral,
            // Common colors
            common: {
                black: colors.neutral[900],
                white: '#ffffff',
            },
            // Custom colors dla aplikacji medycznej - ZACHOWUJEMY TWOJ¥ STRUKTURÊ
            medColors: {
                accent: colors.neutral[400],  // #8cb6d3
                border: isDark ? colors.neutral[700] : colors.neutral[200],  // #e9f2f9 w light
                success: colors.status.success,  // #2a9e9f
                warning: colors.status.warning,  // #f39c12
                error: colors.status.error,      // #e74c3c
                info: colors.status.info,        // #016fb1 - DODAJEMY info
                highlight: isDark ? alpha(colors.primary.main, 0.1) : alpha(colors.primary.main, 0.05),
                interactive: isDark ? colors.neutral[700] : colors.neutral[200],
            },
        },
        typography: {
            fontFamily: [
                'Inter',
                'Roboto',
                '-apple-system',
                'BlinkMacSystemFont',
                '"Segoe UI"',
                '"Helvetica Neue"',
                'Arial',
                'sans-serif',
            ].join(','),
            // Typografia z kolorami dla obu trybów - ZACHOWUJEMY TWOJ¥ STRUKTURÊ
            h1: {
                color: isDark ? colors.neutral[100] : colors.neutral[700], // #083a4a w light
                fontWeight: 700,
                fontSize: '2.5rem',
                lineHeight: 1.2,
            },
            h2: {
                color: isDark ? colors.neutral[100] : colors.neutral[700], // #083a4a w light
                fontWeight: 600,
                fontSize: '2rem',
                lineHeight: 1.3,
            },
            h3: {
                color: isDark ? colors.primary.light : colors.primary.main, // #016fb1 w light
                fontWeight: 600,
                fontSize: '1.75rem',
                lineHeight: 1.4,
            },
            h4: {
                color: isDark ? colors.primary.light : colors.primary.main, // #016fb1 w light
                fontWeight: 500,
                fontSize: '1.5rem',
            },
            h5: {
                color: isDark ? colors.secondary.light : colors.secondary.main, // #2a9e9f w light
                fontWeight: 500,
                fontSize: '1.25rem',
            },
            h6: {
                color: isDark ? colors.neutral[100] : colors.neutral[700], // #083a4a w light
                fontWeight: 500,
                fontSize: '1rem',
            },
            body1: {
                color: isDark ? colors.neutral[100] : colors.neutral[700], // #083a4a w light
                fontSize: '1rem',
                lineHeight: 1.6,
            },
            body2: {
                color: isDark ? colors.neutral[400] : colors.neutral[600], // #2a6689 w light
                fontSize: '0.875rem',
                lineHeight: 1.5,
            },
            caption: {
                color: isDark ? colors.neutral[500] : colors.neutral[600],
                fontSize: '0.75rem',
                lineHeight: 1.66,
            },
        },
        shape: {
            borderRadius: 12, // Nowoczesne zaokr¹glenia
        },
        spacing: 8,
        breakpoints: {
            values: {
                xs: 0,
                sm: 600,
                md: 900,
                lg: 1200,
                xl: 1536,
            },
        },
        components: {
            // BUTTON - ZACHOWUJEMY TWOJE STYLE
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        fontWeight: 500,
                        borderRadius: 8,
                        padding: '8px 16px',
                        transition: 'all 0.2s ease-in-out',
                    },
                    containedPrimary: {
                        background: 'linear-gradient(135deg, #016fb1 0%, #2a9e9f 100%)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #00538a 0%, #1d7071 100%)',
                            boxShadow: isDark
                                ? '0 6px 20px rgba(1, 111, 177, 0.3)'
                                : '0 6px 20px rgba(1, 111, 177, 0.25)',
                        },
                    },
                    outlinedPrimary: {
                        borderColor: '#016fb1',
                        color: '#016fb1',
                        '&:hover': {
                            backgroundColor: isDark
                                ? alpha('#016fb1', 0.08)
                                : 'rgba(1, 111, 177, 0.08)',
                            borderColor: '#00538a',
                        },
                    },
                    containedSecondary: {
                        backgroundColor: isDark ? colors.neutral[700] : colors.neutral[200],
                        color: isDark ? colors.neutral[100] : colors.neutral[700],
                        '&:hover': {
                            backgroundColor: isDark ? colors.neutral[600] : colors.neutral[300],
                        },
                    },
                },
            },
            // CARD - ZACHOWUJEMY TWOJE STYLE
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderRadius: 16,
                        border: `1px solid ${isDark ? colors.neutral[700] : '#e9f2f9'}`,
                        boxShadow: isDark
                            ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                            : '0 4px 20px rgba(8, 58, 74, 0.06)',
                        overflow: 'hidden',
                        backgroundImage: 'none',
                        '&:hover': {
                            boxShadow: isDark
                                ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                                : '0 8px 32px rgba(1, 111, 177, 0.12)',
                        },
                    },
                },
            },
            // APP BAR - DODAJEMY WIÊCEJ SZCZEGÓ£ÓW
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundColor: isDark ? colors.neutral[900] : '#ffffff',
                        color: isDark ? colors.neutral[100] : colors.neutral[700],
                        boxShadow: isDark
                            ? '0 2px 12px rgba(0, 0, 0, 0.3)'
                            : '0 2px 12px rgba(8, 58, 74, 0.08)',
                        borderBottom: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
                        backdropFilter: 'blur(10px)',
                        backgroundImage: isDark
                            ? 'linear-gradient(180deg, rgba(0,1,1,0.95) 0%, rgba(0,1,1,0.9) 100%)'
                            : 'none',
                    },
                },
            },
            // PAPER - ZACHOWUJEMY TWÓJ STYL
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none', // Usuwa domyœlny gradient
                    },
                    elevation1: {
                        boxShadow: isDark
                            ? '0 2px 8px rgba(0, 0, 0, 0.2)'
                            : '0 2px 8px rgba(0, 0, 0, 0.05)',
                    },
                },
            },
            // DIVIDER - ZACHOWUJEMY TWÓJ STYL
            MuiDivider: {
                styleOverrides: {
                    root: {
                        borderColor: isDark ? alpha(colors.neutral[100], 0.12) : '#e9f2f9',
                        backgroundColor: isDark ? alpha(colors.neutral[100], 0.12) : '#e9f2f9',
                    },
                },
            },
            // TEXT FIELD - ZACHOWUJEMY TWÓJ STYL
            MuiTextField: {
                styleOverrides: {
                    root: {
                        '& .MuiOutlinedInput-root': {
                            borderRadius: 8,
                            backgroundColor: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                            '& fieldset': {
                                borderColor: isDark ? alpha('#ffffff', 0.23) : '#d9e7f2',
                            },
                            '&:hover fieldset': {
                                borderColor: isDark ? colors.primary.light : '#8cb6d3',
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: '#016fb1',
                            },
                        },
                        '& .MuiInputLabel-root': {
                            color: isDark ? colors.neutral[400] : colors.neutral[600],
                        },
                    },
                },
            },
            // CHIP - DODAJEMY STYLE
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontWeight: 500,
                    },
                    filledPrimary: {
                        backgroundColor: isDark
                            ? alpha(colors.primary.main, 0.2)
                            : alpha(colors.primary.main, 0.1),
                        color: isDark ? colors.primary.light : colors.primary.dark,
                    },
                    filledSecondary: {
                        backgroundColor: isDark
                            ? alpha(colors.secondary.main, 0.2)
                            : alpha(colors.secondary.main, 0.1),
                        color: isDark ? colors.secondary.light : colors.secondary.dark,
                    },
                    outlined: {
                        borderColor: isDark ? colors.neutral[600] : colors.neutral[300],
                        color: isDark ? colors.neutral[300] : colors.neutral[600],
                    },
                },
            },
            // ALERT - DODAJEMY STYLE DLA OBU TRYBÓW
            MuiAlert: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        border: '1px solid',
                        fontWeight: 500,
                    },
                    standardSuccess: {
                        backgroundColor: isDark
                            ? alpha(colors.status.success, 0.15)
                            : alpha(colors.status.success, 0.1),
                        borderColor: isDark
                            ? alpha(colors.status.success, 0.3)
                            : alpha(colors.status.success, 0.2),
                        color: isDark ? colors.secondary.light : colors.secondary.dark,
                    },
                    standardError: {
                        backgroundColor: isDark
                            ? alpha(colors.status.error, 0.15)
                            : alpha(colors.status.error, 0.1),
                        borderColor: isDark
                            ? alpha(colors.status.error, 0.3)
                            : alpha(colors.status.error, 0.2),
                        color: isDark ? '#ff8a80' : colors.status.error,
                    },
                    standardWarning: {
                        backgroundColor: isDark
                            ? alpha(colors.status.warning, 0.15)
                            : alpha(colors.status.warning, 0.1),
                        borderColor: isDark
                            ? alpha(colors.status.warning, 0.3)
                            : alpha(colors.status.warning, 0.2),
                        color: isDark ? '#ffcc80' : colors.status.warning,
                    },
                    standardInfo: {
                        backgroundColor: isDark
                            ? alpha(colors.status.info, 0.15)
                            : alpha(colors.status.info, 0.1),
                        borderColor: isDark
                            ? alpha(colors.status.info, 0.3)
                            : alpha(colors.status.info, 0.2),
                        color: isDark ? colors.primary.light : colors.primary.dark,
                    },
                },
            },
            // MENU - DODAJEMY STYLE
            MuiMenu: {
                styleOverrides: {
                    paper: {
                        backgroundColor: isDark ? colors.neutral[800] : '#ffffff',
                        border: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
                        boxShadow: isDark
                            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                            : '0 8px 32px rgba(8, 58, 74, 0.12)',
                        borderRadius: 12,
                        marginTop: '8px',
                    },
                },
            },
            // DRAWER - DODAJEMY STYLE
            MuiDrawer: {
                styleOverrides: {
                    paper: {
                        backgroundColor: isDark ? colors.neutral[900] : '#ffffff',
                        borderRight: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
                    },
                },
            },
            // TABLE - DODAJEMY STYLE
            MuiTable: {
                styleOverrides: {
                    root: {
                        backgroundColor: isDark ? colors.neutral[800] : '#ffffff',
                    },
                },
            },
            MuiTableRow: {
                styleOverrides: {
                    root: {
                        '&:hover': {
                            backgroundColor: isDark
                                ? alpha(colors.neutral[700], 0.3)
                                : alpha(colors.neutral[100], 0.5),
                        },
                    },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    root: {
                        borderBottom: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
                    },
                    head: {
                        fontWeight: 600,
                        color: isDark ? colors.neutral[100] : colors.neutral[700],
                    },
                },
            },
            // SWITCH - DODAJEMY STYLE DLA PRZE£¥CZNIKÓW
            MuiSwitch: {
                styleOverrides: {
                    switchBase: {
                        color: isDark ? colors.neutral[400] : colors.neutral[300],
                    },
                    track: {
                        backgroundColor: isDark ? colors.neutral[600] : colors.neutral[400],
                    },
                },
            },
            // TOOLTIP - DODAJEMY STYLE
            MuiTooltip: {
                styleOverrides: {
                    tooltip: {
                        backgroundColor: isDark ? colors.neutral[700] : colors.neutral[800],
                        color: isDark ? colors.neutral[100] : colors.neutral[100],
                        fontSize: '0.75rem',
                        borderRadius: 6,
                        padding: '6px 12px',
                    },
                    arrow: {
                        color: isDark ? colors.neutral[700] : colors.neutral[800],
                    },
                },
            },
        },
    });
};

// Rozszerz typy MUI o nasze custom kolory - ZACHOWUJEMY TWOJ¥ STRUKTURÊ
declare module '@mui/material/styles' {
    interface Palette {
        medColors: {
            accent: string;
            border: string;
            success: string;
            warning: string;
            error: string;
            info: string;
            highlight: string;
            interactive: string;
        };
    }
    interface PaletteOptions {
        medColors: {
            accent: string;
            border: string;
            success: string;
            warning: string;
            error: string;
            info: string;
            highlight: string;
            interactive: string;
        };
    }
}

declare module '@mui/material/Button' {
    interface ButtonPropsColorOverrides {
        medColors: true;
    }
}

declare module '@mui/material/Chip' {
    interface ChipPropsColorOverrides {
        medColors: true;
    }
}

declare module '@mui/material/Alert' {
    interface AlertPropsColorOverrides {
        medColors: true;
    }
}