'use client';

// lodash
import merge from 'lodash/merge';

// react
import { useState, useEffect } from 'react';

// mui
import {
  Box,
  Card,
  CardHeader,
  CardProps,
  IconButton,
  Stack,
  Theme,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';

// components
import ReactApexChart, { BaseOptionChart } from 'src/components/chart';
import MixedBoldText from 'src/stories/components/MixedBoldText/MixedBoldText';
import { SegmentedButton } from '@/stories/components/Button/SegmentedButton';

// icons
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

// static data
import { noDataMatchMessage } from 'src/_cmp_static';

// customCSS
import 'src/styles/grid-labels.css';

// chart
import ApexCharts from 'apexcharts';
import { roundToZeroDecimal } from 'src/utils/utils';

const getDefaultChartProps = ({ theme }: { theme: Theme }) => ({
  axisFontSize: theme.newTypography.graph.label.axis.s.fontSize,
  maxX: 10,
  showX: true,
  showY: true,
  showDataLabels: true,
  showGridX: false,
  showGridY: true,
  enableVerticalScroll: false,
  chartScrollThumbColor: theme.newPalette.surface[82],
  chartHeight: 10,
  legendHAlign: 'right',
  legendLocation: 'top',
  xLabelSuffix: '',
});

interface IProps extends CardProps {
  title?: string;
  subheader?: string;
  chartData: {
    labels: string[];
    series: {
      name: string;
      data: number[];
    }[];
  };
  chartProps?: {
    axisFontSize?: string | number;
    axisFontColor?: string;
    chartBackgroundColor?: string;
    chartScrollThumbColor?: string;
    maxX?: number;
    showX?: boolean;
    showY?: boolean;
    showDataLabels?: boolean;
    showGridX?: boolean;
    showGridY?: boolean;
    enableVerticalScroll?: boolean;
    chartHeight?: number | string;
    legendHAlign?: string;
    legendLocation?: string;
    xLabelSuffix?: string;
    legendOffSetX?: number;
  };
  showNoData: boolean;
  activefilterIndex?: number;
  filters?: string[];
  onFilterChange?: (index: number) => void;
}

export const CIStakeholderPerceptionGraph = ({
  title,
  subheader,
  chartData,
  chartProps,
  showNoData,
  activefilterIndex,
  filters,
  onFilterChange,
  ...other
}: IProps) => {
  const theme = useTheme();

  let updatedChartProps = chartProps;
  if (!chartProps) {
    updatedChartProps = getDefaultChartProps({ theme }) as IProps['chartProps'];
  }

  const isXL = useMediaQuery(theme.breakpoints.up('xl'));

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Check if chartData.labels is empty or null
  const shouldShowPagination = chartData.labels && chartData.labels.length > 0;

  const totalPages = Math.ceil(chartData.labels.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const paginatedLabels = chartData.labels.slice(startIndex, endIndex);

  const paginatedSeries = chartData.series.map(({ name, data }) => ({
    name,
    // prevents NaN from being loaded in the chart, which causes the chart to not render
    data: data.slice(startIndex, endIndex).map((num) => (Number.isNaN(num) ? 0 : num)),
  }));

  const chartOptions = merge(BaseOptionChart(), {
    chart: {
      stacked: true,
      stackType: '90%',
      id: 'ci-perception-chart',
    },
    states: {
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '20%',
        borderRadius: 4,
        dataLabels: {
          total: {
            enabled: updatedChartProps?.showDataLabels,
            offsetX: 0,
            style: {
              ...theme.newTypography.graph.label.bold,
            },
          },
        },
      },
    },
    dataLabels: {
      dropShadow: {
        enabled: true,
      },
    },
    fill: {
      opacity: 1,
    },
    stroke: {
      show: true,
      width: 1,
      colors: ['transparent'],
    },
    xaxis: {
      min: 0,
      max: updatedChartProps?.maxX,
      categories: chartData.labels,
      labels: {
        show: updatedChartProps?.showX,
        style: {
          cssClass: 'graph-common-color x-y-stakeholder-perception-graph-label',
          ...theme.newTypography.graph.label.axis.s,
        },
        formatter(value) {
          return value + (updatedChartProps?.xLabelSuffix || 0);
        },
      },
    },
    yaxis: {
      labels: {
        show: updatedChartProps?.showY,
        trim: false,
        minWidth: 100,
        maxWidth: 100,
        style: {
          cssClass: 'graph-common-color x-y-stakeholder-perception-graph-label',
          ...theme.newTypography.graph.label.axis.s,
        },
      },
    },
    colors: [theme.newPalette.teal[50], theme.newPalette.grape[60], theme.newPalette.grape[90]],
    legend: {
      position: updatedChartProps?.legendLocation,
      inverseOrder: false,
      horizontalAlign: updatedChartProps?.legendHAlign,
      offsetX: updatedChartProps?.legendOffSetX,
      ...theme.newTypography.graph.label.regular,
      itemMargin: {
        vertical: 28,
      },
      style: {
        fontSize: '18px',
        fontWeight: 400,
      },
      offsetY: 33,
    },
    tooltip: {
      marker: { show: false },
      y: {
        formatter: (val: number) => `${roundToZeroDecimal(val)}%`,
      },
    },
    grid: {
      yaxis: {
        lines: {
          show: updatedChartProps?.showGridY,
        },
      },
      xaxis: {
        lines: {
          show: updatedChartProps?.showGridX,
        },
      },
    },
  });
  const marginTop = title ? 8 : 0;

  const handlePrevPageClick = () => {
    setCurrentPage((prevVal) => Math.max(prevVal - 1, 1));
  };

  const handleNextPageClick = () => {
    setCurrentPage((prevVal) => Math.min(prevVal + 1, totalPages));
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [chartData]);

  useEffect(() => {
    ApexCharts.exec('ci-perception-chart', 'updateSeries', paginatedSeries);
  }, [paginatedSeries]);

  return (
    <Card {...other}>
      <Stack spacing={marginTop}>
        {showNoData ? (
          <Typography sx={{ height: '450px', padding: theme.spacing(5) }}>
            {noDataMatchMessage}
          </Typography>
        ) : (
          <>
            <CardHeader
              title={title}
              subheader={subheader}
              sx={{
                position: 'absolute',
                top: 10,
                left: 0,
              }}
            />
            <Stack dir="ltr" sx={{ position: 'relative' }}>
              {filters && filters.length > 0 && (
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  gap={1.75}
                  justifyContent={'flex-start'}
                  sx={{ paddingLeft: theme.spacing(4.75) }}
                >
                  <Typography
                    sx={{
                      ...theme.newTypography.label.regular.s,
                      color: theme.newPalette.texts[20],
                    }}
                  >
                    View by:
                  </Typography>
                  <SegmentedButton
                    titles={filters}
                    activeIndex={activefilterIndex}
                    handleClick={(index) => onFilterChange?.(index)}
                    surface
                  />
                </Stack>
              )}
              <ReactApexChart
                type="bar"
                width={isXL ? 900 : '100%'}
                series={paginatedSeries}
                options={{
                  ...chartOptions,
                  xaxis: { ...chartOptions.xaxis, categories: paginatedLabels },
                }}
                height={updatedChartProps?.chartHeight}
                updateoptions={{ newOptions: paginatedLabels }}
                updateseries={{ newSeries: paginatedSeries }}
              />
              {shouldShowPagination && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    position: 'absolute',
                    right: 10,
                    bottom: theme.spacing(0.625),
                  }}
                >
                  <Box>
                    <MixedBoldText
                      words={[`Page `, `${currentPage} of ${totalPages}  `]}
                      wordsInBold={[0]}
                      sx={{
                        ...theme.newTypography.label.regular.m,
                      }}
                    />
                  </Box>
                  <Box>
                    <IconButton
                      sx={{
                        ':focus-visible': theme.accessibility.focusVisible(),
                      }}
                      disabled={currentPage === 1}
                      onClick={handlePrevPageClick}
                    >
                      <KeyboardArrowLeftIcon />
                    </IconButton>
                    <IconButton
                      sx={{
                        ':focus-visible': theme.accessibility.focusVisible(),
                      }}
                      disabled={currentPage === totalPages}
                      onClick={handleNextPageClick}
                    >
                      <KeyboardArrowRightIcon />
                    </IconButton>
                  </Box>
                </Box>
              )}
            </Stack>
          </>
        )}
      </Stack>
    </Card>
  );
};
