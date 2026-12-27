import { createTheme } from '@mui/material/styles';

export const getTheme = () =>
  createTheme({
    palette: {
      mode: 'light',
      primary: { main: '#292820', contrastText: '#FFFFFF' },
      secondary: { main: '#777B65', contrastText: '#FFFFFF' },
      background: { default: '#F7F5F0', paper: '#FFFFFF' },
      text: { primary: '#292820', secondary: '#6B675B' },
      divider: '#DDD6C8',
    },
    shape: { borderRadius: 0 },
    typography: {
      fontFamily: "'Jost', sans-serif",
      h1: { fontFamily: "'Cormorant Garamond', Georgia, serif" },
      h2: { fontFamily: "'Cormorant Garamond', Georgia, serif" },
      h3: { fontFamily: "'Cormorant Garamond', Georgia, serif" },
    },
  });
