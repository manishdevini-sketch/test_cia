'use client';

// react
import { ReactNode, useEffect, useState } from 'react';

// next
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

// hooks
import useAuth from 'src/hooks/useAuth';

// paths
import { PATH_AUTH } from 'src/routes/paths';

// components
import LoadingScreen from 'src/stories/components/LoadingScreen/LoadingScreen';
import { setAppInsightSessionDefault } from 'src/redux/slices/sessionAppInsight';
import { useDispatch } from 'react-redux';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
};

// GuestGuard is only invoked on paths "/" and "/cmp-login"
// other paths are considered authenticated and are handled by AuthGuard
export default function GuestGuard({ children }: Props) {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const { isInitialized, isAuthenticated, landingPage } = useAuth();

  const [checkedAuth, setCheckedAuth] = useState(false);
  // set default returnTo path - if returnTo is not present, use default user landing page
  // where the user should be directed to post-auth
  // either back to the URL they accessed from, or to the landingPage if they accessed the login page directly
  const defaultReturnTo = searchParams?.get('returnTo') || landingPage;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [returnToPath, setReturnToPath] = useState(defaultReturnTo);
  const pathname = usePathname();

  useEffect(() => {
    const delay = 2000; // adding 2 seconds delay so that the user can see the loading screen

    const timeoutId = setTimeout(() => {
      // avoid rendering content until roles are determined
      if (!isInitialized) {
        setCheckedAuth(false);
        return;
      }
      // redirect as soon as authentication status updates
      // AND the user's roles have been determined
      if (isAuthenticated) {
        router.replace(defaultReturnTo);
      }

      if (isInitialized && !isAuthenticated && pathname !== PATH_AUTH.login) {
        router.replace(PATH_AUTH.login);
      }

      setCheckedAuth(true);
    }, delay);
    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, isInitialized, landingPage, returnToPath, defaultReturnTo, router]);

  if (!checkedAuth) {
    dispatch(setAppInsightSessionDefault({ sessionId: '', userInfoId: '' }));
    return <LoadingScreen />;
  }

  // Needed this line for typing issue when using it on layouts
  return <div>{children}</div>;
}
