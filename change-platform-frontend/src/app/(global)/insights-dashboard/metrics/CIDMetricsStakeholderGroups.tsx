'use client';

// react
import { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';

// mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// hooks
import useAuth from 'src/hooks/useAuth';
import { useFullDivider } from 'src/hooks/useFullDivider';
import useRoles from 'src/hooks/useRoles';
import useStakeholderGroups from 'src/hooks/backend/useStakeholderGroups';
import useClientLabel from 'src/hooks/backend/useClientLabel';

// static
import { stakeholderMetricsTitleContent } from 'src/_cmp_static';
import {
  chatMetricsMessage,
  contentSubhead,
  contentSubhead2,
  messageChatDisplay,
  messageModalDisplay,
  noDataDescription,
} from 'src/_cmp_static/_metrics_panel/_stakeholder_groups';

// components
import { CIDMetricsStakeholderGroupRow } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsStakeholderGroupRow';
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsSubHeader } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsSubHeader';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

interface CIDMetricsStakeholderGroupsProps {
  programIds: string[];
}

export function CIDMetricsStakeholderGroups({ programIds }: CIDMetricsStakeholderGroupsProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));
  const { showFullDivider } = useFullDivider();
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const isExpertViewEnabled = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const { clientLabel } = useClientLabel();
  const { response: stakeholderGroupData, error } = useStakeholderGroups();

  const card = cardMetrics[3];
  const stakeholderGroupDataLength = stakeholderGroupData?.length || 0;
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;

  return stakeholderGroupData || error ? (
    error || stakeholderGroupDataLength < 1 ? (
      <CIDMetricsNoData
        card={card}
        title={stakeholderMetricsTitleContent.cardTitle(clientLabel.level01)}
        noDataDescription={noDataDescription}
        isError={error}
        tooltipAriaLabel={stakeholderMetricsTitleContent.label}
        tooltipDescription={stakeholderMetricsTitleContent.tooltipContent(clientLabel.level01)}
      />
    ) : (
      <MetricsContainer cardMetric={card} sx={{ paddingLeft: '0px', paddingRight: '0px' }}>
        <Stack
          sx={{
            paddingLeft: theme.spacing(3),
            paddingRight: theme.spacing(3),
            wordWrap: 'break-word',
          }}
        >
          <MetricsTitle
            cardTitle={stakeholderMetricsTitleContent.cardTitle(clientLabel.level01)}
            ariaLabel={stakeholderMetricsTitleContent.label}
            tooltipContent={stakeholderMetricsTitleContent.tooltipContent(clientLabel.level01)}
          />
          {!isExpertViewEnabled && (
            <MetricsSubHeader
              subHeader={stakeholderMetricsTitleContent.subTitle(clientLabel.level01)}
            />
          )}
        </Stack>
        <Stack
          direction="row"
          sx={{
            marginTop: theme.spacing(3),
            fontSize: '12px',
            color: theme.newPalette.grey[50],
            paddingLeft: theme.spacing(3),
            paddingRight: theme.spacing(3),
          }}
        >
          <Typography
            noWrap
            sx={{
              overflow: 'hidden',
              width: 'calc(100% - 68px)',
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
            }}
          >
            {contentSubhead(clientLabel.level01)}
          </Typography>
          <Typography
            noWrap
            sx={{
              overflow: 'hidden',
              width: '64px',
              textAlign: 'right',
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
            }}
          >
            {contentSubhead2}
          </Typography>
        </Stack>

        <Stack direction={'column'}>
          {stakeholderGroupData?.map((stakeholderGroup, index) => (
            <Stack direction={'column'} key={`stakeholder-group-${stakeholderGroup?.title}`}>
              <CIDMetricsStakeholderGroupRow
                stakeholderGroup={stakeholderGroup}
                card={card}
                programIds={programIds}
              />
              {index < stakeholderGroupDataLength - 1 && (
                <Box
                  sx={{
                    marginLeft: theme.spacing(showFullDivider(index) ? 0 : 3),
                    marginRight: theme.spacing(showFullDivider(index) ? 0 : 3),
                    height: '1px',
                    backgroundColor: theme.newPalette.grey[90],
                  }}
                />
              )}
            </Stack>
          ))}
        </Stack>
        <AskCorbisButton
          metricsCard={card}
          metricsMessage={chatMetricsMessage}
          messageModalDisplay={messageModalDisplay}
          messageChatDisplay={messageChatDisplay}
          vaChatRequest={{
            query: chatMetricsMessage,
            queryCategory: VaChatCategory.STAKE_HOLDER_GROUP,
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
      sx={{ width: '100%', height: { md: '444px', lg: '428px' } }}
    />
  );
}
