/* eslint-disable jsx-a11y/anchor-is-valid */

'use client';

// @mui
import { Typography, useTheme } from '@mui/material';

// layout
import PageLayout from 'src/layouts/PageLayout';

// components
import GlobalLayout from 'src/layouts/global';
import Error from 'src/stories/components/Error/Error';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

export default function NotFound() {
  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();

  return (
    <GlobalLayout>
      <PageLayout title="NotFound">
        <Error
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
