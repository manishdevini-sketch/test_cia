'use client';

// mui
import { Stack, Grid, Box, Typography, useTheme } from '@mui/material';
import Masonry from '@mui/lab/Masonry';

// hooks
import useAuth from 'src/hooks/useAuth';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// CID
import { CIDMetricsProjectRisk } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsProjectRisk';
import { CIDMetricsCommunications } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsCommunications';
import { CIDMetricsChangeIntensity } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsChangeIntensity';
import { CIDMetricsStakeholderGroups } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsStakeholderGroups';
import { CIDMetricsLeadershipAlignment } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsLeadershipAlignment';
import { title, description } from 'src/_cmp_static/_metrics_panel/_insights_dashboard';

// auth
import { CIDMetricsTransformationDrivers } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsTransformationDrivers';
import useProjectRisk from 'src/hooks/backend/useProjectRisk';

export function MetricsCards() {
  const theme = useTheme();
  const { clientInfo } = useAuth();
  const {
    response: riskProfiles,
    error: riskError,
    isProgram: riskIsProgram,
    programId,
  } = useProjectRisk();
  const programIds = riskIsProgram ? riskProfiles?.map((program) => program.id) : [programId];

  const isExpertViewEnabled = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const haveTGPSConsent =
    clientInfo?.consents
      ?.filter((consentInfo) => consentInfo.appName === 'TGPS')
      .map((consentInfo) => consentInfo.consent)
      .pop() || false;
  const havePerformanceDriversConsent =
    clientInfo?.consents
      ?.filter((consentInfo) => consentInfo.appName === 'ISS')
      .map((consentInfo) => consentInfo.consent)
      .pop() || false;

  return (
    <Stack direction="column" sx={{ marginBottom: theme.spacing(32) }}>
      <Grid container>
        <Grid item xs={7}>
          <Typography
            sx={{
              ...theme.typography.titleH1,
              color: theme.palette.cmp.text20Primary,
              marginBottom: theme.spacing(2),
            }}
          >
            {title}
          </Typography>
        </Grid>
        <Grid
          item
          xs={7}
          sx={{
            marginBottom: theme.spacing(10),
          }}
        >
          {!isExpertViewEnabled && (
            <Typography
              sx={{
                ...theme.typography.titleH3,
                color: theme.palette.cmp.text20Primary,
              }}
            >
              {description}
            </Typography>
          )}
        </Grid>
      </Grid>
      <Stack spacing={1} direction="row" sx={{ width: '100%', overflow: 'clip' }}>
        <Box
          sx={{
            width: '100%',
            overflowX: 'clip',
            msOverflowStyle: 'none',
            '::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          <Masonry columns={{ xl: 4, lg: 4, md: 3, sm: 2, xs: 1 }} spacing={1.25}>
            {/* Program Status */}
            <div>
              <CIDMetricsProjectRisk
                riskProfiles={riskProfiles}
                riskError={riskError}
                riskIsProgram={riskIsProgram}
              />
            </div>

            {/* Change Intensity */}
            <div>
              <CIDMetricsChangeIntensity programIds={programIds || []} />
            </div>

            {/* Groups to focus on */}
            <div>
              <CIDMetricsStakeholderGroups programIds={programIds || []} />
            </div>

            {/* Transformation Drivers */}
            {haveTGPSConsent && (
              <div>
                <CIDMetricsTransformationDrivers />
              </div>
            )}

            {/* Communications */}
            <div>
              <CIDMetricsCommunications programIds={programIds || []} />
            </div>

            {/* Leadership Alignment (Now Performance Drivers) */}
            {havePerformanceDriversConsent && (
              <div>
                <CIDMetricsLeadershipAlignment />
              </div>
            )}
          </Masonry>
        </Box>
      </Stack>
    </Stack>
  );
}
