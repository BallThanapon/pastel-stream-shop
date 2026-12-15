import { createTheme, alpha } from '@mui/material/styles';

export function getPastelTheme(mode = 'light') {
  const isLight = mode === 'light';

  const palette = isLight
    ? {
        mode: 'light',
        primary: {
          main: '#E56B8F',
          light: '#FFB3C6',
          dark: '#C94A70',
          contrastText: '#FFFFFF',
        },
        secondary: {
          main: '#7E6BC4',
          light: '#C8B6FF',
          dark: '#5E4AE3',
          contrastText: '#FFFFFF',
        },
        success: {
          main: '#4EA885',
          light: '#B7E4C7',
          dark: '#2D6A4F',
          contrastText: '#FFFFFF',
        },
        info: {
          main: '#5A9BD5',
          light: '#BDE0FE',
          dark: '#3B78B0',
        },
        warning: {
          main: '#E9965B',
          light: '#FFD6A5',
          dark: '#C86D2D',
        },
        background: {
          default: '#FDF8FA',
          paper: '#FFFFFF',
        },
        text: {
          primary: '#2F2A3B',
          secondary: '#6D657E',
        },
        divider: 'rgba(126, 107, 196, 0.14)',
      }
    : {
        mode: 'dark',
        primary: {
          main: '#FF9EBB',
          light: '#FFC2D4',
          dark: '#E27396',
          contrastText: '#23192D',
        },
        secondary: {
          main: '#B8A9FF',
          light: '#DCD6FF',
          dark: '#8E7CE8',
          contrastText: '#1E1B2E',
        },
        success: {
          main: '#80ED99',
          light: '#B7F7C6',
          dark: '#57CC99',
          contrastText: '#14291D',
        },
        info: {
          main: '#90DBF4',
          light: '#BDE8F9',
          dark: '#56CFE1',
        },
        warning: {
          main: '#FFCBF2',
          light: '#FFE3F8',
          dark: '#F3A6DC',
        },
        background: {
          default: '#181523',
          paper: '#231F33',
        },
        text: {
          primary: '#F6F2FF',
          secondary: '#BEB6D2',
        },
        divider: 'rgba(184, 169, 255, 0.16)',
      };

  return createTheme({
    palette,
    shape: {
      borderRadius: 18,
    },
    typography: {
      fontFamily: "'Noto Sans Thai', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      h1: { fontWeight: 800, letterSpacing: '-0.02em' },
      h2: { fontWeight: 800, letterSpacing: '-0.015em' },
      h3: { fontWeight: 700, letterSpacing: '-0.01em' },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500, lineHeight: 1.65 },
      body1: { lineHeight: 1.7 },
      body2: { lineHeight: 1.65 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 0.25s ease, color 0.25s ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            padding: '9px 20px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: isLight
                ? '0 6px 18px rgba(229, 107, 143, 0.22)'
                : '0 6px 18px rgba(255, 158, 187, 0.2)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 22,
            backgroundImage: 'none',
            border: `1px solid ${
              isLight ? 'rgba(229, 107, 143, 0.14)' : 'rgba(255, 158, 187, 0.14)'
            }`,
            boxShadow: isLight
              ? '0 10px 30px rgba(126, 107, 196, 0.07)'
              : '0 10px 30px rgba(0, 0, 0, 0.28)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 12,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 24,
            backgroundImage: 'none',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            backgroundColor: isLight ? alpha('#FFFFFF', 0.85) : alpha('#181523', 0.45),
          },
        },
      },
    },
  });
}
