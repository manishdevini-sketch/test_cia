'use client';

// react
import { ReactNode } from 'react';

// @mui
import {
  Box,
  Grid,
  GridProps,
  IconButton,
  Stack,
  SxProps,
  Typography,
  styled,
  useTheme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';

export const SectionTitleTypography = styled(Box)(({ theme }) => ({
  color: theme.newPalette.grey[30],
  ...theme.newTypography.title.h2,
}));

export const SectionSubtitleTypography = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.grey[30],
  ...theme.newTypography.body.regular.m,
}));

interface ISectionProps {
  title?: string | ReactNode;
  subtitle?: string;
  noData?: boolean;
  noDataTitle?: string;
  noDataSubtitle?: string;
  tooltip?: string | ReactNode;
  hideDescription?: boolean;
  sx?: SxProps;
  stackSx?: SxProps;
}

export const SectionTitle = ({
  title,
  subtitle,
  noData,
  noDataTitle,
  noDataSubtitle,
  tooltip,
  hideDescription,
  sx,
  stackSx,
  ...props
}: ISectionProps & Omit<GridProps, 'title'>) => {
  const theme = useTheme();
  return (
    <Grid container sx={sx} {...props}>
      <Grid item md={12} xs={9}>
        <Stack direction="column" rowGap={1} sx={stackSx}>
          <Stack direction="row" alignItems="start">
            <SectionTitleTypography sx={{ position: 'relative', display: 'inline-block' }}>
              {noData ? noDataTitle : title}
            </SectionTitleTypography>
            {tooltip &&
              (typeof tooltip === 'string' ? (
                <Tooltip title={tooltip} sx={{ position: 'relative' }}>
                  <IconButton>
                    <Iconify
                      icon={'eva:question-mark-circle-fill'}
                      sx={{
                        position: 'absolute',
                        color: theme.newPalette.grey[60],
                        width: 18,
                        height: 18,
                      }}
                    />
                  </IconButton>
                </Tooltip>
              ) : (
                tooltip
              ))}
          </Stack>
          {
            <SectionSubtitleTypography>
              {hideDescription ? '' : noData ? noDataSubtitle : subtitle}
            </SectionSubtitleTypography>
          }
        </Stack>
      </Grid>
    </Grid>
  );
};
