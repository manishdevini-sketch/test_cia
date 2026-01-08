'use client';

// react
import { useEffect, useMemo, useState } from 'react';

// mui
import { Box, Fade, Grid, Stack, SxProps, useTheme } from '@mui/material';

// components
import { CIStakeholderPerceptionGraph } from 'src/stories/components/CIStakeholderPerception';
import { SectionTitle } from '@/stories/components/SectionTitle';
import StakeholderPerceptionInformationButton from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-stakeholder-perception)/StakeholderPerceptionInformationButton';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import FilterDropdownCollection from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';
import { OverallCIRecommendation } from '@/stories/components/Card';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// type
import { type CIPerceptionDetails } from 'src/validator/change-impacts';
import { OrganizationOptions, OrganizationOption } from 'src/validator/organization-filters';
import { DataPayloadProps, GraphName, setupDataPayload } from 'src/@types/organizationFilters';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { LevelType } from 'src/@types/global';

// static data
import {
  perceptionColors,
  ciPerceptionData,
  fadeInTimeout,
  overallPerceptionRecommendationData,
  noDataMessageChangeImpactContent,
} from 'src/_cmp_static';

// backend
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useClientLabel from 'src/hooks/backend/useClientLabel';

// constants
import { TabActiveLevel } from 'src/constants/changeImpact';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';


interface Props {
  showContent: boolean;
  projectId: string;
  programId: string;
  rowGap: string | number;
  isLoading: boolean;
  organizationOptions: OrganizationOption;
  hideDescription: boolean;
  sx?: SxProps;
  isFilterLoading: boolean;
}

enum Perception {
  Positive = 'Positive',
  Neutral = 'Neutral',
  Negative = 'Negative',
}

export const CIStakeholderGroupPerception = ({
  organizationOptions,
  showContent,
  projectId,
  programId,
  rowGap,
  isLoading,
  hideDescription,
  sx,
  isFilterLoading,
}: Props) => {
  const theme = useTheme();
  const [showNoData, setShowNoData] = useState(false);

  // set up full payload to default value. when changed in state, will trigger the hook to reload the endpoint with the new payload
  const [perceptionDataPayload, setperceptionDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(projectId, LevelType.PROJECT)
  );
  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(perceptionDataPayload);

  /*
   Stakeholder Group Perception data 
  */
  const { ciStakeholderGroupPerception } = useProjectChangeImpacts(
    projectId,
    undefined,
    undefined,
    perceptionDataPayload
  );

  const [activeLevelTab, setActiveLevelTab] = useState<TabActiveLevel>(TabActiveLevel.level4);

  const levelData = ciStakeholderGroupPerception?.[activeLevelTab];

  const { clientLabel } = useClientLabel();

  const projectLevelList = [
    { name: clientLabel.level01, level: TabActiveLevel.Level1 },
    { name: clientLabel.level02, level: TabActiveLevel.Level2 },
    { name: clientLabel.level03, level: TabActiveLevel.Level3 },
    { name: clientLabel.level04, level: TabActiveLevel.level4 },
  ];

  const ciStakeholderGroupPerceptionApi: CIPerceptionDetails[] = useMemo(
    () => levelData || [],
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
    sortedResponse.forEach(({ negativeCount, positiveCount, neutralCount }) => {
      const total = positiveCount + neutralCount + negativeCount;
      // calculate percentages and format to display number
      const normalizeNumber = (number: number) =>
        total > 0 ? parseFloat(((number / total) * 100).toFixed(2)) : 0;
      positives.push(normalizeNumber(positiveCount));
      neutrals.push(normalizeNumber(neutralCount));
      negatives.push(normalizeNumber(negativeCount));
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
    if (projectLevelList) setActiveLevelTab(projectLevelList[index].level);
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
    <Fade in={showContent} unmountOnExit>
      <Stack id="CIStakeholder" rowGap={rowGap} sx={sx}>
        <SectionTitle
          title={ciPerceptionData?.title}
          subtitle={ciPerceptionData?.subTitle}
          tooltip={<StakeholderPerceptionInformationButton />}
          hideDescription={hideDescription}
        />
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
                    projectId={projectId}
                    sectionName={GraphName.CIPerception}
                    filterMetaData={organizationOptions}
                    postToServer={(data) => {
                      // updates state for filters & payload
                      setFilterData(data);
                    }}
                    setShowNoData={setShowNoData}
                    setActiveLevel={(val: string) =>
                      setActiveLevelTab(val.replace('0', '') as TabActiveLevel)
                    }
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
                spacing={{ xl: 1.5, lg: 1.5, md: 1.5 }}
                columns={{ xl: 12, lg: 12, md: 12 }}
                alignItems="flex-end"
                justifyContent="flex-end"
              >
                <Grid item xl={9} lg={9} md={8}>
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
                      axisFontSize: theme.typography.surfaceTextExtraSmall.fontSize,
                      axisFontColor: theme.palette.grey[450],
                      chartBackgroundColor: theme.palette.grey[75],
                      chartScrollThumbColor: theme.palette.grey[1100],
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
                      projectLevelList
                        ? projectLevelList.findIndex((item) => item.level === activeLevelTab)
                        : undefined
                    }
                    onFilterChange={projectLevelList ? handleFilterChange : undefined}
                    filters={
                      projectLevelList ? projectLevelList.map((item) => item.name) : undefined
                    }
                  />
                </Grid>
                <Grid item xl={3} lg={3} md={4}>
                  <OverallCIRecommendation
                    programId={programId}
                    projectId={projectId}
                    title={overallPerceptionRecommendationData?.title}
                    icon={overallPerceptionRecommendationData?.icon}
                    iconColor={overallPerceptionRecommendationData?.iconColor}
                    recommendationButtonTitle={overallPerceptionRecommendationData?.buttonTitle}
                    recommendation={overallPerceptionRecommendationData?.recommendation}
                    buttonSx={{
                      alignSelf: { xl: 'flex-start', lg: 'flex-end', md: 'flex-end' },
                    }}
                    altText={overallPerceptionRecommendationData?.altText}
                  />
                </Grid>
              </Grid>
            ) : (
              <NoDataMessage
                content={noDataMessageChangeImpactContent.perception}
                isFilterDataEmpty
              />
            )}
          </SkeletonLoading>
        </Stack>
      </Stack>
    </Fade>
  );
};
