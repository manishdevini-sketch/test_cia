'use client';

// React
import React from 'react';

// @mui
import { Typography, useTheme, Stack, Grid, SxProps, Tooltip } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { FilledButton } from 'src/stories/components/Button';

export type TableDataAddBaseProps = {
  noDataText: string;
  errorText?: string;
  buttonText: string;
  isError?: boolean;
  onButtonClick?: () => void;
  showButton?: boolean;
  showNoDataSection?: boolean;
  buttonGridSx?: SxProps;
  noticeText?: string;
  isDisabled?: boolean;
};

const TableDataAddBase = ({
  noDataText,
  errorText,
  buttonText,
  isError = false,
  onButtonClick,
  showButton,
  showNoDataSection = true,
  buttonGridSx,
  noticeText,
  isDisabled,
}: TableDataAddBaseProps) => {
  const theme = useTheme();

  return (
    <>
      {showNoDataSection && (
        <Typography
          sx={{
            ...theme.newTypography.body.regular.m,
            color: theme.newPalette.texts[20],
            marginBottom: isError ? 0 : 3,
          }}
        >
          {noDataText}
        </Typography>
      )}

      {isError && (
        <Stack direction={'row'} sx={{ marginY: 1.5 }} className="Mui-error">
          <Iconify
            icon={'mdi:error-outline'}
            width="20"
            height="20"
            sx={{ color: theme.newPalette.error[40] }}
          />
          <Typography
            sx={{
              ...theme.newTypography.label.medium.s,
              color: theme.newPalette.error[40],
              margin: theme.spacing(0, 1),
            }}
          >
            {errorText}
          </Typography>
        </Stack>
      )}

      {showButton && (
        <Grid
          container
          item
          xs={12}
          sx={{
            justifyContent: 'space-between',
            display: 'flex',
            alignItems: 'center',
            ...buttonGridSx,
          }}
        >
          <Grid item>
            <FilledButton
              icon={'ep:plus'}
              onClick={onButtonClick}
              iconSx={{ width: '16px', height: '16px' }}
              sx={{
                ...theme.typography.filledButtonText,
                textTransform: 'none',
              }}
              size={'small'}
              disabled={isDisabled}
            >
              {buttonText}
            </FilledButton>
          </Grid>

          {noticeText && (
            <Grid item>
              <Typography
                sx={{
                  ...theme.newTypography.label.regular.s,
                  color: theme.newPalette.common.black,
                  textAlign: 'right',
                }}
              >
                {noticeText}
              </Typography>
            </Grid>
          )}
        </Grid>
      )}
    </>
  );
};

export default TableDataAddBase;
