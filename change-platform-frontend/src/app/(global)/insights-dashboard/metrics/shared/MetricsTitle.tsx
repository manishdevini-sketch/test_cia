'use client';

// mui
import { Stack, Typography, useTheme } from '@mui/material';

// component
import { MetricsTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTooltip';

export function MetricsTitle({ cardTitle, ariaLabel, tooltipContent }) {
  const theme = useTheme();

  return (
    <Stack direction={'row'} sx={{ paddingBottom: '4px' }}>
      <Typography
        sx={{
          ...theme.newTypography.title.h4,
          color: theme.newPalette.grey[20],
          width: 'calc(100% - 20px)',
          marginRight: theme.spacing(0.5),
        }}
      >
        {cardTitle}
      </Typography>
      <MetricsTooltip
        ariaLabel={ariaLabel}
        content={
          <Stack direction={'column'} style={{ padding: theme.spacing(2) }}>
            <Typography
              style={{
                color: theme.newPalette.grey[20],
                paddingBottom: theme.spacing(1),
                ...theme.newTypography.label.medium.m,
              }}
            >
              {cardTitle}
            </Typography>
            <Typography
              sx={{ color: theme.palette.cmp.text35Medium, ...theme.newTypography.label.regular.s }}
            >
              {tooltipContent}
            </Typography>
          </Stack>
        }
      />
    </Stack>
  );
}
