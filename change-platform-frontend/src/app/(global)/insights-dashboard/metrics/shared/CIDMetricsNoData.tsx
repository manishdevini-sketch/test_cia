'use client';

// mui
import { Stack, Typography, Box, useTheme } from '@mui/material';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// assets
import { WarningIllustration, NoDataIllustration } from 'src/assets';

// components
import { ICardMetrics } from 'src/redux/slices/cid';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';

export interface CIDMetricsNoDataProps {
  card: ICardMetrics;
  title: string;
  noDataDescription: string;
  isError: boolean;
  tooltipAriaLabel: string;
  tooltipDescription: string;
}

export function CIDMetricsNoData({
  card,
  title,
  noDataDescription,
  isError,
  tooltipAriaLabel,
  tooltipDescription,
}: CIDMetricsNoDataProps) {
  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();
  const handleTabClick = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.click(e);
    }
  };
  const errorMessage = (
    <Typography sx={{ ...theme.typography.labelM, color: theme.palette.cmp.text35Medium }}>
      An error occurred while loading data. If the error persists, please{' '}
      <Box
        component={'a'}
        tabIndex={0}
        onClick={handleEmailClick}
        onKeyDown={(e) => handleTabClick(e)}
        sx={{
          textDecoration: 'underline',
          color: 'inherit',
          '&:hover': {
            cursor: 'pointer',
            color: theme.palette.cmp.grape60,
          },
          '&:focus-visible': {
            color: theme.palette.cmp.grape60,
            outlineOffset: theme.spacing(0.25),
            outline: `2px solid ${theme.newPalette.blue[50]}`,
            borderRadius: theme.spacing(0.1),
          },
          '&:active': {
            color: theme.palette.cmp.grape40,
          },
        }}
      >
        contact support
      </Box>
      {'.'}
    </Typography>
  );
  const noDataMessage = (
    <Typography sx={{ ...theme.typography.labelM, color: theme.palette.cmp.text35Medium }}>
      {noDataDescription}
    </Typography>
  );

  const AltStateIcon = isError ? WarningIllustration : NoDataIllustration;

  return (
    <MetricsContainer cardMetric={card}>
      <MetricsTitle
        cardTitle={title}
        ariaLabel={tooltipAriaLabel}
        tooltipContent={tooltipDescription}
      />

      <Stack direction={'row'} sx={{ marginTop: theme.spacing(2.5) }}>
        <AltStateIcon sx={{ marginRight: theme.spacing(2) }} />
        {isError ? errorMessage : noDataMessage}
      </Stack>
    </MetricsContainer>
  );
}
