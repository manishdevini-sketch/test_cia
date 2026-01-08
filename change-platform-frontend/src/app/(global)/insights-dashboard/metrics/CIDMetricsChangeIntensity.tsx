'use client';

// react
import { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// lib
import { format } from 'date-fns';

// @mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// components
import CIDMetricsChangeIntensityChart from '@/app/(global)/insights-dashboard/metrics/CIDMetricsChangeIntensityChart';
import { CIDMetricsChangeIntensityRow } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsChangeIntensityRow';
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsSubHeader } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsSubHeader';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';

// custom hooks
import useChangeIntensity from 'src/hooks/backend/useChangeIntensity';
import useAuth from 'src/hooks/useAuth';
import { useFullDivider } from 'src/hooks/useFullDivider';
import useRoles from 'src/hooks/useRoles';

// redux
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';

// mock
import {
  chatMetricsMessage,
  description,
  infoDescription,
  infoTitle,
  messageChatDisplay,
  messageModalDisplay,
  noDataDescription,
  peakChange,
  tableNextMonth,
  tableOverall,
  tableRowMonth,
  tableTitle,
  title,
  infoSupportDescription,
} from 'src/_cmp_static/_metrics_panel/_change_intensity';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

interface CIDMetricsChangeIntensityProps {
  programIds: string[];
}

export function CIDMetricsChangeIntensity({ programIds }: CIDMetricsChangeIntensityProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));
  const { showFullDivider } = useFullDivider();
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const clientLabel = useSelector((state: TRootState) => state.clientLabel.clientLabel);
  const isExpertViewEnabled = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const card = cardMetrics[2];

  const { response: changeIntensityData, error } = useChangeIntensity({
    futurePeriods: 3,
    pastPeriods: 2,
    periodType: 'month',
  });

  const hasNoChartData =
    !changeIntensityData ||
    !changeIntensityData.period ||
    changeIntensityData?.period?.filter((per) => per.averageChangeIntensity)?.length === 0;

  function getFormattedMonth(d) {
    return d ? format(new Date(`${d}T00:00:00`), 'LLL') : '';
  }

  function getFormattedYear(d) {
    return d ? format(new Date(`${d}T00:00:00`), 'yy') : '';
  }

  // move this to a useEffect and useState to save on performance, once we are pulling from services
  const currentMonthImpacted = changeIntensityData?.mostImpactedStakeholderGroupCurrentMonth;
  const nextMonthImpacted = changeIntensityData?.mostImpactedStakeholderGroupNextMonth;
  const mostImpactedStakeholderGroupOverallToDate =
    changeIntensityData?.mostImpactedStakeholderGroupOverallToDate;

  const formattedPeakMonth = getFormattedMonth(changeIntensityData?.peakPeriod?.periodStartDate);
  const peakPeriod = `${formattedPeakMonth}${formattedPeakMonth !== 'May' ? '.' : ''} '${getFormattedYear(changeIntensityData?.peakPeriod?.periodStartDate)}`;

  return changeIntensityData || error ? (
    error || (changeIntensityData && changeIntensityData.period.length < 1) ? (
      <CIDMetricsNoData
        card={card}
        title={title}
        noDataDescription={noDataDescription}
        isError={error}
        tooltipAriaLabel={infoTitle}
        tooltipDescription={infoSupportDescription(clientLabel.level01)}
      />
    ) : (
      <MetricsContainer cardMetric={card} sx={{ paddingLeft: '0px', paddingRight: '0px' }}>
        <Stack
          direction="column"
          sx={{
            maxWidth: '100%',
            paddingLeft: theme.spacing(3),
            paddingRight: theme.spacing(3),
          }}
        >
          <MetricsTitle
            cardTitle={title}
            ariaLabel={infoTitle}
            tooltipContent={infoSupportDescription(clientLabel.level01)}
          />
          {!isExpertViewEnabled && <MetricsSubHeader subHeader={description} />}
          {!hasNoChartData && (
            <CIDMetricsChangeIntensityChart
              changeIntensityData={changeIntensityData}
              inChatVisualization={false}
            />
          )}
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              paddingBottom: '5px',
              marginTop: hasNoChartData ? '24px' : '0',
              wordWrap: 'break-word',
            }}
          >
            {tableTitle(clientLabel.level01)}
          </Typography>
        </Stack>
        <Stack sx={{ padding: 0, margin: 0 }}>
          <CIDMetricsChangeIntensityRow
            label={tableRowMonth}
            shg={currentMonthImpacted || { name: '', id: '' }}
            card={card}
            programIds={programIds}
          />

          <Box
            sx={{
              marginLeft: theme.spacing(showFullDivider(0) ? 0 : 3),
              marginRight: theme.spacing(showFullDivider(0) ? 0 : 3),
              height: '1px',
              backgroundColor: theme.palette.grey[1550],
            }}
          />

          <CIDMetricsChangeIntensityRow
            label={tableNextMonth}
            shg={nextMonthImpacted || { name: '', id: '' }}
            card={card}
            programIds={programIds}
          />

          <Box
            sx={{
              marginLeft: theme.spacing(showFullDivider(1) ? 0 : 3),
              marginRight: theme.spacing(showFullDivider(1) ? 0 : 3),
              height: '1px',
              backgroundColor: theme.palette.grey[1550],
            }}
          />

          <CIDMetricsChangeIntensityRow
            label={tableOverall}
            shg={mostImpactedStakeholderGroupOverallToDate || { name: '', id: '' }}
            card={card}
            programIds={programIds}
          />
        </Stack>
        <Stack
          sx={{
            maxWidth: '100%',
            paddingLeft: theme.spacing(3),
            paddingRight: theme.spacing(3),
          }}
        >
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              paddingTop: '10px',
              marginBottom: '4px',
            }}
          >
            {peakChange}
          </Typography>
          <Typography
            sx={{
              ...theme.typography.labelSMedium,
              color: theme.palette.cmp.text20Primary,
            }}
          >
            {peakPeriod}
          </Typography>
        </Stack>

        <AskCorbisButton
          metricsCard={card}
          metricsMessage={chatMetricsMessage}
          messageModalDisplay={messageModalDisplay}
          messageChatDisplay={messageChatDisplay}
          vaChatRequest={{
            queryCategory: VaChatCategory.CHANGE_INTENSITY,
            query: chatMetricsMessage,
            accessDimension: VaChatAccessDimension.ENTERPRISE,
            futurePeriods: 9,
            pastPeriods: 2,
          }}
          chatEnabled={chatEnabled}
        />
      </MetricsContainer>
    )
  ) : (
    <SkeletonLoading
      variant={SkeletonLoadingType.SIMPLE_CARD}
      sx={{ width: '100%', height: { md: '604px', lg: '589px' } }}
    />
  );
}
