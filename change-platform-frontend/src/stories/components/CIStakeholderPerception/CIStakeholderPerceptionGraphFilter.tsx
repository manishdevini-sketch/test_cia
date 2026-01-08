'use client';

// react
import { useEffect, useMemo, useState } from 'react';

// mui
import { Box, Grid, Stack, useTheme } from '@mui/material';

// components
import { CIStakeholderPerceptionGraph } from 'src/stories/components/CIStakeholderPerception';
import FilterDropdownCollection from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';
import { OverallCIRecommendation } from '@/stories/components/Card';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// type
import { DataPayloadProps, GraphName, setupDataPayload } from 'src/@types/organizationFilters';

// validators
import type {
  ProjectCIStakeholderGroupPerception as ProjectCIStakeholderGroupPerceptionType,
  ProgramCIStakeholderGroupPerception as ProgramCIStakeholderGroupPerceptionType,
  CIPerceptionDetails,
} from 'src/validator/change-impacts';
import { OrganizationOptions, OrganizationOption } from 'src/validator/organization-filters';

// static data
import {
  perceptionColors,
  ciPerceptionData,
  overallPerceptionRecommendationData,
  fadeInTimeout,
  noDataMessageChangeImpactContent,
} from 'src/_cmp_static';

// backend
import useProgramChangeImpacts from 'src/hooks/backend/useProgramChangeImpacts';

// constant
import { Perception, TabActiveLevel } from 'src/constants/changeImpact';
import { LevelType } from 'src/@types/global';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';
import { roundToZeroDecimal } from 'src/utils/utils';

interface Levels {
  name: string;
  level: TabActiveLevel;
}

interface IStakeholderPerceptionProps {
  projectId?: string;
  programId: string;
  rowGap: string | number;
  organizationOptions: OrganizationOption;
  activeLevel?: string;
  levelList?: Levels[];
  isLoading: boolean;
  isFilterLoading: boolean;
}

