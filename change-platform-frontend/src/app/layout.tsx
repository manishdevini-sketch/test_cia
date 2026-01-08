// i18n
import 'src/locales/i18n';

// highlight
import 'src/utils/highlight';

// scrollbar
import 'simplebar-react/dist/simplebar.min.css';

// lazy image
import 'react-lazy-load-image-component/src/effects/blur.css';
import 'react-lazy-load-image-component/src/effects/opacity.css';
import 'react-lazy-load-image-component/src/effects/black-and-white.css';

// fonts
import 'public/fonts/index.css';
import 'src/app/styles.css';

import { ReactNode } from 'react';

// next
import type { Metadata } from 'next';

// redux
import ReduxProvider from 'src/providers/ReduxProvider';

// @mui
import MuiProvider from 'src/providers/MuiProvider';

// contexts
import { SettingsProvider } from 'src/contexts/SettingsContext';
import { CollapseDrawerProvider } from 'src/contexts/CollapseDrawerContext';

// theme
import ThemeProvider from 'src/theme';

// components
import ProgressBar from 'src/components/ProgressBar';
import ThemeSettings from 'src/components/settings';
import { ChartStyle } from 'src/components/chart';
import NotistackProvider from 'src/components/NotistackProvider';
import MotionLazyContainer from 'src/components/animate/MotionLazyContainer';

// styles
import 'src/styles/fabric-icons-inline.css';
import 'src/styles/MinimizableWebChat.css';
import 'src/styles/WebChat.css';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

// static
import { loginWelcomeMessage } from 'src/_cmp_static';

// context
import { NavigationBlockerProvider } from 'src/contexts/NavigationBlockerContext';
// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: {
    default: 'Reinvention Navigator',
    template: '%s | Reinvention Navigator',
  },
  description: loginWelcomeMessage.description,
  keywords: 'reinvention navigator, transformation, change, enterprise',
  themeColor: '#000000',
  icons: [
    {
      rel: 'icon',
      url: '/favicon/favicon.ico',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      url: '/favicon/favicon-16x16.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      url: '/favicon/favicon-32x32.png',
    },
    {
      rel: 'apple-touch-icon',
      sizes: '180x180',
      url: '/favicon/apple-touch-icon.png',
    },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      style={{
        overflowY: 'scroll',
      }}
    >
      <body>
        <AuthProvider>
          <ReduxProvider>
            <MuiProvider>
              <NavigationBlockerProvider>
                <CollapseDrawerProvider>
                  <SettingsProvider>
                    <MotionLazyContainer>
                      <ThemeProvider>
                        <ThemeSettings>
                          <NotistackProvider>
                            <ChartStyle />
                            <ProgressBar />
                            {children}
                          </NotistackProvider>
                        </ThemeSettings>
                      </ThemeProvider>
                    </MotionLazyContainer>
                  </SettingsProvider>
                </CollapseDrawerProvider>
              </NavigationBlockerProvider>
            </MuiProvider>
          </ReduxProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

// ----------------------------------------------------------------------
