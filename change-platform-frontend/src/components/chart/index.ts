'use client';

// next
import dynamic from 'next/dynamic';

// react apexcharts
import type { Props } from 'react-apexcharts';

// mui
import { styled } from '@mui/material';

// components
export { default as ChartStyle } from 'src/components/chart/ChartStyle';
export { default as BaseOptionChart } from 'src/components/chart/BaseOptionChart';

// ----------------------------------------------------------------------

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const ApexChart = dynamic<Props>(() => import('react-apexcharts'), {
  ssr: false,
  loading: () => null,
});

export const Chart = styled(ApexChart)(({ theme }) => ({
  '& .apexcharts-xaxistooltip': {
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[16],
    borderRadius: theme.shape.borderRadius,
    border: 0,
    '&::before, &::after': {
      display: 'none',
    },
  },
  '& .apexcharts-tooltip': {
    '&.apexcharts-theme-light, &.apexcharts-theme-dark': {
      backdropFilter: 'blur(6px)',
      background: 'transparent',
      border: 0,
      boxShadow: 'none',
      '& .apexcharts-tooltip-title': {
        // background: alpha(theme.palette.neutral?.[900], 0.8),
        border: 0,
        color: theme.palette.common.white,
        margin: 0,
      },
      '& .apexcharts-tooltip-series-group': {
        // background: alpha(theme.palette.neutral?.[900], 0.7),
        border: 0,
        color: theme.palette.common.white,
      },
    },
  },
}));

export default ReactApexChart;
