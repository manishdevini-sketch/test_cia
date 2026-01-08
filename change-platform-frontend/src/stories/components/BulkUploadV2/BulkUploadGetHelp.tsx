'use client';

// @mui
import { Stack, styled, SxProps, useTheme, Typography, ClickAwayListener } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button/OutlinedButton';
import { Tooltip } from 'src/stories/components/Tooltip';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';
import Link from 'next/link';

// static
import { bulkUploadContactSupport, bulkUploadFAQs, bulkUploadGetHelp } from 'src/_cmp_static';
import { useState } from 'react';

export interface IBulkUploadGetHelpProps {
  sx?: SxProps;
  isClickable?: boolean;
  showContactSupport?: boolean;
  showFAQs?: boolean;
}

export const StyledButton = styled(OutlinedButton)(({ theme }) => ({
  border: 'none',
  padding: theme.spacing(0.875, 0, 0.875, 1),
  backgroundColor: 'transparent',
  color: theme.newPalette.texts[20],
  fontWeight: 500,
  ...theme.newTypography.label.regular.m,
  '&:hover': {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    color: theme.newPalette.blue[50],
    textDecoration: 'underline',
  },
  [theme.breakpoints.down('lg')]: {
    padding: theme.spacing(0.65625, 0, 0.65625, 0.75),
  },
}));

export const StyledTooltipLink = styled(Link)(({ theme }) => ({
  border: 'transparent',
  backgroundColor: 'transparent',
  fontSize: theme.spacing(2),
  lineHeight: theme.spacing(2.48),
  color: theme.newPalette.texts[20],
  textDecoration: 'none',
  paddingTop: theme.spacing(1.25),
  paddingBottom: theme.spacing(1.25),
  fontWeight: 500,
  '&:hover': {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    color: theme.newPalette.blue[50],
    textDecoration: 'underline',
  },
}));

export const BulkUploadGetHelp = ({
  sx,
  isClickable = false,
  showContactSupport = true,
  showFAQs = true,
}: IBulkUploadGetHelpProps) => {
  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();
  const [getHelpTooltip, setGetHelpTooltip] = useState(false);

  return (
    <ClickAwayListener onClickAway={() => setGetHelpTooltip?.(false)}>
      <Tooltip
        filteredPlacement="top-start"
        arrow
        sx={{
          paddingY: theme.spacing(1),
          height: 90,
        }}
        title={
          <Stack>
            <StyledTooltipLink href="/faqs" target="_blank">
              {bulkUploadFAQs}
            </StyledTooltipLink>
            <StyledTooltipLink href="" onClick={handleEmailClick}>
              {bulkUploadContactSupport}{' '}
            </StyledTooltipLink>
          </Stack>
        }
        open={getHelpTooltip}
        onClick={() => setGetHelpTooltip(!getHelpTooltip)}
      >
        <StyledButton
          endIcon="mdi:help-circle-outline"
          size={'small'}
          sx={{
            '.MuiButton-startIcon': {
              margin: 0,
            },
            '.MuiButton-endIcon': {
              marginRight: 0,
              [theme.breakpoints.down('lg')]: {
                marginLeft: theme.spacing(0.75),
              },
            },
            '.MuiButton-endIcon>*:nth-of-type(1)': {
              fontSize: theme.spacing(2),
            },
            height: 34,
            [theme.breakpoints.down('lg')]: {
              height: 25.5,
            },
            ...sx,
          }}
          iconSx={{
            [theme.breakpoints.up('lg')]: {
              width: 16,
              height: 16,
            },
            [theme.breakpoints.down('lg')]: {
              width: 12,
              height: 12,
            },
          }}
        >
          <Typography
            sx={{
              fontSize: theme.spacing(1.75),
              fontWeight: 500,
              fontStyle: 'normal',
              fontFamily: theme.newTypography.fontFamilySecondary,
              textAlign: 'center',
              lineHeight: theme.spacing(2.45),
              height: theme.spacing(2.5),
              minWidth: theme.spacing(7.375),
              [theme.breakpoints.down('lg')]: {
                lineHeight: theme.spacing(1.8375),
                height: theme.spacing(1.875),
                minWidth: theme.spacing(5.5),
                fontSize: theme.spacing(1.3125),
              },
            }}
          >
            {bulkUploadGetHelp}
          </Typography>
        </StyledButton>
      </Tooltip>
    </ClickAwayListener>
  );
};
