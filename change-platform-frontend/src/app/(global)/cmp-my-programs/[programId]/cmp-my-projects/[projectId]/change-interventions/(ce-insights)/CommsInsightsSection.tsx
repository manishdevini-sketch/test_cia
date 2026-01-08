// mui
import { Grid, Stack, SxProps, useTheme } from '@mui/material';
import DOMPurify from 'dompurify';

// static
import { fadeInTimeout, programCEInsight, projectCEInsight } from 'src/_cmp_static';
import CommsInsightsCard from '@/stories/components/Card/CommsInsightsCard';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { useState } from 'react';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from '@/stories/components/SkeletonLoading/SkeletonLoading';
import NoProjectData from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/NoProjectData';

interface Props {
  rowGap: string | number;
  isLoading?: boolean;
  sx?: SxProps;
  isCommunicationsDataEmpty: boolean;
  handleExploreMore: (index, label) => void;
  id: string;
  level: string;
  programId: string;
  projectId?: string;
  isProgramLevel?: boolean;
  isOverview?: boolean;
}

export const CommsInsightsSection = ({
  rowGap,
  isLoading,
  sx,
  id,
  level,
  isCommunicationsDataEmpty,
  handleExploreMore,
  programId,
  projectId,
  isProgramLevel,
  isOverview,
}: Props) => {
  const theme = useTheme();
  const {
    commsInsightsDelayed,
    commsInsightsCompleted,
    commsInsightsUpcoming,
    errorCommsInsightsCompleted,
    errorCommsInsightsDelayed,
    errorCommsInsightsUpcoming,
  } = useSelector((state: TRootState) => state.communication);
  const [selectedOptions, setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
  });
  const getDerivedLoadingState = (label: string) =>
    isLoading ||
    !{
      Delayed: commsInsightsDelayed,
      Upcoming: commsInsightsUpcoming,
      Completed: commsInsightsCompleted,
    }[label];

  const getCardData = (label: string, isExplore: boolean) => ({
    count: {
      Delayed: commsInsightsDelayed?.delayedCommunication?.communicationCount || 0,
      Upcoming: commsInsightsUpcoming?.upcomingCommunication?.communicationCount || 0,
      Completed: commsInsightsCompleted?.completedCommunication?.communicationCount || 0,
    }[label],
    list: {
      Delayed:
        commsInsightsDelayed?.delayedCommunication?.data.slice(0, isExplore ? undefined : 5) || [],
      Upcoming:
        commsInsightsUpcoming?.upcomingCommunication?.data.slice(0, isExplore ? undefined : 5) ||
        [],
      Completed:
        commsInsightsCompleted?.completedCommunication?.data.slice(0, isExplore ? undefined : 5) ||
        [],
    }[label],
    error: {
      Delayed: errorCommsInsightsDelayed?.length > 0,
      Upcoming: errorCommsInsightsUpcoming?.length > 0,
      Completed: errorCommsInsightsCompleted?.length > 0,
    }[label],
  });

  const handleExploreMoreWithData = (label: string, index: number) => {
    const cardData = getCardData(label, true);
    const list = cardData?.list?.map((item) => item.commsId) || [];

    if (index >= 0 && index < list.length) {
      handleExploreMore([list[index]], label);
    } else {
      handleExploreMore(list, label);
    }
  };

  const CEInsights = level === 'PROJECT' ? projectCEInsight : programCEInsight;

  const isCommsInsightsDataEmpty =
    !commsInsightsDelayed?.delayedCommunication &&
    !commsInsightsCompleted?.completedCommunication &&
    !commsInsightsUpcoming?.upcomingCommunication;

  const getToolTipInfo = (toolTipInfo: string) => (
    <div
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(typeof toolTipInfo === 'string' ? toolTipInfo : ''),
      }}
    />
  );
  const commsCardSection =
    isCommunicationsDataEmpty && !isProgramLevel && !isOverview ? (
      <NoProjectData
        programId={programId}
        projectId={projectId || ''}
        page={'change interventions'}
      />
    ) : (
      <Grid 
      container 
      spacing={1.25} 
      sx={{ 
        padding: theme.spacing(5, 0),
        backgroundColor: '#F5F5F5',
        boxShadow: '0 0 0 100vmax #F5F5F5',
        clipPath: 'inset(0 -100vmax)',
        }}
        >
        {CEInsights?.cardData.map((card, index) => {
          const { label } = card;
          const { count, list, error } = getCardData(label, false);

          return (
            <Grid item xs={4} key={index}>
              <CommsInsightsCard
                isLoading={getDerivedLoadingState(label)}
                label={label}
                count={count}
                showTimeHorizon={card.showTimeHorizon}
                insightTimeHorizon={card.insightTimeHorizon}
                column={card.column}
                subColumn={card.subColumn}
                toolTipInfo={getToolTipInfo(card.toolTipInfo)}
                toolTipTitle={card.toolTipTitle}
                handleExploreMore={(row) => handleExploreMoreWithData(label, row)}
                error={error}
                isCommunicationsDataEmpty={isCommunicationsDataEmpty && isCommsInsightsDataEmpty}
                NoDataText={card.NoDataText}
                selectedOption={selectedOptions[label.toLowerCase()]}
                handleSelectOnSelect={(value) =>
                  setSelectedOptions((prev) => ({ ...prev, [label.toLowerCase()]: value }))
                }
                cardList={list || []}
                sx={{ height: '448px', minHeight: '411px' }}
                id={id}
                level={level}
              />
            </Grid>
          );
        })}
      </Grid>
    );

  return (
    <Stack rowGap={rowGap} sx={sx}>
      <SkeletonLoading
        variant={SkeletonLoadingType.CEINSIGHTS}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ width: '100%' }}
      >
        {!commsInsightsDelayed && !commsInsightsCompleted && !commsInsightsUpcoming
          ? null
          : commsCardSection}
      </SkeletonLoading>
    </Stack>
  );
};
