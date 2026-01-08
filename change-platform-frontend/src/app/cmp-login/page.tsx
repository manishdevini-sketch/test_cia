'use client';

// @mui
import { Grid, useTheme } from '@mui/material';

// components
import LoginContent from 'src/app/LoginContent';
import LoginHeader from 'src/app/LoginHeader';
import Image from 'src/stories/components/Image/Image';

// guards
import GuestGuard from 'src/guards/GuestGuard';

// strings
import { background } from 'src/_cmp_static/_cmp_login';

// layout
import PageLayout from 'src/layouts/PageLayout';

// ----------------------------------------------------------------------

function CmpLoginPage() {
  const theme = useTheme();

  return (
    <GuestGuard>
      <PageLayout
        title={`${background.title} ${background.subtitle}`}
        sx={{
          py: 0,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
        }}
        footerSx={{
          padding: {
            xl: theme.spacing(0, 38.125),
            lg: theme.spacing(0, 23.125),
            md: theme.spacing(0, 14),
          },
        }}
      >
        <LoginHeader />
        <Grid
          container
          columns={2}
          columnSpacing={8}
          sx={{
            padding: {
              xl: theme.spacing(12, 48),
              lg: theme.spacing(8, 28),
              md: theme.spacing(6, 20),
              xs: theme.spacing(4, 16),
            },
          }}
        >
          <Grid item xs={1}>
            <LoginContent />
          </Grid>

          <Grid item xs={1} justifyContent={'center'} sx={{ display: 'flex' }}>
            <Image
              src={background.backgroundImage}
              alt={background.backgroundImageAlt}
              sx={{ width: '75%', height: 'fit-content' }}
            />
          </Grid>
        </Grid>
      </PageLayout>
    </GuestGuard>
  );
}

export default CmpLoginPage;