const CIStakeholderPerceptionGraphFilter = ({
  organizationOptions,
  projectId,
  programId,
  rowGap,
  activeLevel,
  levelList,
  isLoading,
  isFilterLoading,
}: IStakeholderPerceptionProps) => {
  const theme = useTheme();

  const [showNoData, setShowNoData] = useState(false);

  // set up full payload to default value. when changed in state, will trigger the hook to reload the endpoint with the new payload
  const [perceptionDataPayload, setperceptionDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(programId || '', LevelType.PROGRAM)
  );
  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(perceptionDataPayload);
  /*
   Stakeholder Group Perception data 
  */
  const { ciStakeholderGroupPerception } = useProgramChangeImpacts(
    programId,
    undefined,
    perceptionDataPayload
  );

  const [activeLevelTab, setActiveLevelTab] = useState<TabActiveLevel>(TabActiveLevel.Level3);

  const level = projectId
    ? ciStakeholderGroupPerception?.level4
    : ciStakeholderGroupPerception[activeLevel === activeLevelTab ? activeLevel : activeLevelTab];

  const ciStakeholderGroupPerceptionApi: CIPerceptionDetails[] = useMemo(
    () => level || [],
    [ciStakeholderGroupPerception, activeLevelTab]
  );

  const getPerceptionColor = (perceptionName: string) =>
    perceptionColors.find((pc) => pc.name === perceptionName)?.color || '';

  function ciStakeholderGroupPerceptionData(response: CIPerceptionDetails[]) {
    const extractName = (item) => item.name;
    const compareNames = (a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

    const sortedResponse = [...response].sort((a, b) => compareNames(a.name, b.name));

    const stakeholderGroupNames = sortedResponse.map(extractName);

    // initialize empty arrays
    const positives: number[] = [];
    const neutrals: number[] = [];
    const negatives: number[] = [];
    // loop over response data and fill up arrays
    sortedResponse.forEach(({ negativeCount, positiveCount, neutralCount }, index) => {
      const total = positiveCount + neutralCount + negativeCount;
      // calculate percentages and format to display number
      const normalizeNumber = (number: number) =>
        total > 0 ? parseFloat(((number / total) * 100).toFixed(2)) : 0;

      positives.push(roundToZeroDecimal(normalizeNumber(positiveCount)));
      neutrals.push(roundToZeroDecimal(normalizeNumber(neutralCount)));
      negatives.push(roundToZeroDecimal(normalizeNumber(negativeCount)));
    });
    // create series data
    const seriesData = [
      {
        name: Perception.Positive,
        data: positives,
        color: getPerceptionColor(Perception.Positive),
      },
      {
        name: Perception.Neutral,
        data: neutrals,
        color: getPerceptionColor(Perception.Neutral),
      },
      {
        name: Perception.Negative,
        data: negatives,
        color: getPerceptionColor(Perception.Negative),
      },
    ];

    return {
      perceptionOfChangeLabels: stakeholderGroupNames,
      series: seriesData,
    };
  }

  const ciStakeholderGroupPerceptionGraph = useMemo(
    () => ciStakeholderGroupPerceptionData(ciStakeholderGroupPerceptionApi),
    [ciStakeholderGroupPerceptionApi]
  );

  const handleFilterChange = (index: number) => {
    if (levelList) setActiveLevelTab(levelList[index].level);
  };

  /**
   * instead of handleOnPostAPI, update the payload in state.
   * this causes the hook to detect that the payload has changed and send out a new request
   */
  useEffect(() => {
    if (filterData) {
      setperceptionDataPayload({
        ...perceptionDataPayload,
        ...filterData,
      });
    }
  }, [filterData]);

  return (
    <Stack rowGap={rowGap}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
      >
        {isFilterLoading ? null : (
          <Box>
            <Stack direction={'row'} gap={1.25} flexWrap={'wrap'}>
              <FilterDropdownCollections
                projectId={projectId as string}
                programId={programId as string}
                sectionName={GraphName.CIPerception}
                filterMetaData={organizationOptions}
                postToServer={(data) => {
                  // updates state for filters & payload
                  setFilterData(data);
                }}
                setShowNoData={setShowNoData}
                setActiveLevel={(val: string) =>
                  setActiveLevelTab(val.replace('0', '') as TabActiveLevel)
                } // Replace 0 from the string
              />
            </Stack>
          </Box>
        )}
      </SkeletonLoading>
      <SkeletonLoading
        variant={SkeletonLoadingType.GRAPH}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
      >
        {isLoading ? null : ciStakeholderGroupPerception ? (
          <Grid
            container
            spacing={{ xl: 1.5, lg: 1.5, md: 3 }}
            alignItems="flex-end"
            justifyContent="flex-end"
          >
            <Grid item xl={9} lg={8} md={8}>
              <CIStakeholderPerceptionGraph
                chartData={{
                  labels: ciStakeholderGroupPerceptionGraph.perceptionOfChangeLabels,
                  series: ciStakeholderGroupPerceptionGraph.series,
                }}
                sx={{
                  backgroundColor: theme.newPalette.surface[96],
                  borderRadius: theme.spacing(4),
                  maxHeight: 543,
                  boxShadow: 0,
                  flexGrow: 1,
                  padding: theme.spacing(3, 3.75),
                }}
                chartProps={{
                  axisFontSize: theme.newTypography.graph.label.axis.s.fontSize,
                  axisFontColor: theme.newPalette.neutrals[30],
                  chartBackgroundColor: theme.newPalette.surface[96],
                  chartScrollThumbColor: theme.newPalette.neutrals[80],
                  maxX: 100,
                  showX: true,
                  showY: true,
                  showDataLabels: false,
                  showGridX: true,
                  showGridY: false,
                  enableVerticalScroll: false,
                  chartHeight: 450,
                  legendLocation: 'bottom',
                  legendHAlign: 'left',
                  legendOffSetX: 135,
                  xLabelSuffix: '%',
                }}
                showNoData={showNoData}
                aria-label={ciPerceptionData?.altTextChangeImpactPerception}
                activefilterIndex={
                  levelList
                    ? levelList.findIndex((item) => item.level === activeLevelTab)
                    : undefined
                }
                onFilterChange={levelList ? handleFilterChange : undefined}
                filters={levelList ? levelList.map((item) => item.name) : undefined}
              />
            </Grid>
            <Grid item xl={3} lg={4} md={4}>
              <OverallCIRecommendation
                programId={programId as string}
                projectId={projectId as string}
                title={overallPerceptionRecommendationData?.title}
                icon={overallPerceptionRecommendationData?.icon}
                iconColor={overallPerceptionRecommendationData?.iconColor}
                recommendationButtonTitle={overallPerceptionRecommendationData?.buttonTitle}
                recommendation={overallPerceptionRecommendationData?.recommendation}
                buttonSx={{
                  alignSelf: { xl: 'flex-start', lg: 'flex-end', md: 'flex-end' },
                }}
                altText={overallPerceptionRecommendationData?.altText}
                level={LevelType.PROGRAM}
              />
            </Grid>
          </Grid>
        ) : (
          <NoDataMessage
            programId={programId}
            content={noDataMessageChangeImpactContent.perception}
            isFilterDataEmpty
          />
        )}
      </SkeletonLoading>
    </Stack>
  );
};

export default CIStakeholderPerceptionGraphFilter;
