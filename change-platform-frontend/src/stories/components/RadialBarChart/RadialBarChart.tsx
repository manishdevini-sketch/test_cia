'use client';

// lodash
import merge from 'lodash/merge';

// @mui
import { Card, CardHeader, CardProps, SxProps, styled } from '@mui/material';

// utils
import { fNumber } from 'src/utils/formatNumber';

// components
import ReactApexChart, { BaseOptionChart } from 'src/components/chart';

// ----------------------------------------------------------------------

const CHART_HEIGHT = 392;

const LEGEND_HEIGHT = 60;

const ChartWrapperStyle = styled('div')(({ theme }) => ({
  height: CHART_HEIGHT,
  marginTop: theme.spacing(2),
  '& .apexcharts-canvas svg': { height: CHART_HEIGHT },
  '& .apexcharts-canvas svg,.apexcharts-canvas foreignObject': {
    overflow: 'visible',
  },
  '& .apexcharts-legend': {
    height: LEGEND_HEIGHT,
    alignContent: 'center',
    position: 'relative !important' as 'relative',
    borderTop: `solid 1px ${theme.newPalette.grey[6024]}`,
    top: `calc(${CHART_HEIGHT - LEGEND_HEIGHT}px) !important`,
  },
}));

// ----------------------------------------------------------------------

interface Props extends CardProps {
  title?: string;
  subheader?: string;
  chartData: {
    label: string;
    value: number;
  }[];
  chartColors: string[];
  sx?: SxProps;
  centerValue: number;
}

interface Iopts {
  seriesIndex: number;
  w: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config: { [key: string]: any };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    globals: { [key: string]: any };
  };
}

export default function RadialBarChart({
  title,
  subheader,
  chartColors,
  chartData,
  sx,
  centerValue,
}: Props) {
  const chartLabels = chartData.map((i) => i.label);

  const chartSeries = chartData.map((i) => i.value);

  const total = centerValue;

  const chartOptions = merge(BaseOptionChart(), {
    colors: chartColors,
    labels: chartLabels,
    pie: {
      donut: {
        labels: {
          show: false,
          total: { show: true },
        },
      },
    },
    legend: {
      floating: true,
      horizontalAlign: 'center',
      formatter(seriesName: string, opts: Iopts) {
        return `${seriesName}: (${opts.w.globals.series[opts.seriesIndex]}%)`;
      },
    },
    fill: {
      colors: chartColors,
    },
    plotOptions: {
      radialBar: {
        hollow: { size: '68%' },
        dataLabels: {
          value: { offsetY: 16 },
          total: {
            formatter: () => fNumber(total),
          },
        },
      },
    },
  });

  return (
    <Card sx={{ flexGrow: 1, ...sx }}>
      <CardHeader title={title} subheader={subheader} />
      <ChartWrapperStyle dir="ltr">
        <ReactApexChart
          type="radialBar"
          series={chartSeries}
          options={chartOptions}
          width={'100%'}
          height={280}
        />
      </ChartWrapperStyle>
    </Card>
  );
}
