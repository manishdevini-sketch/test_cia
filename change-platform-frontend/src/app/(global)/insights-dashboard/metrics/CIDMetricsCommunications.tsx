'use client';

// react
import { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';

// mui
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Box, Stack, Typography, useTheme } from '@mui/material';

// components
import { CIDMetricsCommunicationsGroup } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsCommunicationsGroup';
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import { PercentageBar } from '@/app/(global)/insights-dashboard/metrics/shared/PercentageBar';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';

// custom hooks
import useCommunications from 'src/hooks/backend/useCommunications';
import useAuth from 'src/hooks/useAuth';
import { useFullDivider } from 'src/hooks/useFullDivider';
import useRoles from 'src/hooks/useRoles';

// static
import {
  chatMetricsMessage,
  commsChanges,
  commsChatMetricsMessage,
  commsGroups,
  descriptionNoData,
  descriptionSuccess,
  messageChatDisplay,
  messageModalDisplay,
  plannedCommunications,
  title,
  tooltipDescription,
  tooltipLabel,
} from 'src/_cmp_static/_metrics_panel/_change_impact_comms';

// types
import { PercentageBarItem } from 'src/@types/metricsPanel/percentageBarItem';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

interface CIDMetricsCommunicationsProps {
  programIds: string[];
}

export function CIDMetricsCommunications({ programIds }: CIDMetricsCommunicationsProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));
  const { response: communicationsData, error } = useCommunications();
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const isExpertViewEnabled = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const clientLabel = useSelector((state: TRootState) => state.clientLabel.clientLabel);
  const card = cardMetrics[5];
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId || '';
  const { showFullDivider } = useFullDivider();
  const descriptionFontVariant = 'labelS';
  const getPercent = () => {
    const numerator = communicationsData?.changeImpactWCommsCount || 0;
    const denominator = communicationsData?.changeImpactsCount || 0;
    return denominator !== 0 ? Math.round((numerator / denominator) * 100) : 0;
  };

  const percent = communicationsData ? getPercent() : 0;
  const progressMessage = communicationsData
    ? `${communicationsData?.changeImpactWCommsCount} of ${communicationsData?.changeImpactsCount} change impacts`
    : '';
  const percentageBarItems: PercentageBarItem[] = [
    {
      value: percent,
      color: theme.newPalette.blue[50],
    },
    {
      value: 100 - (percent || 0),
      color: theme.newPalette.blue[90],
    },
  ];
  const noChangeImpacts = !communicationsData?.changeImpactsCount;

  return communicationsData || error ? (
    error || noChangeImpacts ? (
      <CIDMetricsNoData
        card={card}
        title={title}
        noDataDescription={descriptionNoData}
        isError={error}
        tooltipAriaLabel={tooltipLabel}
        tooltipDescription={tooltipDescription}
      />
    ) : (
      <MetricsContainer cardMetric={card} sx={{ paddingLeft: '0px', paddingRight: '0px' }}>
        <Stack sx={{ paddingLeft: theme.spacing(3), paddingRight: theme.spacing(3) }}>
          <MetricsTitle
            cardTitle={title}
            ariaLabel={tooltipLabel}
            tooltipContent={tooltipDescription}
          />

          {!isExpertViewEnabled && (
            <Stack direction={'row'}>
              <Typography
                variant={descriptionFontVariant}
                sx={{
                  color: theme.palette.cmp.text20Primary,
                }}
              >
                {descriptionSuccess}
              </Typography>
            </Stack>
          )}
        </Stack>

        {communicationsData ? (
          <>
            {percent !== 0 && (
              <Stack
                direction={'column'}
                sx={{
                  paddingLeft: theme.spacing(3),
                  paddingRight: theme.spacing(3),
                  color: theme.palette.grey[850],
                  width: '100%',
                  marginTop: theme.spacing(3),
                }}
              >
                <Typography
                  sx={{
                    ...theme.typography.labelS,
                    color: theme.palette.cmp.text35Medium,
                  }}
                >
                  {commsChanges}
                </Typography>

                <Typography
                  noWrap
                  sx={{
                    overflow: 'hidden',
                    ...theme.typography.titleH2,
                    color: theme.palette.cmp.text20Primary,
                    marginTop: theme.spacing(1),
                  }}
                >
                  {percent}%
                </Typography>

                <PercentageBar items={percentageBarItems} />

                <Typography
                  noWrap
                  sx={{
                    overflow: 'hidden',
                    marginTop: theme.spacing(1),
                    ...theme.typography.caption2,
                    color: theme.palette.cmp.text35Medium,
                  }}
                >
                  {progressMessage}
                </Typography>

                <Typography
                  sx={{
                    ...theme.typography.labelS,
                    color: theme.palette.cmp.text35Medium,
                    marginTop: theme.spacing(3.5),
                    wordWrap: 'break-word',
                  }}
                >
                  {commsGroups(clientLabel.level01)}
                </Typography>
              </Stack>
            )}

            {percent === 0 && (
              <Stack>
                <Stack direction="row" sx={{ display: 'flex', padding: '24px' }}>
                  <WarningAmberIcon
                    sx={{ marginLeft: '6px', width: '18px', fill: '#E39D17', marginRight: '8px' }}
                  />
                  <Typography
                    sx={{
                      fontSize: '12px',
                      fontWeight: theme.typography.fontWeightNormal,
                      lineHeight: '15.6px',
                      color: theme.palette.grey[1700],
                    }}
                  >
                    {plannedCommunications(
                      communicationsData?.changeImpactsCount,
                      communicationsData?.plannedCommunicationsCount
                    )}
                  </Typography>
                </Stack>
                <Typography
                  sx={{
                    ...theme.typography.labelS,
                    color: theme.palette.cmp.text35Medium,
                    padding: '4px 24px',
                    wordWrap: 'break-word',
                  }}
                >
                  {commsGroups(clientLabel.level01)}
                </Typography>
              </Stack>
            )}

            <Stack
              direction={'column'}
              sx={{
                width: '100%',
                marginTop: '4px',
              }}
            >
              <CIDMetricsCommunicationsGroup
                clientUId={clientUId}
                label={'This month'}
                shg={communicationsData?.currentMonthGroupName}
                programIds={programIds}
                sx={{
                  marginBottom: theme.spacing(0),
                }}
                card={card}
              />

              <Box
                sx={{
                  marginLeft: theme.spacing(showFullDivider(0) ? 0 : 3),
                  marginRight: theme.spacing(showFullDivider(0) ? 0 : 3),
                  height: '1px',
                  backgroundColor: theme.palette.grey[1550],
                }}
              />
              <CIDMetricsCommunicationsGroup
                clientUId={clientUId}
                label={'Next month'}
                shg={communicationsData?.nextMonthGroupName}
                programIds={programIds}
                sx={{
                  marginBottom: theme.spacing(0),
                }}
                card={card}
              />
            </Stack>
          </>
        ) : null}
        <AskCorbisButton
          metricsCard={card}
          metricsMessage={chatMetricsMessage}
          messageModalDisplay={messageModalDisplay}
          messageChatDisplay={messageChatDisplay}
          vaChatRequest={{
            query: commsChatMetricsMessage,
            queryCategory: VaChatCategory.COMMUNICATIONS,
            accessDimension: VaChatAccessDimension.ENTERPRISE,
            dimensionId: clientUId,
          }}
          chatEnabled={chatEnabled}
        />
      </MetricsContainer>
    )
  ) : (
    <SkeletonLoading
      variant={SkeletonLoadingType.SIMPLE_CARD}
      sx={{ width: '100%', height: { md: '376px', lg: '360px' } }}
    />
  );
}
