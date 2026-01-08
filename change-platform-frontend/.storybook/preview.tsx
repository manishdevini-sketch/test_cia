// react
import React from 'react';

// @mui
import { ThemeProvider } from '@mui/material';
import { CssBaseline } from '@mui/material';

// redux
import { Provider } from 'react-redux';
import { store } from '../src/redux/store';

// providers
import { getTheme } from '../src/theme';
import { AuthProvider } from '../src/contexts/MsalContext';

// storybook
import type { Preview } from '@storybook/react';

// styles
import 'src/app/styles.css';

const customViewports = {
  extraLarge: {
    name: 'Extra Large Screen',
    styles: {
      width: '1920px',
      height: '1080px',
    },
  },
  large: {
    name: 'Large Screen',
    styles: {
      width: '1440px',
      height: '810px',
    },
  },
  medium: {
    name: 'Medium Screen',
    styles: {
      width: '1024px',
      height: '576px',
    },
  },
};

const withThemeProvider = (Story, context) => (
  <AuthProvider>
    <Provider store={store}>
      <ThemeProvider theme={getTheme()}>
        <CssBaseline />
        <Story {...context} />
      </ThemeProvider>
    </Provider>
  </AuthProvider>
);

const preview: Preview = {
  parameters: {
    actions: { argTypes: {} },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    viewport: {
      viewports: customViewports,
      defaultViewport: 'extraLarge',
    },
    chromatic: {
      modes: {
        medium: customViewports.medium,
        large: customViewports.large,
        extraLarge: customViewports.extraLarge,
      },
    },
  },
  decorators: [withThemeProvider],
};

export default preview;
