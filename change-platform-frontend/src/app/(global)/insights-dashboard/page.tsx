'use client';

import { createRef } from 'react';

// mui
import { Box, Grid, Paper, useTheme } from '@mui/material';

// animation
import { AnimatePresence, LazyMotion, domAnimation } from 'framer-motion';

// components
import { CopilotMetricsDrawer } from '@/app/(global)/insights-dashboard/metrics/CopilotMetricsDrawer';
import { PageFooter } from 'src/stories/components/PageFooter';
import PageMotion from '@/stories/components/Motion/PageMotion';

// auth
import { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// static
import { MotionHierarchy } from 'src/_cmp_static';

function CopilotPage() {
  const theme = useTheme();

  const metricsRef = createRef<HTMLDivElement>();

  return (
    <PageMotion id={'insight-dashboard'} index={MotionHierarchy.MAIN_CONTENT}>
      <LazyMotion features={domAnimation}>
        <AnimatePresence initial={false}>
          <Box>
            <Box
              sx={{
                paddingTop: theme.spacing(10),
                minHeight: '100vh',
              }}
            >
              <Grid container spacing={1}>
                {/* Right Column */}
                <Grid item ref={metricsRef} xs={12} sx={{ maxWidth: '100%', flexBasis: '100%' }}>
                  <Paper style={{ paddingTop: theme.spacing(11) }}>
                    <CopilotMetricsDrawer />
                  </Paper>
                </Grid>
              </Grid>
            </Box>
            <PageFooter />
          </Box>
        </AnimatePresence>
      </LazyMotion>
    </PageMotion>
  );
}

export default withRoleBasedGuard(CopilotPage, OrganizationViewerAccess);
