import { format } from 'date-fns';

// MUI
import { LineChart, lineElementClasses, markElementClasses } from '@mui/x-charts/LineChart';
import { ChartsReferenceLine } from '@mui/x-charts';
import { Stack, useTheme, Box, Typography, useMediaQuery } from '@mui/material';

import { title } from 'src/_cmp_static/_metrics_panel/_change_intensity';

export default function CIDMetricsChangeIntensityChart({
  changeIntensityData,
  inChatVisualization,
}) {
  function getFormattedMonth(d) {
    if (d) {
      const date = new Date(`${d}T00:00:00`);
      return date.getMonth() === 0 ? format(date, 'LLL-yy') : format(date, 'LLL');
    }
    return '';
  }

  const changeIntensityDataPeriod = changeIntensityData.period || [];

  const graphLabels = changeIntensityDataPeriod.map((period) =>
    getFormattedMonth(period.periodStartDate)
  );

  const graphDataHistorical = changeIntensityDataPeriod.map((period) =>
    !period.forecast ? (period.averageChangeIntensity ? period.averageChangeIntensity : 0) : null
  );

  // we need an overlap of data to connect both charts so we add the last historical data to the future data to have both graphs connect
  const graphDataForecast = changeIntensityDataPeriod.map((period, i) =>
    period.forecast || changeIntensityDataPeriod[i + 1]?.forecast
      ? period.averageChangeIntensity
        ? period.averageChangeIntensity
        : 0
      : null
  );

  const currentPeriodIndex = changeIntensityDataPeriod.findIndex((period) => period.forecast) || 1;

  function getFormattedMonthLong(d) {
    if (d) {
      const date = new Date(`${d}T00:00:00`);
      return format(date, 'LLLL yyyy');
    }
    return '';
  }

  const theme = useTheme();
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));
  const isMDown = useMediaQuery(theme.breakpoints.down('lg'));

  return (
    <Stack
      sx={{
        ...(!inChatVisualization && { padding: theme.spacing(3, 0, 2, 0) }),
      }}
    >
      <LineChart
        height={inChatVisualization ? 465 : 208}
        colors={[theme.newPalette.blue[50], theme.newPalette.blue[50]]}
        series={[
          {
            data: graphDataHistorical,
            id: 'pvId',
            curve: 'linear',
          },
          {
            data: graphDataForecast,
            id: 'uvId',
            curve: 'linear',
          },
        ]}
        grid={{ horizontal: true, vertical: true }}
        margin={{
          top: 16,
          bottom: inChatVisualization ? (isMDown ? 30 : 36) : 28,
          left: inChatVisualization ? (isMDown ? 62 : 96) : 32,
          right: 20,
        }}
        yAxis={[
          {
            tickLabelStyle: {
              transform: inChatVisualization
                ? isMDown
                  ? 'translateX(0px)'
                  : 'translateX(-21px)'
                : '',
            },
            label: inChatVisualization ? title : '',
            labelStyle: {
              fontSize: theme.vaTypography.label.l.medium?.fontSize.lg || '16px',
              lineHeight: theme.vaTypography.label.l.medium?.lineHeight?.lg || '150%',
              fontWeight: theme.vaTypography.label.l.medium?.fontWeight,
              ...(isXLUp && {
                fontSize: theme.vaTypography.label.l.medium?.fontSize.xl || '18px',
                lineHeight: theme.vaTypography.label.l.medium?.lineHeight?.xl || '145%',
              }),
            },
          },
        ]}
        xAxis={[
          {
            scaleType: 'point',
            data: graphLabels,
            valueFormatter: (element) => element,
            tickLabelStyle: {
              transform: inChatVisualization
                ? isMDown
                  ? 'translateY(8px)'
                  : 'translateY(16px)'
                : '',
            },
          },
        ]}
        tooltip={{
          trigger: 'axis',
        }}
        slots={{
          // eslint-disable-next-line react/no-unstable-nested-components
          axisContent: (item) => {
            const dataIndex = item.dataIndex || 0;

            const currentPeriod = changeIntensityDataPeriod[dataIndex];

            const currentMonth = getFormattedMonthLong(currentPeriod.periodStartDate);
            const averageChangeIntensity = currentPeriod.averageChangeIntensity;
            const change = currentPeriod.percentageChangeFromPrevious;
            const previousMonth = getFormattedMonth(
              changeIntensityDataPeriod[dataIndex - 1]?.periodStartDate
            );

            return averageChangeIntensity != null && averageChangeIntensity !== '' ? (
              <Stack
                direction="column"
                sx={{
                  backgroundColor: theme.palette.grey[0],
                  height: '74px',
                  width: '197px',
                  marginLeft: '24px',
                  borderRadius: '8px',
                  boxShadow: '0px 4px 24px 4px rgba(0, 0, 0, 0.12)',
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    padding: '16px 16px 8px',
                    ...theme.typography.headlineLabelMediumMedium,
                    lineHeight: '18px',
                  }}
                >
                  {currentMonth}
                </Stack>
                <Stack direction="row" sx={{ padding: '0px 16px 16px', lineHeight: '15.6px' }}>
                  <Box
                    sx={{
                      height: '8px',
                      width: '8px',
                      backgroundColor: theme.newPalette.blue[50],
                      borderRadius: '50%',
                      display: 'inline-block',
                      marginTop: '5px',
                    }}
                  />
                  <Typography
                    sx={{
                      whiteSpace: 'nowrap',
                      fontSize: '12px',
                      color: theme.newPalette.texts[20],
                      marginLeft: '6px',
                    }}
                  >
                    {averageChangeIntensity}{' '}
                    {change !== null && previousMonth ? `(${change}% from ${previousMonth})` : ''}
                  </Typography>
                </Stack>
              </Stack>
            ) : null;
          },
        }}
        sx={{
          [`.${lineElementClasses.root}, .${markElementClasses.root}`]: {
            strokeWidth: 2,
          },
          '.MuiChartsAxis-line': {
            stroke: `${theme.palette.grey[1600]} !important`,
            strokeWidth: '1px',
          },
          '.MuiLineElement-series-pvId': {
            color: theme.newPalette.blue[50],
          },
          '&:hover .MuiMarkElement-highlighted': {
            strokeWidth: '5px !important',
            height: '6px',
            width: '6px',
          },
          '.MuiLineElement-series-uvId': {
            strokeDasharray: '4 4',
          },
          '.MuiChartsGrid-verticalLine': {
            display: 'none',
          },
          '.MuiChartsAxisHighlight-root': {
            strokeDasharray: '2 3',
            stroke: theme.newPalette.neutrals[60],
            opacity: 1,
          },
          '.MuiChartsGrid-horizontalLine': {
            strokeDasharray: '4 4',
            stroke: theme.newPalette.neutrals[70],
            opacity: '50%',
          },
          '.MuiChartsAxis-tickLabel': {
            fill: `${theme.palette.grey[1700].toString()} !important`,
            fontFamily: 'Graphik !important',
            transform: `translate(3px, 1px) !important`,
            ...theme.vaTypography.bodyS.regular,
            fontSize: '10px !important',
          },
          '.MuiChartsAxis-tick': {
            display: 'none',
          },
          '.MuiMarkElement-highlighted': {
            strokeWidth: '8px !important',
            stroke: `${theme.newPalette.blue[50]} !important`,
          },
          // "Change intensity" label y-axis
          '.MuiChartsAxis-label': {
            transform: inChatVisualization
              ? `translateX(${isMDown ? '-22px' : '-50px'}) !important`
              : '',
          },
          [`.${markElementClasses.root}:not(.${markElementClasses.highlighted})`]: {
            fill: theme.newPalette.common.white,
          },
          [`& .${markElementClasses.highlighted}`]: {
            stroke: 'none',
          },
        }}
      >
        {currentPeriodIndex > 0 ? (
          <ChartsReferenceLine
            x={graphLabels[currentPeriodIndex - 1]}
            lineStyle={{
              stroke: theme.newPalette.neutrals[60],
              strokeDasharray: '2 3',
              strokeWidth: '1px',
            }}
          />
        ) : (
          <Box />
        )}
      </LineChart>
    </Stack>
  );
}
