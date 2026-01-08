'use client';

// react
import { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// mui
import { Stack, Typography, useTheme } from '@mui/material';

// lib
import { format } from 'date-fns';

// types
import { PercentageBarItem } from 'src/@types/metricsPanel/percentageBarItem';

// static text
import {
  transformationDriversTooltipText,
  title,
  tooltipLabel,
  description,
  noDataDescription,
  subDescription,
  yes,
  no,
  topScoringDrivers,
  driversToFocus,
  chatMetricsMessage,
  messageModalDisplay,
  messageChatDisplay,
} from 'src/_cmp_static/_metrics_panel/_transformation_drivers';
import useTransformationDrivers from 'src/hooks/backend/useTransformationDrivers';

// components
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import { MetricsSubHeader } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsSubHeader';
import { PercentageBar } from '@/app/(global)/insights-dashboard/metrics/shared/PercentageBar';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';

// Auth
import { DeveloperAccess } from 'src/auth/role-access-groups';

// custom hooks
import useRoles from 'src/hooks/useRoles';

export function CIDMetricsTransformationDrivers() {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(DeveloperAccess));
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const card = cardMetrics[4];
  const { response: transformationDriversData, error } = useTransformationDrivers();

  function getFormattedMonth(d) {
    return `${format(new Date(`${d}T00:00:00`), 'LLL')}.`;
  }
  function getFormattedYear(d) {
    return format(new Date(`${d}T00:00:00`), 'yy');
  }
  function getPercentageBarItems(yesString: string, noString: string): PercentageBarItem[] {
    const percentageBarItems: PercentageBarItem[] = [
      {
        value: Number(yesString),
        color: theme.newPalette.blue[50],
      },
      {
        value: Number(noString),
        color: theme.palette.chart.violet[13],
      },
    ];
    return percentageBarItems;
  }
  function isDataMissing(data): boolean {
    return !data || !data.responseRate || data?.onTrack?.yes === null || data?.onTrack?.no === null;
  }

  return transformationDriversData || error ? (
    error || isDataMissing(transformationDriversData) ? (
      <CIDMetricsNoData
        card={card}
        title={title}
        noDataDescription={noDataDescription}
        isError={error}
        tooltipAriaLabel={tooltipLabel}
        tooltipDescription={transformationDriversTooltipText}
      />
    ) : (
      <MetricsContainer cardMetric={card}>
        <MetricsTitle
          cardTitle={title}
          ariaLabel={tooltipLabel}
          tooltipContent={transformationDriversTooltipText}
        />
        <MetricsSubHeader
          subHeader={`${description} ${getFormattedMonth(
            transformationDriversData?.surveyDate
          )} '${getFormattedYear(transformationDriversData?.surveyDate)}.`}
        />
        <Typography
          sx={{
            ...theme.typography.labelS,
            color: theme.newPalette.texts[20],
            marginTop: theme.spacing(3),
            marginBottom: theme.spacing(1),
          }}
        >
          {subDescription}
        </Typography>
        <Stack direction={'row'}>
          <Typography
            sx={{
              width: '60%',
              ...theme.typography.labelSMedium,
              color: theme.newPalette.texts[20],
            }}
          >
            {yes}
          </Typography>
          <Typography
            sx={{
              ...theme.typography.labelSMedium,
              color: theme.newPalette.texts[20],
            }}
          >
            {no}
          </Typography>
        </Stack>
        <Stack direction={'row'}>
          <Typography
            sx={{
              width: '60%',
              ...theme.typography.titleH2,
              color: theme.newPalette.texts[20],
            }}
          >
            {transformationDriversData?.onTrack?.yes}%
          </Typography>
          <Typography
            sx={{
              ...theme.typography.titleH2,
              color: theme.newPalette.texts[20],
            }}
          >
            {transformationDriversData?.onTrack?.no}%
          </Typography>
        </Stack>

        <PercentageBar
          items={getPercentageBarItems(
            transformationDriversData?.onTrack?.yes ?? '',
            transformationDriversData?.onTrack?.no ?? ''
          )}
        />

        <Typography
          sx={{
            ...theme.typography.caption2,
            color: theme.palette.cmp.text35Medium,
            marginTop: theme.spacing(1),
            marginBottom: theme.spacing(3),
          }}
        >
          Survey response rate: {transformationDriversData?.responseRate}%
        </Typography>
        <Stack direction={'row'} sx={{ marginBottom: theme.spacing(1) }}>
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              width: `calc(50% - ${theme.spacing(1)})`,
              marginRight: theme.spacing(2),
            }}
          >
            {topScoringDrivers}
          </Typography>
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              width: `calc(50% - ${theme.spacing(1)})`,
            }}
          >
            {driversToFocus}
          </Typography>
        </Stack>

        {transformationDriversData?.topScoringDrivers.map((_item, i) => (
          <Stack
            direction={'row'}
            key={`top-drivers-${i}`}
            sx={{ marginBottom: theme.spacing(0.5) }}
          >
            <CIDTooltip
              content={
                <Typography
                  sx={{
                    padding: theme.spacing(2),
                    ...theme.typography.labelMMedium,
                    color: theme.palette.cmp.text20Primary,
                  }}
                >
                  {transformationDriversData?.topScoringDrivers[i]}
                </Typography>
              }
              placement="top"
            >
              <Typography
                sx={{
                  ...theme.typography.labelSMedium,
                  color: theme.palette.cmp.text20Primary,
                  width: `calc(50% - ${theme.spacing(1)})`,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  marginRight: theme.spacing(2),
                }}
              >
                {transformationDriversData?.topScoringDrivers[i]}
              </Typography>
            </CIDTooltip>
            <CIDTooltip
              content={
                <Typography
                  sx={{
                    padding: theme.spacing(2),
                    ...theme.typography.labelMMedium,
                    color: theme.palette.cmp.text20Primary,
                  }}
                >
                  {transformationDriversData?.driversToFocusOn[i]}
                </Typography>
              }
              placement="top"
            >
              <Typography
                sx={{
                  ...theme.typography.labelSMedium,
                  color: theme.palette.cmp.text20Primary,
                  width: `calc(50% - ${theme.spacing(1)})`,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {transformationDriversData?.driversToFocusOn[i]}
              </Typography>
            </CIDTooltip>
          </Stack>
        ))}
        <AskCorbisButton
          metricsCard={card}
          metricsMessage={chatMetricsMessage}
          messageModalDisplay={messageModalDisplay}
          messageChatDisplay={messageChatDisplay}
          chatEnabled={false}
        />
      </MetricsContainer>
    )
  ) : (
    <SkeletonLoading
      variant={SkeletonLoadingType.SIMPLE_CARD}
      sx={{ width: '100%', height: { md: '385px', lg: '369px' } }}
    />
  );
}
