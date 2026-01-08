// react
import React, { ReactNode } from 'react';

// mui
import { Box, IconButton, SxProps, Typography, useTheme } from '@mui/material';
import { Close, HelpOutlineOutlined } from '@mui/icons-material';

// components
import { Tooltip } from '@/stories/components/Tooltip';

export interface ITooltip {
  tooltipTitle: string;
  tooltipText: string;
}

const iconDefault = (
  <IconButton
    aria-label="help"
    sx={{
      alignItems: 'start',
      '&:hover': {
        backgroundColor: 'transparent',
      },
      padding: 0,
      margin: (theme) => theme.spacing(0, 1, 1, 1),
      '&:focus-visible': {
        outline: (theme) => `2px solid ${theme.newPalette.action.focus}`,
        outlineOffset: (theme) => theme.spacing(0.8),
      },
    }}
  >
    <HelpOutlineOutlined
      sx={{
        color: (theme) => theme.newPalette.texts[20],
      }}
    />
  </IconButton>
);

interface AddCategoryListModalTitleProps {
  icon?: string | ReactNode; // defaults to the (?)
  title: string;
  tooltip: ITooltip;
  closeModal?: () => void;
  sx?: SxProps;
}

export default function AddCategoryListModalTitle({
  icon,
  title,
  tooltip,
  closeModal,
  sx,
}: AddCategoryListModalTitleProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...sx,
      }}
    >
      <Box sx={{ display: 'flex' }}>
        <Typography
          sx={{ ...theme.newTypography.label.medium.xl, color: theme.newPalette.texts[20] }}
        >
          {title}
        </Typography>
        <Tooltip
          title={tooltip.tooltipTitle}
          description={tooltip.tooltipText}
          data-testid="tooltip-trigger"
          iconContent="material-symbols:help-outline"
          placement="right-start"
          size="medium"
        >
          {icon ? (
            <Typography sx={theme.newTypography.label.medium.xl}>{icon}</Typography>
          ) : (
            iconDefault
          )}
        </Tooltip>
      </Box>

      <Box>
        <IconButton
          onClick={closeModal}
          aria-label="close"
          sx={{
            mb: 'auto',
            padding: 0,
            color: theme.newPalette.texts[20],
            '&:hover': {
              backgroundColor: 'transparent',
            },
            '&:focus-visible': {
              outline: `2px solid ${theme.newPalette.action.focus}`,
              outlineOffset: theme.spacing(0.8),
            },
          }}
        >
          <Close />
        </IconButton>
      </Box>
    </Box>
  );
}
