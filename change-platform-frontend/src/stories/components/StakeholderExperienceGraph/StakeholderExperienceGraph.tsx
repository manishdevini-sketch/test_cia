'use client';

// react
import { useState, useEffect } from 'react';

// lodash
import { isEqual } from 'lodash';

// @mui
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Box, Divider, Stack, Tab, Typography, styled, useTheme } from '@mui/material';

// component
import { Iconify } from 'src/stories/components/Iconify';
import ReactApexChart from 'src/components/chart';

const StyledTab = styled(Tab)(({ theme }) => ({
  '&.MuiTab-root': {
    margin: '4px 5px 0',
    padding: 0,
    minHeight: 30,
    fontSize: '16px',
    fontWeight: 400,
  },
  '&.Mui-selected': {
    color: theme.newPalette.blue[60],
    borderBottom: '2px solid #3280FC',
  },
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.newPalette.blue[60]}`,
    outlineOffset: '2px',
  },
}));

const StyledChart = styled(ReactApexChart)(({ theme }) => ({
  '& .apexcharts-xaxistooltip': {
    background: 'none!important',
    border: 'none',
    color: theme.newPalette.neutrals[30],
    paddingBottom: 0,
    fontWeight: 'bold',
    '&::before, &::after': {
      display: 'none',
    },
  },
  '& .apexcharts-tooltip': {
    '&.apexcharts-theme-light, &.apexcharts-theme-dark': {
      backdropFilter: 'none',
      boxShadow: 'none',
      background: 'none',
    },
  },
}));

type TSeries = {
  name: string;
  data: Array<number | null>;
  shareholderGroup: number;
  event?: string;
};

enum ETab {
  OneYear = '1',
  All = '2',
}

export interface IDataProps {
  title: string;
  yAxisLabels: string[];
  trend: number;
  overallScore: number;
  months: string[];
  years: string[];
  mostAffectedMonthSeries: TSeries[];
  mostAffectedYearSeries: TSeries[];
  remainingMonthSeries: TSeries[];
  remainingYearSeries: TSeries[];
}

export function ExperienceGraph({ data }: { data: IDataProps }) {
  const theme = useTheme();
  const [currentTab, setCurrentTab] = useState<ETab>(ETab.OneYear);
  const [activeSeries, setActiveSeries] = useState<TSeries | null>(null);
  const [isHover, setIsHover] = useState<boolean>(false);
  const [sentimentState, setSentimentState] = useState({
    isNegative: false,
    isAverage: false,
    isPositive: false,
  });

  const {
    mostAffectedMonthSeries,
    mostAffectedYearSeries,
    title,
    yAxisLabels,
    trend,
    overallScore,
    months,
    years,
    remainingYearSeries,
    remainingMonthSeries,
  } = data;

  useEffect(() => {
    const filteredGraphData = () => {
      remainingMonthSeries.forEach((seriesMonthRemain) => {
        seriesMonthRemain.data.forEach((val) => {
          if (val !== null) {
            if (val >= 2) {
              setSentimentState((prevState) => ({ ...prevState, isPositive: true }));
            } else if (val >= 1) {
              setSentimentState((prevState) => ({ ...prevState, isAverage: true }));
            } else {
              setSentimentState((prevState) => ({ ...prevState, isNegative: true }));
            }
          }
        });
      });
    };
    filteredGraphData();
  }, []);

  const handleTabChange = (e, newValue) => {
    setCurrentTab(newValue);
  };

  const isMonthGraph = currentTab === ETab.OneYear;
  const roundValue = (value) => Math.round(value * 100) / 100;

  const getSentimentLevel = (value: number) => {
    switch (true) {
      case value >= 2:
        return `Positive`;
      case value >= 1:
        return 'Average';
      case value >= 0:
        return 'Negative';
      default:
        return 'default';
    }
  };

  const getScale = (stakeholderGroup, isWidth) => {
    switch (true) {
      case stakeholderGroup >= 1 && stakeholderGroup <= 10:
        return isWidth ? 0 : '1-10';
      case stakeholderGroup >= 11 && stakeholderGroup <= 50:
        return isWidth ? 1 : '11-50';
      case stakeholderGroup >= 51 && stakeholderGroup <= 100:
        return isWidth ? 2 : '51-100';
      case stakeholderGroup >= 101 && stakeholderGroup <= 500:
        return isWidth ? 3 : '101-500';
      case stakeholderGroup >= 501 && stakeholderGroup <= 2000:
        return isWidth ? 4 : '501-2000';
      case stakeholderGroup >= 2001 && stakeholderGroup <= 5000:
        return isWidth ? 5 : '2001-5000';
      case stakeholderGroup > 5000:
        return isWidth ? 6 : '5001+';
      default:
        return isWidth ? 0 : '';
    }
  };

  // const getWidth = (series) => series.map((el) => getScale(el.shareholderGroup, true));

  const getSeriesColor = (series) => {
    let colorIncrement = -1;

    const seriesData = series.map((el) => {
      colorIncrement += 1;
      if (colorIncrement >= theme.newPalette.stakeholderChart.length) colorIncrement = 0;
      if (isEqual(el, activeSeries)) {
        return theme.newPalette.purple[30];
      }
      return theme.newPalette.stakeholderChart[colorIncrement];
    });

    return seriesData;
  };

  const options = {
    xaxis: {
      categories: isMonthGraph ? months : years,
      labels: {
        show: true,
        style: {
          colors: [theme.newPalette.neutrals[60]],
          fontSize: '10px', // Explicitly cast to string
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      gridLineWidth: 0,
    },
    yaxis: [
      {
        forceNiceScale: true,
        tickAmount: 9,
        labels: {
          show: false,
        },
        style: {
          fontSize: theme.newTypography.caption.regular.fontSize,
        },
      },
    ],
    colors: getSeriesColor(mostAffectedMonthSeries),
    stroke: {
      curve: 'smooth' as const,
      // width: getWidth(mostAffectedMonthSeries),
      width: 1,
    },
    legend: {
      show: false,
    },
    grid: {
      show: true,
      borderColor: theme.newPalette.surface[82],
      strokeDashArray: 4,
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true,
          positions: [0, 3],
        },
      },
      padding: {
        right: 120,
      },
    },
    tooltip: {
      enabled: true,
      shared: false,
      followCursor: true,
      x: {
        show: false,
      },
      y: {
        formatter(value, { seriesIndex }) {
          return `<span style="font-weight: 400; color: #fff; font-size: 14px; background-color: #4F4B53; padding: 6px 8px; border-radius: 4px">${
            mostAffectedMonthSeries[seriesIndex].name
          } (${getScale(
            mostAffectedMonthSeries[seriesIndex].shareholderGroup,
            false
          )}), Score: ${roundValue(value)} Event: ${
            mostAffectedMonthSeries[seriesIndex].event
          } </span>`;
        },
        title: {
          formatter() {
            return '';
          },
        },
      },
      marker: {
        show: false,
      },
    },
    chart: {
      toolbar: {
        show: false,
        tools: {
          download: false,
        },
        selection: {
          enabled: false,
        },
      },
      events: {
        mouseMove(event, chartContext, config) {
          const hoveredSeries = mostAffectedMonthSeries[config.seriesIndex];
          if (hoveredSeries) {
            setIsHover(true);
            setActiveSeries(mostAffectedMonthSeries[config.seriesIndex]);
          }
        },
        mouseLeave() {
          setIsHover(false);
          setActiveSeries(null);
        },
      },
      animations: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: true,
      background: {
        enabled: false,
      },
      forceNiceScale: true,
      style: {
        colors: [theme.newPalette.neutrals[60]],
        fontSize: '10px', // Explicitly cast to string
      },
      formatter(value, { seriesIndex, dataPointIndex, w }) {
        const series = w.config.series[seriesIndex];

        if (dataPointIndex === series.data.length - 1) {
          return `${roundValue(value)} ${series.name}`;
        }
        return '';
      },
      offsetX: 30,
    },
  };

  const remainingSeriesOptions = {
    xaxis: {
      categories: isMonthGraph ? months : years,
      labels: {
        show: true,
        style: {
          colors: 'transparent' as const,
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      gridLineWidth: 0,
    },
    yaxis: [
      {
        forceNiceScale: true,
        tickAmount: 3,
        labels: {
          show: false,
        },
      },
    ],
    colors: [theme.newPalette.purple[70]],
    stroke: {
      curve: 'smooth' as const,
      // width: getWidth(remainingMonthSeries),
      width: 1,
    },
    legend: {
      show: false,
    },
    grid: {
      show: false,
      padding: {
        right: 120,
      },
    },
    chart: {
      toolbar: {
        show: false,
      },
    },
    tooltip: {
      enabled: false,
    },
  };

  const handleTabClick = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.click();
    }
  };

  return (
    <Box
      py={4}
      pl={12}
      pr={4}
      sx={{ background: theme.newPalette.surface[95], borderRadius: '32px', height: '717px' }}
    >
      <TabContext value={currentTab}>
        <Stack direction="row" display="flex" justifyContent="center">
          <TabList
            onChange={handleTabChange}
            aria-label="select experience graph view"
            TabIndicatorProps={{
              style: { background: 'none' },
            }}
          >
            <StyledTab
              role="tab"
              label="1 Year"
              value={ETab.OneYear}
              tabIndex={0}
              onKeyDown={(e) => handleTabClick(e)}
            />
            <Divider orientation="vertical" flexItem />
            <StyledTab
              role="tab"
              label="All"
              value={ETab.All}
              tabIndex={0}
              onKeyDown={(e) => handleTabClick(e)}
            />
          </TabList>
        </Stack>
        <TabPanel value={currentTab}>
          <Box sx={{ position: 'relative' }}>
            <Typography
              sx={{
                position: 'absolute',
                top: '45%',
                left: -80,
                transform: 'rotate(-90deg)',
                color: theme.newPalette.neutrals[60],
                ...theme.newTypography.label.medium.s,
              }}
            >
              {title}
            </Typography>
            <Stack
              direction="row"
              spacing={12}
              sx={{
                position: 'absolute',
                top: '47%',
                left: -200,
                transform: 'rotate(-90deg)',
                color: theme.newPalette.neutrals[60],
                ...theme.newTypography.label.medium.s,
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: '400px',
                }}
              >
                {sentimentState.isNegative && (
                  <Typography variant="caption" sx={theme.newTypography.graph.label.small}>
                    Negative
                  </Typography>
                )}
                {sentimentState.isAverage && (
                  <Typography variant="caption" sx={theme.newTypography.graph.label.small}>
                    Average
                  </Typography>
                )}
                {sentimentState.isPositive && (
                  <Typography variant="caption" sx={theme.newTypography.graph.label.small}>
                    Positive
                  </Typography>
                )}
              </Box>
            </Stack>
            <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%' }}>
              {/* <ReactApexChart
                  type="line"
                  series={isMonthGraph ? remainingMonthSeries : remainingYearSeries}
                  options={remainingSeriesOptions}
                  height={'491px'}
                /> */}
            </Box>
            <StyledChart
              type="line"
              options={options}
              series={isMonthGraph ? mostAffectedMonthSeries : mostAffectedYearSeries}
              height={'491px'}
            />
          </Box>
        </TabPanel>
      </TabContext>

      <Stack direction="row" spacing={6} justifyContent="center" mt={4}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Iconify icon={'simple-line-icons:graph'} />
          <Typography
            sx={{
              ...theme.newTypography.label.medium.s,
              color: theme.newPalette.neutrals[30],
              fontWeight: theme.newTypography.graph.chip.header.fontWeight,
            }}
          >
            Trend: {trend > 0 ? '+' : ''}
            {trend}%
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Iconify icon={'fa-regular:smile'} />
          <Typography
            sx={{
              ...theme.newTypography.label.medium.s,
              color: theme.newPalette.neutrals[30],
              fontWeight: theme.newTypography.graph.chip.header.fontWeight,
            }}
          >
            Overall Score: {overallScore} {getSentimentLevel(overallScore)}
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

export default ExperienceGraph;
