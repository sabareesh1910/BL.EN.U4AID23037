'use client';
import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createClientLogger } from '../../../logging_middleware/src/client';

const logger = createClientLogger('state');

/** Shape of the theme context */
interface ThemeContextValue {
  mode: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  toggleTheme: () => {},
});

/** Hook to consume theme mode and toggle from any component */
export const useThemeMode = () => useContext(ThemeContext);

/**
 * AppThemeProvider — wraps the application with a dynamic MUI theme.
 * Persists theme preference to localStorage.
 */
export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('campus_hub_theme') as 'light' | 'dark') ?? 'light';
    }
    return 'light';
  });

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      logger.info(`Theme toggled to ${next}`);
      if (typeof window !== 'undefined') {
        localStorage.setItem('campus_hub_theme', next);
      }
      return next;
    });
  }, []);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: '#1976d2' },
          secondary: { main: '#7c3aed' },
          background: {
            default: mode === 'light' ? '#f5f7fa' : '#0f172a',
            paper:   mode === 'light' ? '#ffffff'  : '#1e293b',
          },
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                boxShadow:
                  mode === 'light'
                    ? '0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)'
                    : '0 4px 6px -1px rgb(0 0 0 / 0.3)',
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: { textTransform: 'none', borderRadius: 8 },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: { fontWeight: 600 },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
