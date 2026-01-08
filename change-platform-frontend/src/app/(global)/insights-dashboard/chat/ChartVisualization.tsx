// react
import React from 'react';

// mui
import { Stack, Box, useMediaQuery, useTheme, styled } from '@mui/material';

// types
import { UIVisualizationProps } from 'src/@types/paretosChat';
import type { VaChatAccessDimension } from 'src/redux/slices/cid';

// components
import CIDMetricsChangeIntensityChart from '@/app/(global)/insights-dashboard/metrics/CIDMetricsChangeIntensityChart';
import { MetricsChartTitle } from '@/app/(global)/insights-dashboard/metrics/MetricsChartTitle';

export interface ChartVisualizationProps {
  visualization?: UIVisualizationProps | null;
  accessDimension?: VaChatAccessDimension;
  groupName?: string;
}

const Ball = styled(Box)(({ theme }) => ({
  width: 16,
  height: 16,
  backgroundColor: theme.newPalette.blue[50],
  borderRadius: '50%',
  [theme.breakpoints.down('xl')]: {
    width: 12,
    height: 12,
  },
  [theme.breakpoints.down('lg')]: {
    width: 10,
    height: 10,
  },
}));

export const ChartVisualization = ({
  visualization,
  accessDimension,
  groupName,
}: ChartVisualizationProps) => {
  const theme = useTheme();

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));
  const isMDown = useMediaQuery(theme.breakpoints.down('lg'));

  return visualization?.dataset ? (
    <Stack
      sx={{
        minWidth: '100%',
        width: '100%',
        marginTop: { xl: theme.spacing(4), xs: theme.spacing(3.5) },
      }}
      gap={isXLUp ? theme.spacing(4) : theme.spacing(3.5)}
    >
      <MetricsChartTitle
        title={`Change intensity ${
          accessDimension === 'ENTERPRISE'
            ? `for the ${accessDimension.toLowerCase()}`
            : groupName
              ? `for ${groupName}`
              : accessDimension
                ? `for the ${accessDimension.toLowerCase()}`
                : ''
        }`}
      />
      <CIDMetricsChangeIntensityChart
        changeIntensityData={visualization?.dataset}
        inChatVisualization
      />
      {/* To-Do: Once we receive confirmation on which data to use, uncomment this code and replace it with the correct legend name. */}
      {/* {groupName && (
        <Stack
          marginLeft={isMDown ? theme.spacing(7.5) : theme.spacing(12)}
          direction="row"
          gap={theme.spacing(1.5)}
          sx={{
            alignItems: 'center',
            ...theme.vaTypography.label.l.medium,
          }}
        >
          <Ball />
          {groupName}
        </Stack>
      )} */}
    </Stack>
  ) : (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <></>
  );
};

export default ChartVisualization;
