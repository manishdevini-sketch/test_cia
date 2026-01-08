'use client';

import { useMemo, ReactNode } from 'react';
// @mui
import { CssBaseline } from '@mui/material';
import { createTheme, ThemeOptions, ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
// hooks
import useSettings from 'src/hooks/useSettings';

// types
import newTypography from 'src/theme/newTypography';
import vaTypography from 'src/theme/vaTypography';
import newPalette from 'src/theme/newPalette';
import form from './form';
import palette from './palette';
import typography from './typography';
import breakpoints from './breakpoints';
import componentsOverride from './overrides';
import shadows, { customShadows } from './shadows';
import NextAppDirEmotionCacheProvider from './next-emotion-cache';
import accessibility from './accessibility';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
};

export const getTheme = () => {
  const { themeMode, themeDirection } = useSettings();

  const isLight = themeMode === 'light';

  const themeOptions: ThemeOptions = useMemo(
    () => ({
      form,
      accessibility,
      palette: isLight ? palette.light : palette.dark,
      newPalette: isLight ? newPalette.light : newPalette.dark,
      typography,
      newTypography,
      vaTypography,
      breakpoints,
      shape: { borderRadius: 8 },
      direction: themeDirection,
      shadows: isLight ? shadows.light : shadows.dark,
      customShadows: isLight ? customShadows.light : customShadows.dark,
    }),
    [isLight, themeDirection]
  );

  const theme = createTheme(themeOptions);

  theme.components = componentsOverride(theme);
  return theme;
};

export default function ThemeProvider({ children }: Props) {
  return (
    <NextAppDirEmotionCacheProvider options={{ key: 'css' }}>
      <MUIThemeProvider theme={getTheme()}>
        <CssBaseline />
        {children}
      </MUIThemeProvider>
    </NextAppDirEmotionCacheProvider>
  );
}
