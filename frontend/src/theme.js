import { createTheme } from '@mui/material/styles';

export const getMuiTheme = (mode = 'light') =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'dark' ? '#F5F2EE' : '#1E1B1C',
        contrastText: mode === 'dark' ? '#141213' : '#FFFFFF',
      },
      secondary: {
        main: mode === 'dark' ? '#D95377' : '#8A1538',
        light: '#E0C58E',
        dark: '#5A0B22',
        contrastText: '#FFFFFF',
      },
      background: {
        default: mode === 'dark' ? '#141213' : '#FAF8F5',
        paper: mode === 'dark' ? '#1D1A1B' : '#FFFFFF',
      },
      text: {
        primary: mode === 'dark' ? '#F5F2EE' : '#1E1B1C',
        secondary: mode === 'dark' ? '#A8A29E' : '#78716C',
      },
      error: {
        main: mode === 'dark' ? '#FF6568' : '#BA1A1A',
      },
      divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : '#E7E0D8',
    },
    typography: {
      fontFamily: "'Jost', sans-serif",
      h1: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 700,
      },
      h2: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
      },
      h3: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
      },
      h4: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
      },
      h5: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
      },
      h6: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
      },
      button: {
        fontFamily: "'Jost', sans-serif",
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      },
    },
    shape: {
      borderRadius: 6,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: '0.375rem',
            padding: '10px 24px',
            fontSize: '13px',
            letterSpacing: '0.08em',
            fontWeight: 600,
          },
        },
      },
    },
  });
