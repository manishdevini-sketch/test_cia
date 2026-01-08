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
import 'src/pages/styles.css';

import cookie from 'cookie';
import { ReactElement, ReactNode } from 'react';
// next
import { NextPage } from 'next';
import Head from 'next/head';
import App, { AppProps, AppContext } from 'next/app';
import dynamic from 'next/dynamic';
//
import { Provider as ReduxProvider } from 'react-redux';
// @mui
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers';
// redux
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from 'src/redux/store';
// utils
import { getSettings } from 'src/utils/getSettings';
// contexts
import { SettingsProvider } from 'src/contexts/SettingsContext';
import { CollapseDrawerProvider } from 'src/contexts/CollapseDrawerContext';
// theme
import ThemeProvider from 'src/theme';
// components
import ThemeSettings from 'src/components/settings';
import { SettingsValueProps } from 'src/components/settings/type';
import { ChartStyle } from 'src/components/chart';
import ProgressBar from 'src/components/ProgressBar';
import NotistackProvider from 'src/components/NotistackProvider';
import MotionLazyContainer from 'src/components/animate/MotionLazyContainer';

// styles
import 'src/styles/fabric-icons-inline.css';
import 'src/styles/MinimizableWebChat.css';
import 'src/styles/WebChat.css';

// Check our docs
// https://docs-minimals.vercel.app/authentication/ts-version

import { AuthProvider } from 'src/contexts/MsalContext';

// chatbot
const MinimizableWebChat = dynamic(() => import('../components/chatbot/MinimizableWebChat'), {
  ssr: false,
});

// ----------------------------------------------------------------------

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

interface MyAppProps extends AppProps {
  settings: SettingsValueProps;
  Component: NextPageWithLayout;
}

export default function MyApp(props: MyAppProps) {
  const { Component, pageProps, settings } = props;

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <meta httpEquiv="cache-control" content="no-cache" />
      </Head>

      <AuthProvider>
        <ReduxProvider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <CollapseDrawerProvider>
                <SettingsProvider defaultSettings={settings}>
                  <MotionLazyContainer>
                    <ThemeProvider>
                      <ThemeSettings>
                        <NotistackProvider>
                          <ChartStyle />
                          <ProgressBar />
                          {getLayout(<Component {...pageProps} />)}
                        </NotistackProvider>
                      </ThemeSettings>
                    </ThemeProvider>
                  </MotionLazyContainer>
                </SettingsProvider>
              </CollapseDrawerProvider>
            </LocalizationProvider>
          </PersistGate>
        </ReduxProvider>
      </AuthProvider>
      <MinimizableWebChat />
    </>
  );
}

// ----------------------------------------------------------------------

MyApp.getInitialProps = async (context: AppContext) => {
  const appProps = await App.getInitialProps(context);

  const cookies = cookie.parse(
    context.ctx.req ? context.ctx.req.headers.cookie || '' : document.cookie
  );

  const settings = getSettings(cookies);

  return {
    ...appProps,
    settings,
  };
};
