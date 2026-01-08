/* eslint-disable lines-around-directive */
/* eslint-disable no-plusplus */
'use client';

// react
import React, { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// mui
import { Stack, Typography, useTheme } from '@mui/material';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';

// custom hooks
import useRoles from 'src/hooks/useRoles';

// mock
import {
  title,
  description,
  noResponseDataLabel,
  tooltipLabel,
  tooltipDescription,
  xAxisLabel,
  xAxisLabel2,
  flow,
  comfort,
  fear,
  apathy,
  teamsToPrioritize,
  priority,
  noTeamsNeedAttention,
  chatMetricsMessage,
  messageModalDisplay,
  messageChatDisplay,
} from 'src/_cmp_static/_metrics_panel/_leadership_alignment';
import useLeadershipAlignment from 'src/hooks/backend/useLeadershipAlignment';

// components
import { CIDMetricsLeadershipAlignmentPriorityLevel } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsLeadershipAlignmentPriorityLevel';
import { PercentageBarItem } from 'src/@types/metricsPanel/percentageBarItem';
import { PercentageBar } from '@/app/(global)/insights-dashboard/metrics/shared/PercentageBar';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import { MetricsSubHeader } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsSubHeader';
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';
import { CIDMetricsLeadershipAlignmentDot } from 'src/app/(global)/insights-dashboard/metrics/CIDMetricsLeadershipAlignmentDot';

// Auth
import { DeveloperAccess } from 'src/auth/role-access-groups';

export function CIDMetricsLeadershipAlignment() {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(DeveloperAccess));
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const card = cardMetrics[6];
  const { response: leadershipAlignmentData, error } = useLeadershipAlignment();
  const noResponseData =
    !leadershipAlignmentData?.responseRate ||
    (!leadershipAlignmentData.insightScanZone?.flow &&
      !leadershipAlignmentData.insightScanZone?.comfort &&
      !leadershipAlignmentData.insightScanZone?.fear &&
      !leadershipAlignmentData.insightScanZone?.apathy);

  const getColor = (color) => {
    switch (color) {
      case 'Flow':
        return theme.newPalette.blue[90];
      case 'Comfort':
        return theme.newPalette.blue[70];
      case 'Fear':
        return theme.newPalette.blue[50];
      case 'Apathy':
        return theme.newPalette.blue[30];
      default:
        return '#FFFFFF';
    }
  };

  const percentageBarItems: PercentageBarItem[] = [
    {
      value: leadershipAlignmentData?.insightScanZone?.flow || 0,
      color: getColor('Flow'),
    },
    {
      value: leadershipAlignmentData?.insightScanZone?.comfort || 0,
      color: getColor('Comfort'),
    },
    {
      value: leadershipAlignmentData?.insightScanZone?.fear || 0,
      color: getColor('Fear'),
    },
    {
      value: leadershipAlignmentData?.insightScanZone?.apathy || 0,
      color: getColor('Apathy'),
    },
  ];

  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }

  return leadershipAlignmentData || error ? (
    error || noResponseData ? (
      <CIDMetricsNoData
        card={card}
        title={title}
        noDataDescription={noResponseDataLabel}
        isError={error}
        tooltipAriaLabel={tooltipLabel}
        tooltipDescription={tooltipDescription}
      />
    ) : (
      <MetricsContainer cardMetric={card}>
        <MetricsTitle
          cardTitle={title}
          ariaLabel={tooltipLabel}
          tooltipContent={tooltipDescription}
        />
        <MetricsSubHeader subHeader={description} />

        <Stack direction={'row'} sx={{ paddingTop: '24px' }}>
          <Typography
            sx={{
              width: '50%',
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
            }}
          >
            {xAxisLabel}
          </Typography>
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
            }}
          >
            {xAxisLabel2}
          </Typography>
        </Stack>
        <Stack direction={'row'}>
          <Typography
            sx={{
              width: '50%',
              ...theme.typography.titleH2,
              color: theme.palette.cmp.text20Primary,
            }}
          >
            {leadershipAlignmentData.psychologicalSafetyScore
              ? Math.trunc(leadershipAlignmentData.psychologicalSafetyScore)
              : 0}
            <Typography
              component={'span'}
              sx={{
                ...theme.typography.labelS,
                color: theme.newPalette.texts[20],
                marginLeft: '4px',
              }}
            >
              / 100
            </Typography>
          </Typography>
          <Typography
            sx={{
              ...theme.typography.titleH2,
              color: theme.palette.cmp.text20Primary,
            }}
          >
            {leadershipAlignmentData.motivationalDriversScore
              ? Math.trunc(leadershipAlignmentData.motivationalDriversScore)
              : 0}
            <Typography
              component={'span'}
              sx={{
                ...theme.typography.labelS,
                color: theme.newPalette.texts[20],
                marginLeft: '4px',
              }}
            >
              / 100
            </Typography>
          </Typography>
        </Stack>

        <Stack
          direction={'row'}
          sx={{ width: '100%', marginTop: theme.spacing(3), marginBottom: theme.spacing(1) }}
        >
          <Stack direction={'column'} sx={{ width: '22%' }}>
            <Typography
              sx={{
                width: '22%',
                ...theme.typography.bodyM,
                color: theme.palette.cmp.text20Primary,
              }}
            >
              {leadershipAlignmentData?.insightScanZone?.flow
                ? Math.round(leadershipAlignmentData?.insightScanZone?.flow)
                : 0}
              %
            </Typography>
            <Stack
              direction={'row'}
              sx={{
                height: '16px',
                justifyContent: 'start',
                alignItems: 'center',
              }}
            >
              <CIDMetricsLeadershipAlignmentDot dotColor={theme.newPalette.blue[90]} />
              <Typography
                sx={{
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                  marginLeft: '4px',
                }}
              >
                {flow}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction={'column'} sx={{ width: '31%' }}>
            <Typography
              sx={{
                width: '31%',
                ...theme.typography.bodyM,
                color: theme.palette.cmp.text20Primary,
              }}
            >
              {leadershipAlignmentData?.insightScanZone?.comfort
                ? Math.round(leadershipAlignmentData?.insightScanZone?.comfort)
                : 0}
              %
            </Typography>
            <Stack
              direction={'row'}
              sx={{
                height: '16px',
                justifyContent: 'start',
                alignItems: 'center',
              }}
            >
              <CIDMetricsLeadershipAlignmentDot dotColor={theme.newPalette.blue[70]} />
              <Typography
                sx={{
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                  marginLeft: '4px',
                }}
              >
                {comfort}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction={'column'} sx={{ width: '21%' }}>
            <Typography
              sx={{
                width: '21%',
                ...theme.typography.bodyM,
                color: theme.palette.cmp.text20Primary,
              }}
            >
              {leadershipAlignmentData?.insightScanZone?.fear
                ? Math.round(leadershipAlignmentData?.insightScanZone?.fear)
                : 0}
              %
            </Typography>
            <Stack
              direction={'row'}
              sx={{
                height: '16px',
                justifyContent: 'start',
                alignItems: 'center',
              }}
            >
              <CIDMetricsLeadershipAlignmentDot dotColor={theme.newPalette.blue[50]} />
              <Typography
                sx={{
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                  marginLeft: '4px',
                }}
              >
                {fear}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction={'column'} sx={{ width: '26%' }}>
            <Typography
              sx={{
                width: '26%',
                ...theme.typography.bodyM,
                color: theme.palette.cmp.text20Primary,
              }}
            >
              {leadershipAlignmentData?.insightScanZone?.apathy
                ? Math.round(leadershipAlignmentData?.insightScanZone?.apathy)
                : 0}
              %
            </Typography>
            <Stack
              direction={'row'}
              sx={{
                height: '16px',
                justifyContent: 'start',
                alignItems: 'center',
              }}
            >
              <CIDMetricsLeadershipAlignmentDot dotColor={theme.newPalette.blue[30]} />
              <Typography
                sx={{
                  marginLeft: '4px',
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                }}
              >
                {apathy}
              </Typography>
            </Stack>
          </Stack>
        </Stack>

        <PercentageBar items={percentageBarItems} />

        <Typography
          sx={{
            ...theme.typography.caption2,
            color: theme.palette.cmp.text35Medium,
            marginBottom: theme.spacing(3),
            paddingTop: '8px',
          }}
        >
          Survey response rate:{' '}
          {leadershipAlignmentData?.responseRate
            ? Math.trunc(leadershipAlignmentData?.responseRate)
            : 0}
          %
        </Typography>

        {leadershipAlignmentData?.teamsNeedAttention &&
        leadershipAlignmentData?.teamsNeedAttention?.length > 0 ? (
          <>
            <Stack direction={'row'} sx={{ marginBottom: theme.spacing(0.5) }}>
              <Typography
                sx={{
                  maxWidth: '70%',
                  minWidth: '70%',
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                  marginRight: theme.spacing(1),
                }}
              >
                {teamsToPrioritize}
              </Typography>
              <Typography
                sx={{
                  ...theme.typography.labelS,
                  color: theme.palette.cmp.text35Medium,
                  marginLeft: 'auto',
                }}
              >
                {priority}
              </Typography>
            </Stack>

            {leadershipAlignmentData?.teamsNeedAttention?.map((item, i) => (
              <Stack key={generateUniqueId()} direction={'row'} sx={{ padding: '6px 0px' }}>
                <CIDTooltip
                  content={
                    <Typography
                      sx={{
                        padding: theme.spacing(2),
                        ...theme.typography.labelMMedium,
                        color: theme.palette.cmp.text20Primary,
                      }}
                    >
                      {item.team}
                    </Typography>
                  }
                  placement="top"
                >
                  <Typography
                    sx={{
                      maxWidth: '70%',
                      minWidth: '70%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      textWrap: 'nowrap',
                      ...theme.typography.labelSMedium,
                      color: theme.palette.cmp.text20Primary,
                      marginRight: theme.spacing(1),
                    }}
                  >
                    {item.team}
                  </Typography>
                </CIDTooltip>

                <Stack
                  direction={'row'}
                  sx={{ height: '16px', justifyContent: 'start', marginLeft: 'auto' }}
                >
                  <CIDMetricsLeadershipAlignmentPriorityLevel
                    score={item.prioritizationScore ?? 0}
                    theme={theme}
                  />
                </Stack>
              </Stack>
            ))}
          </>
        ) : (
          <Stack
            direction={'row'}
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              padding: '6px 0px',
            }}
          >
            <CheckCircleOutlineOutlinedIcon
              sx={{
                width: theme.spacing(2),
                height: theme.spacing(2),
                color: theme.palette.cmp.notificationsGreen40,
              }}
            />
            <Typography
              sx={{
                ...theme.typography.labelSMedium,
                color: theme.palette.cmp.text20Primary,
                marginLeft: '5.33px',
              }}
            >
              {noTeamsNeedAttention}
            </Typography>
          </Stack>
        )}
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
      sx={{ width: '100%', height: { md: '424px', lg: '408px' } }}
    />
  );
}
