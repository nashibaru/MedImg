import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
    mode: ThemeMode;
    toggleTheme: () => void;
    setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Sprawdü localStorage i preferencje systemu
    const [mode, setMode] = useState<ThemeMode>(() => {
        const saved = localStorage.getItem('medimg-theme-mode');
        if (saved === 'light' || saved === 'dark') return saved;

        // Domyúlnie dark mode (Twoja preferencja)
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    // Zapisz do localStorage
    useEffect(() => {
        localStorage.setItem('medimg-theme-mode', mode);

        // Dodaj klasÍ do body dla potencjalnych globalnych stylÛw CSS
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(`${mode}-mode`);
    }, [mode]);

    const toggleTheme = () => {
        setMode(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <ThemeContext.Provider value={{ mode, toggleTheme, setMode }}>
            {children}
        </ThemeContext.Provider>
    );
};