// React
import { ReactNode, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
// mui
import { Box, CardProps, MenuItem, Select, Stack, Typography, useTheme } from '@mui/material';

// components
import { BaseOptionChart } from 'src/components/chart';
import Scrollbar from 'src/stories/components/Scrollbar/Scrollbar';
import { SectionTitle } from '@/stories/components/SectionTitle';

// utils
import merge from 'lodash/merge';
import { fNumber } from 'src/utils/formatNumber';

// static
import { noDataMatchMessage } from 'src/_cmp_static';

// customCSS
import 'src/styles/grid-labels.css';

// hooks
import useFreezeScroll from 'src/hooks/useFreezeScroll';
import { DropdownSelector } from 'src/stories/components/DropdownSelector/DropdownSelector';

const ReactApexChart = dynamic(
  () => import('src/components/chart').then((mod) => mod.default),
  { ssr: false } // Disable SSR if it's a browser-only chart
);

const getDefaultChartProps = () => {
  // eslint-disable-next-line
  const theme = useTheme();
  return {
    axisFontSize: theme.newTypography.graph.label.bold.fontSize,
    maxX: 10,
    showX: true,
    showY: true,
    showDataLabels: true,
    showGridX: false,
    showGridY: true,
    enableVerticalScroll: false,
    chartHeight: 10,
    xLabelSuffix: '',
  };
};
interface Series {
  data: number[];
  color?: string;
}
interface IProps extends CardProps {
  title?: string;
  subheader?: string;
  chartData: {
    title: string;
    labels: string[];
    series: {
      [year: number]: Series[];
    };
  };
  chartProps?: {
    axisFontSize?: string | number;
    maxX?: number;
    showX?: boolean;
    showY?: boolean;
    showDataLabels?: boolean;
    showGridX?: boolean;
    showGridY?: boolean;
    enableVerticalScroll?: boolean;
    chartHeight?: number | string;
    xLabelSuffix?: string;
  };
  informationButton?: ReactNode;
  initialYear?: number;
  onChangeYear?: (year: number) => void;
  onChangeFilterQuarter: (quarter: string) => void;
  showNoDataMatch: boolean;
  showNoData: boolean;
  supportedYears: number[];
  hasPlannedComms: boolean;
}

const selectQuarters = [
  { id: 'AllQuarters', value: 'All Quarters' },
  { id: 'Quarter1', value: 'Quarter 1' },
  { id: 'Quarter2', value: 'Quarter 2' },
  { id: 'Quarter3', value: 'Quarter 3' },
  { id: 'Quarter4', value: 'Quarter 4' },
];

export const PlannedCommsAndEngagement = ({
  title,
  subheader,
  chartData,
  chartProps = getDefaultChartProps() as IProps['chartProps'],
  informationButton,
  initialYear,
  onChangeYear,
  onChangeFilterQuarter,
  showNoDataMatch,
  showNoData,
  supportedYears,
  hasPlannedComms,
  ...other
}: IProps) => {
  const theme = useTheme();
  const { freezeScroll } = useFreezeScroll();

  const availableYears = chartData ? Object.keys(chartData?.series) : [];

  // both consts as structuredClone keeps original state of data, using direct reference to ...chartData.series gets overwritten by apexcharts when the quarters are changed
  const selectSeriesDataComplete = structuredClone({ ...chartData.series });
  const monthsDataComplete = structuredClone([...chartData.labels]);

  // sets chart bar colors
  // eslint-disable-next-line
  [selectSeriesDataComplete].map((yearParam) => {
    // eslint-disable-next-line
    availableYears.map((set) => {
      const year = yearParam;
      year[set][0].color = theme.newPalette.blue[50];
      year[set][1].color = theme.newPalette.grape[80];
    });
  });

  // setting state for graph
  const [year, setYear] = useState(initialYear ?? availableYears[availableYears.length - 1]);
  const [quarter, setQuarter] = useState('All Quarters');
  const [series, setSeries] = useState({ ...selectSeriesDataComplete });
  const [monthNames, setMonthNames] = useState([...monthsDataComplete]);
  const [initialLoad, setInitialLoad] = useState(false);
  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);
  // Controls the open state of the year and quarter select
  const [openYear, setOpenYear] = useState(false);
  const [openQuarter, setOpenQuarter] = useState(false);

  const chartOptions = merge(BaseOptionChart(), {
    chart: {
      stacked: false,
      stackType: '90%',
    },
    plotOptions: {
      bar: {
        distributed: false,
        horizontal: false,
        barHeight: '20%',
        columnWidth: '10px',
        borderRadius: 4,
        dataLabels: {
          total: {
            enabled: chartProps?.showDataLabels,
            offsetX: 0,
            style: {
              ...theme.newTypography.graph.label.bold,
              colors: theme.newPalette.neutrals[30],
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
      axisBorder: {
        show: true,
        color: theme.newPalette.neutrals[30],
        height: 0.25,
      },
      min: 3,
      max: chartProps?.maxX ?? 0,
      categories: monthNames,
      range: 3,
      labels: {
        show: chartProps?.showX,
        style: {
          cssClass: 'graph-common-color x-y-planned-graph-label x-y-axis-graph-label',
        },
        // eslint-disable-next-line
        formatter: function (value) {
          // eslint-disable-next-line
          return value + chartProps?.xLabelSuffix;
        },
      },
      crosshairs: {
        show: false,
      },
    },
    yaxis: {
      axisBorder: {
        show: true,
        color: theme.newPalette.neutrals[30],
        width: 0.25,
      },
      labels: {
        show: chartProps?.showY,
        trim: false,
        style: {
          cssClass: 'graph-common-color x-y-planned-graph-label x-y-axis-graph-label',
        },
      },
    },
    tooltip: {
      marker: { show: false },
      formatter: (seriesName: string) => fNumber(seriesName),
      title: {
        formatter: () => '',
      },
      // eslint-disable-next-line
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        const planned = w.globals.initialSeries[0].data[dataPointIndex];
        const actual = w.globals.initialSeries[1].data[dataPointIndex];
        const headTextStyle = `font-size: ${theme.newTypography.graph.chip.header.fontSize}; font-weight: ${theme.newTypography.graph.chip.header.fontWeight}; line-height: ${theme.newTypography.graph.chip.header.lineHeight};`;
        const bodyTextStyle = `font-size: ${theme.newTypography.graph.chip.body.fontSize}; font-weight: ${theme.newTypography.graph.chip.body.fontWeight}; line-height: ${theme.newTypography.graph.chip.body.lineHeight}; margin-top: 4px;`;
        const footerTextStyle = `font-size: ${theme.newTypography.graph.chip.footer.fontSize}; font-weight: ${theme.newTypography.graph.chip.footer.fontWeight}; line-height: ${theme.newTypography.graph.chip.footer.lineHeight};`;

        const maxActual = Math.max(...w.globals.initialSeries[1].data);
        const isHighestBar = actual === maxActual;
        const tooltipYOffset = isHighestBar ? 40 : 0; // Move tooltip down for highest bar
        setTimeout(() => {
          const tooltipEl = document.querySelector('.apexcharts-tooltip') as HTMLElement;
          if (tooltipEl && tooltipYOffset !== undefined) {
            (tooltipEl as HTMLElement).style.transform = `translateY(${tooltipYOffset}px)`;
          }
        }, 100);
        return `<div style="padding: 24px;">
          <p style="${headTextStyle}">${chartData.title}</p>
          <table>
            <tr style="${bodyTextStyle}">
              <td style="color: ${theme.newPalette.blue[50]};">${planned}</td>
              <td style="width: 40px;"></td>
              <td style="color: ${theme.newPalette.grape[80]};">${actual}</td>
            </tr>
            <tr style="${footerTextStyle}">
              <td>Planned</td>
              <td style="width: 40px;"></td>
              <td>Actual</td>
            </tr>
          </table>
        </div>`;
      },
    },
    legend: {
      show: false,
    },
    grid: {
      yaxis: {
        lines: {
          show: chartProps?.showGridY,
        },
      },
      xaxis: {
        lines: {
          show: chartProps?.showGridX,
        },
      },
    },
  });
  const marginTop = title ? 8 : 1;

  const handleCloseYear = () => {
    setOpenYear(false);
    freezeScroll();
  };

  const handleOpenYear = () => {
    setOpenYear(true);
  };

  const handleCloseQuarter = () => {
    setOpenQuarter(false);
    freezeScroll();
  };

  const handleOpenQuarter = () => {
    setOpenQuarter(true);
  };

  // sets year state from select
  const handleYears = (e) => {
    const { value } = e.target;
    setYear(value);
    onChangeYear?.(value);
  };

  // sets quarter stat from select
  const handleQuarters = (e) => {
    const { value } = e.target;
    setQuarter(value);

    let filterQuarter = '';
    switch (value) {
      case 'All Quarters':
        filterQuarter = 'all quarters';
        break;
      case 'Quarter 1':
        filterQuarter = '1';
        break;
      case 'Quarter 2':
        filterQuarter = '2';
        break;
      case 'Quarter 3':
        filterQuarter = '3';
        break;
      case 'Quarter 4':
        filterQuarter = '4';
        break;
    }
    onChangeFilterQuarter(filterQuarter);
  };

  // updates graph data from year and quarter selects
  const updateSeriesData = () => {
    setSeries(() => {
      const updatedDataArrays = selectSeriesDataComplete[year]?.map((item) => ({
        ...item,
        data:
          quarter === 'Quarter 1'
            ? item.data.slice(0, 3)
            : quarter === 'Quarter 2'
              ? item.data.slice(3, 6)
              : quarter === 'Quarter 3'
                ? item.data.slice(6, 9)
                : quarter === 'Quarter 4'
                  ? item.data.slice(9, 12)
                  : [...item.data],
      }));
      return {
        ...selectSeriesDataComplete,
        [year]: updatedDataArrays,
      };
    });
    setMonthNames(() =>
      quarter === 'Quarter 1'
        ? monthsDataComplete.slice(0, 3)
        : quarter === 'Quarter 2'
          ? monthsDataComplete.slice(3, 6)
          : quarter === 'Quarter 3'
            ? monthsDataComplete.slice(6, 9)
            : quarter === 'Quarter 4'
              ? monthsDataComplete.slice(9, 12)
              : monthsDataComplete
    );
  };

  // sets initial data for graph
  useEffect(() => {
    updateSeriesData();
  }, [quarter, year, chartData]);

  return (
    <Box
      py={showNoDataMatch ? 5 : 4}
      pl={showNoDataMatch ? 5 : 12}
      pr={showNoDataMatch ? 5 : 4}
      sx={{
        background: theme.newPalette.surface[96],
        borderRadius: theme.spacing(4),
        height: '717px',
        width: '100%',
      }}
    >
      {showNoDataMatch && !hasPlannedComms ? (
        <Typography>{noDataMatchMessage}</Typography>
      ) : (
        <Box {...other}>
          <Stack spacing={marginTop}>
            <Box
              pb={6}
              sx={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: showNoData ? 'flex-end' : 'space-between',
                alignItems: 'center',
              }}
            >
              {!showNoData && (
                <Box sx={{ display: 'flex', justifyContent: 'row' }}>
                  <Box pr={3} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography
                      sx={{ ...theme.newTypography.label.medium.s, alignSelf: 'flex-end' }}
                    >
                      Planned:
                    </Typography>
                    <Box
                      component="span"
                      ml={1}
                      sx={{
                        display: 'inline-block',
                        backgroundColor: theme.newPalette.blue[50],
                        borderRadius: '32px',
                        height: '17px',
                        width: '8px',
                      }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography
                      sx={{ ...theme.newTypography.label.medium.s, alignSelf: 'flex-end' }}
                    >
                      Actual:
                    </Typography>
                    <Box
                      component="span"
                      ml={1}
                      sx={{
                        display: 'inline-block',
                        backgroundColor: theme.newPalette.grape[80],
                        borderRadius: '32px',
                        height: '17px',
                        width: '8px',
                      }}
                    />
                  </Box>
                </Box>
              )}
              <Box sx={{ display: 'flex', zIndex: 1 }}>
                <DropdownSelector
                  disabled={showNoData}
                  year={year}
                  quarter={quarter}
                  onYearChange={(selectedYear) => {
                    setYear(selectedYear);
                    onChangeYear?.(selectedYear);
                  }}
                  onQuarterChange={(selectedQuarter) => {
                    setQuarter(selectedQuarter);
                    onChangeFilterQuarter(selectedQuarter);
                  }}
                  supportedYears={supportedYears}
                />
              </Box>
            </Box>

            {showNoData ? (
              <SectionTitle title="No data available" />
            ) : (
              <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'row' }}>
                <Typography
                  sx={{
                    fontFamily: 'Graphik',
                    position: 'absolute',
                    top: '44%', // Experiment with this value to move it up further
                    left: 0,
                    transform: 'rotate(-90deg) translateX(-50%)',
                    transformOrigin: 'bottom left',
                    color: theme.newPalette.neutrals[20],
                    fontSize: '14px',
                    textAlign: 'center',
                    lineHeight: '19.6px',
                    fontWeight: '500',
                  }}
                >
                  {chartData.title}
                </Typography>
                {chartProps?.enableVerticalScroll ? (
                  <Scrollbar
                    thumbColor={theme.newPalette.surface[82]}
                    thumbHeight="144px"
                    sx={{ overflow: 'hidden' }}
                  >
                    <Box mr={6} ml={2} dir="ltr">
                      {initialLoad && (
                        <ReactApexChart
                          type="bar"
                          width={'100%'}
                          series={series[year]}
                          options={chartOptions}
                          height={chartProps?.chartHeight}
                          colors={chartOptions.colors}
                        />
                      )}
                    </Box>
                  </Scrollbar>
                ) : (
                  <Box mr={6} ml={2} dir="ltr">
                    {initialLoad && (
                      <ReactApexChart
                        type="bar"
                        width={'100%'}
                        series={series[year]}
                        options={chartOptions}
                        height={chartProps?.chartHeight}
                        colors={chartOptions.colors}
                      />
                    )}
                  </Box>
                )}
              </Box>
            )}
          </Stack>
        </Box>
      )}
    </Box>
  );
};
