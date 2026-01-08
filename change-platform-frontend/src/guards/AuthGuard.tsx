'use client';

// react
import { useState, ReactNode, useEffect } from 'react';

// next
import { useRouter, useSearchParams } from 'next/navigation';

// hooks
import useAuth from 'src/hooks/useAuth';

// components
import LoadingScreen from 'src/stories/components/LoadingScreen/LoadingScreen';
// routes
import { PATH_AUTH, PATH_PAGE } from 'src/routes/paths';
import { appInsights } from 'src/services/AppInsightsServices';
import {
  setAppInsightSession,
  setAppInsightSessionDefault,
} from 'src/redux/slices/sessionAppInsight';
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
};

export default function AuthGuard({ children }: Props) {
  // state managed by MsalContext
  const dispatch = useDispatch();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);

  const { isInitialized, isAuthenticated, clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;
  const searchParams = useSearchParams();

  const router = useRouter();
  const [checkedAuth, setCheckedAuth] = useState(false);
  const returnTo = searchParams?.get('returnTo') ?? '';
  const setAppInsightsSession = () => {
    const { sessionId, userInfoId } = appInsightSessionData.appInsightSession;
    let randomUUID = '';
    if (!sessionId || !userInfoId) {
      randomUUID = crypto.randomUUID();
      dispatch(setAppInsightSession({ sessionId: randomUUID, userInfoId: userInfoUId }));
    }
    appInsights.context.session.id = sessionId || randomUUID;
    appInsights.context.user.id = userInfoUId || '';
  };

  const logoutAppInsightsSession = () => {
    dispatch(setAppInsightSessionDefault({}));
    appInsights.context.session.id = '';
    appInsights.context.user.id = '';
  };

  useEffect(() => {
    setAppInsightsSession();
  }, []);
  useEffect(() => {
    // auth context is not initialized, show loading screen
    const delay = 2000; // adding 2 seconds delay so that the user can see the loading screen

    const timeoutId = setTimeout(() => {
      if (!isInitialized) {
        logoutAppInsightsSession();
        setCheckedAuth(false);
        return;
      }
      // auth context is initialized, and no authentication, redirect to login
      if (!isAuthenticated) {
        logoutAppInsightsSession();
        const params = new URLSearchParams({
          returnTo: window.location.pathname,
        }).toString();

        const loginPath = PATH_AUTH.login;
        const href = `${loginPath}?${params}`;

        router.replace(href);
        return;
      }
      setAppInsightsSession();
      if (checkedAuth && isAuthenticated && returnTo !== '') {
        // authenticated, and returnTo is set
        router.replace(returnTo);
      }
      // initialized and authenticated, display content
      setCheckedAuth(true);
      // if auth state changes after startup, return to login page
      if (checkedAuth && !isAuthenticated) {
        router.replace(PATH_AUTH.login);
      }

      if (isAuthenticated === true && clientInfo === null) {
        router.replace(PATH_PAGE.page500);
        // eslint-disable-next-line no-console
        console.error('User is authenticated, but Client ID is unavailable');
      }
    }, delay);
    return () => clearTimeout(timeoutId);
  }, [isInitialized, isAuthenticated, checkedAuth]);

  if (!checkedAuth) {
    return <LoadingScreen />;
  }

  // Needed this line for typing issue when using it on layouts
  return <div>{children}</div>;
}
