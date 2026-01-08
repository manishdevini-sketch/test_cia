'use client';

// react
import { useState } from 'react';

// mui
import { CardContent, Grid, Stack, Card, useTheme, Box } from '@mui/material';

// components
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import NoProjectData from '@/[programId]/cmp-my-projects/[projectId]/NoProjectData';
import { options } from '@/stories/components/InsightCard/InsightCard.data';
import { InsightCard } from '@/stories/components/InsightCard';

// static
import { noData, fadeInTimeout, programStakeholderInsightsStatic } from 'src/_cmp_static';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// types
import { LevelType } from 'src/@types/global';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import useProgram from 'src/hooks/backend/useProgram';
import useContactSupport from 'src/hooks/useContactSupport';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import { dispatch } from 'src/redux/store';
import { setStakeholderGroupAtRisk } from 'src/redux/slices/communication';
import { useRouter } from 'next/navigation';
import { PATH_PAGE } from 'src/routes/paths';

interface StakeholderInsightsProps {
  programId: string;
  isLoadingStakeholderInsights: boolean;
  isValidatingStakeholderInsights: boolean;
  isStakeholderDataEmpty: boolean;
  handleExploreMore: (index) => void;
  isProgramLevel: boolean;
}

function StakeholderInsightsSection({
  programId,
  isLoadingStakeholderInsights,
  isValidatingStakeholderInsights,
  isStakeholderDataEmpty,
  handleExploreMore,
  isProgramLevel,
}: StakeholderInsightsProps) {
  const theme = useTheme();
  const { clientLabel } = useClientLabel();
  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const [selectedOptions, setSelectedOptions] = useState({
    needsAttention: ['This month'],
    mostImpacted: ['This month'],
  });

  const {
    programStakeholderInsightsNeedsAttention,
    programStakeholderInsightsMostImpact,
    errorProgramStakeholderInsightsMostImpact,
    errorProgramStakeholderInsightsNeedsAttention,
  } = useSelector((state: TRootState) => state.stakeholder);
  const router = useRouter();
  const { program } = useProgram(programId);
  const programName = program ? program.title : '';
  const { projects } = useProjects(programId);

  const level03 = useSelector((state: TRootState) => state.clientLabel.clientLabel.level03);

  const getCardData = (label: string) => ({
    list: {
      needsAttention: programStakeholderInsightsNeedsAttention?.needsAttention,
      mostImpacted: programStakeholderInsightsMostImpact?.mostImpacted,
    }[label],
    error: {
      needsAttention: errorProgramStakeholderInsightsNeedsAttention?.length > 0,
      mostImpacted: errorProgramStakeholderInsightsMostImpact?.length > 0,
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
        router.push(
          `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.changeImpactsAnalysis}#ciSummary`
        );
      }
    } else if (index >= 0 && index < list.length) {
      handleExploreMore([list[index]]);
    } else {
      handleExploreMore(list);
    }
  };

  const { handleEmailClick } = useContactSupport();

  const isStakholderData = programStakeholderInsightsStatic.cardData.some((card) => {
    const { label } = card;
    const { list } = getCardData(label);
    return Array.isArray(list) && list.length > 1;
  });

  const programStakeholderInsightsSection =
    isStakeholderDataEmpty && !isProgramLevel ? (
      <NoProjectData programId={programId} projectId={''} page={'stakeholder analysis'} />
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
          {programStakeholderInsightsStatic?.cardData.map((card, index) => {
            const {
              label,
              title,
              tooltipText,
              tooltipHeader,
              noDataText,
              tooltiplist1,
              tooltiplist2,
              tooltiplist3,
              tooltipspan,
              tooltipTextfooter,
              tooltipsub,
            } = card;
            const { list, error } = getCardData(label);
            const insightData = list?.[0] && {
              id: list[0].id || '',
              title,
              subBusinessAreaName: `(${clientLabel.level03})`,
              subHeader: list[0].name,
              subtitle: `${list[0].estimateNoOfEmployees} employees across ${projects.length} projects in the ${programName} program`,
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
                  estimateNoOfEmployees: `${subItem.estimateNoOfEmployees} employees across ${projects.length} projects in the ${programName} program`,
                })),
              },
            };
            return (
              <Card
                sx={{
                  width: '650px',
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
                    width: '650px',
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
                      level={LevelType.PROGRAM}
                      label={label}
                      id={programId}
                      options={options}
                      selectedOptions={selectedOptions[label.toLowerCase()] || ['This month']}
                      handleSelectOnSelect={(value) =>
                        setSelectedOptions((prev) => ({ ...prev, [label.toLowerCase()]: value }))
                      }
                      sx={{ backgroundColor: '#FFFFFF' }}
                      link="/"
                      isSkeletonLoading={
                        isLoadingStakeholderInsights || isValidatingStakeholderInsights
                      }
                      tooltipHeader={tooltipHeader}
                      tooltipText={
                        <>
                          {tooltipText(level03)}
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
                              {label === 'mostImpacted' && <span>{`mapped to ${level03}`}</span>}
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
                      isError={error || isStakeholderDataEmpty}
                      handleExploreMore={(row) => handleExploreMoreWithData(label, row)}
                      noData={noDataText}
                      isStakholderData={isStakholderData}
                      isStakeholderDataEmpty={isStakeholderDataEmpty}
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
    <Stack id="StakeholderInsightsSection" sx={{ rowGap: theme.spacing(4) }}>
      <SkeletonLoading
        variant={SkeletonLoadingType.CARDS}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ width: '100%' }}
      >
        {isLoadingStakeholderInsights &&
        isValidatingStakeholderInsights &&
        !programStakeholderInsightsNeedsAttention &&
        !programStakeholderInsightsMostImpact
          ? null
          : programStakeholderInsightsSection}
      </SkeletonLoading>
    </Stack>
  );
}

export default StakeholderInsightsSection;
