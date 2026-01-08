'use client';

// mui
import HelpOutline from '@mui/icons-material/HelpOutline';
import { IconButton, useTheme } from '@mui/material';

// component
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

export const MetricsTooltip = ({ content, ariaLabel = '' }) => {
  const theme = useTheme();
  return (
    <CIDTooltip content={content} placement={'top'}>
      <IconButton
        aria-label={ariaLabel}
        sx={{
          width: 18,
          height: 18,
          alignItems: 'start',
          '&:hover': {
            backgroundColor: 'transparent',
          },
          padding: 0,
          margin: theme.spacing(0),
          '&:focus-visible': {
            outline: `2px solid ${theme.newPalette.action.focus}`,
            outlineOffset: theme.spacing(0.8),
          },
        }}
      >
        <HelpOutline
          sx={{
            color: theme.newPalette.texts[44],
            width: 18,
            height: 18,
          }}
        />
      </IconButton>
    </CIDTooltip>
  );
};
