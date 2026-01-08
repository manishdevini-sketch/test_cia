/* eslint-disable jsx-a11y/anchor-is-valid */

'use client';

// Error components must be Client Components

// react
import { useEffect } from 'react';

// layout
import PageLayout from 'src/layouts/PageLayout';

// components
import GlobalLayout from 'src/layouts/global';
import ErrorComp from 'src/stories/components/Error/Error';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// @mui
import { Typography, useTheme } from '@mui/material';

export default function Error({
  error,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();

  return (
    <GlobalLayout>
      <PageLayout title="Error">
        <ErrorComp
          title="Something went wrong. Please go back and try again."
          description={
            <Typography sx={{ ...theme.typography.h6 }}>
              If the error persists, it may be because the content you are accessing no longer
              exists or you require access permissions. <br />
              Please{' '}
              <a
                href="#"
                onClick={handleEmailClick}
                style={{ textDecoration: 'underline', color: 'inherit' }}
              >
                contact support
              </a>{' '}
              or your Accenture point of contact for further information.
            </Typography>
          }
          buttonText="Try again"
        />
      </PageLayout>
    </GlobalLayout>
  );
}
