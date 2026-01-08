'use client';

// react
import { useState } from 'react';

// mui
import { CardContent, Grid, Stack, SxProps, Card, useTheme } from '@mui/material';

// components
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import NoProjectData from '@/[programId]/cmp-my-projects/[projectId]/NoProjectData';
import { options } from '@/stories/components/InsightCard/InsightCard.data';
import { InsightCard } from '@/stories/components/InsightCard';

// static
import { projectStakeholderInsightsStatic, fadeInTimeout } from 'src/_cmp_static';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// ttypes
import { LevelType } from 'src/@types/global';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import useContactSupport from 'src/hooks/useContactSupport';
import { dispatch } from 'src/redux/store';
import { setStakeholderGroupAtRisk } from 'src/redux/slices/communication';
import { useRouter } from 'next/navigation';
import { PATH_PAGE } from 'src/routes/paths';

interface Props {
  projectId: string;
  programId: string;
  rowGap: string | number;
  isLoading: boolean;
  isStakeholderDataEmpty: boolean;
  sx?: SxProps;
  handleExploreMore: (index, label) => void;
}

export const StakeholderProjectInsights = ({
  projectId,
  programId,
  rowGap,
  isLoading,
  isStakeholderDataEmpty,
  sx,
  handleExploreMore,
}: Props) => {
  const theme = useTheme();

  const [selectedOptions, setSelectedOptions] = useState({
    needsAttention: ['This month'],
    mostImpacted: ['This month'],
  });

  const {
    projectStakeholderInsightsNeedsAttention,
    projectStakeholderInsightsMostImpact,
    errorProjectStakeholderInsightsMostImpact,
    errorProjectStakeholderInsightsNeedsAttention,
  } = useSelector((state: TRootState) => state.stakeholder);

  const level04 = useSelector((state: TRootState) => state.clientLabel.clientLabel.level04);
  const router = useRouter();
  const { projects } = useProjects(programId);

  const projectData = projects?.find((item) => item.id === projectId);
  const projectName = projectData ? projectData.title : '';

  const getCardData = (label: string) => ({
    list: {
      needsAttention: projectStakeholderInsightsNeedsAttention?.needsAttention,
      mostImpacted: projectStakeholderInsightsMostImpact?.mostImpacted,
    }[label],
    error: {
      needsAttention: errorProjectStakeholderInsightsNeedsAttention?.length > 0,
      mostImpacted: errorProjectStakeholderInsightsMostImpact?.length > 0,
    }[label],
  });

  const handlemostimpacteddataClicked = (value) => {
    dispatch(setStakeholderGroupAtRisk(value));
  };
  const handleExploreMoreWithData = (label: string, index: number) => {
    const cardData = getCardData(label);
    const list = cardData?.list?.map((item) => item.name) || [];
    if (label === 'mostImpacted') {
      if (cardData?.list) {
        const ids = cardData.list.map((item) => item.id);
        handlemostimpacteddataClicked(ids);

        const link = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}#ciSummary`;

        router.push(link);
      }
    } else if (index >= 0 && index < list.length) {
      handleExploreMore([list[index]], label);
    } else {
      handleExploreMore(list, label);
    }
  };

  const { handleEmailClick } = useContactSupport();

  const projectStakeholderInsightsSection = isStakeholderDataEmpty ? (
    <NoProjectData
      projectId={projectId}
      programId={programId}
      page={'stakeholder analysis'}
      isStakeholderDataEmpty={isStakeholderDataEmpty}
    />
  ) : (
    <Grid container spacing={2} mt={0}>
      <Stack
        direction="row"
        columnGap={1.25}
        sx={{
          padding: theme.spacing(5, 0),
          backgroundColor: '#F5F5F5',
          boxShadow: '0 0 0 100vmax #F5F5F5',
          clipPath: 'inset(0 -100vmax)',
        }}
      >
        {projectStakeholderInsightsStatic?.cardData.map((card, index) => {
          const {
            label,
            title,
            tooltipText,
            tooltipHeader,
            noDataText,
            tooltiplist1,
            tooltiplist2,
            tooltiplist3,
            tooltipTextfooter,
            tooltipspan,
            tooltipsub,
          } = card;
          const { list, error } = getCardData(label);
          const insightData = list?.[0] && {
            id: list[0].id || '',
            title,
            subBusinessAreaName: `(${level04})`,
            subHeader: list[0].name,
            subtitle: `${list[0].estimateNoOfEmployees} employees in the ${projectName} project`,
            data: {
              impactLevel: list[0].impactLevel,
              averageScore: list[0].impactScore,
              numOfImpacts: list[0].totalCi,
              numOfPlannedComms: list[0].totalComm,
              influence: list[0].influence,
              involvement: list[0].involvement,
              perception: list[0].perception,
              mostImpactedSubcategory: list[0].mostImpactedSubCategory,
              tableData: list.slice(1, 5).map((subItem) => ({
                id: subItem.id || '',
                title: subItem.name,
                impactLevel: subItem.impactLevel,
                averageScore: subItem.impactScore || 0,
                numOfImpacts: subItem.totalCi?.toString() || '0',
                numOfPlannedComms: subItem.totalComm?.toString() || '',
                influence: subItem.influence,
                involvement: subItem.involvement,
                perception: subItem.perception,
                mostImpactedSubcategory: subItem.mostImpactedSubCategory,
                estimateNoOfEmployees: `${subItem.estimateNoOfEmployees} employees in the ${projectName} project`,
              })),
            },
          };
          return (
            <Card
              sx={{
                width: 'auto',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: 'auto',
                minHeight: 'auto',
              }}
              key={index}
            >
              <CardContent
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: theme.spacing(3),
                  padding: theme.spacing(3, 4),
                  flexGrow: 1,
                  justifyContent: 'space-between',
                }}
              >
                <Grid item xs={8} key={index}>
                  <InsightCard
                    key={0}
                    insight={insightData || undefined}
                    level={LevelType.PROJECT}
                    label={label}
                    id={projectId}
                    options={options}
                    selectedOptions={selectedOptions[label.toLowerCase()] || ['This month']}
                    handleSelectOnSelect={(value) =>
                      setSelectedOptions((prev) => ({ ...prev, [label.toLowerCase()]: value }))
                    }
                    sx={{ backgroundColor: '#FFFFFF' }}
                    link="/"
                    isSkeletonLoading={isLoading}
                    tooltipHeader={tooltipHeader}
                    tooltipText={
                      <>
                        {tooltipText(level04)}
                        <br />
                        <br />
                        {tooltipsub}
                        <br />
                        <br />
                        <ul style={{ marginLeft: '1rem' }}>
                          <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                            {tooltiplist1}
                          </li>
                          <li style={{ marginBottom: '4px' }}>
                            <strong>{tooltiplist2}</strong>{' '}
                            {label === 'mostImpacted' && <span>{`mapped to ${level04}`}</span>}
                          </li>
                          <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                            {tooltiplist3}
                          </li>
                        </ul>
                        <br />
                        {tooltipTextfooter}
                      </>
                    }
                    errorTitle={title}
                    isError={error}
                    handleExploreMore={(row) => handleExploreMoreWithData(label, row)}
                    noData={noDataText}
                    handleEmailClick={handleEmailClick}
                  />
                </Grid>
              </CardContent>
            </Card>
          );
        })}
      </Stack>
    </Grid>
  );

  return (
    <Stack rowGap={rowGap} sx={sx}>
      {/* Stakeholder Project Insights */}
      <SkeletonLoading
        variant={SkeletonLoadingType.SGINSIGHTS}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{
          width: '100%',
        }}
      >
        {isLoading &&
        !projectStakeholderInsightsNeedsAttention &&
        !projectStakeholderInsightsMostImpact
          ? null
          : projectStakeholderInsightsSection}
      </SkeletonLoading>
    </Stack>
  );
};
