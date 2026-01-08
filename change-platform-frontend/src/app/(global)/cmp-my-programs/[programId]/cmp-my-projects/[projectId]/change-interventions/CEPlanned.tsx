'use client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// hooks
import useProjectPlannedCommunications from 'src/hooks/backend/useProjectPlannedCommunications';
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useGetPlannedCommunicationYears from 'src/hooks/backend/useGetPlannedCommunicationYears';
import useAuth from 'src/hooks/useAuth';

// components
import { BulletedListCard } from 'src/stories/components/Card';
import { OrganizationDropdownButton } from 'src/stories/components/DropdownButton';
import { PlannedCommsAndEngagement } from 'src/stories/components/PlannedCommsAndEngagement/PlannedCommsAndEngagement';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// types
import { CommsRecommendationArray } from 'src/validator/communications/commsRecommendation';
import { ProjectPlannedCommunications } from 'src/validator/communications/projectPlannedCommunications';
import { ReferenceData } from 'src/validator/referenceData';
import { LevelType } from 'src/@types/global';
import {
  GraphName,
  DataPayloadProps,
  setupDataPayload,
  PageType,
} from 'src/@types/organizationFilters';
import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';

// static
import {
  commsPlannedRecommendationData,
  contentTypeOptionsPlannedComms,
  plannedCommunicationsChartData,
  filterButton,
  fadeInTimeout,
  noCommunicationEvents,
  noDataMessageCommunicationsContent,
} from 'src/_cmp_static';

// utils
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';
import { findDefaultYear } from 'src/utils/findDefaultYear';
import { generateMonthDates } from 'src/utils/generateMonthDates';

interface PlannedCommunicationsSeries {
  [year: number]: [
    {
      data: number[];
    },
    {
      data: number[];
    },
  ];
}

const mapPlannedCommsDataToSeries = (
  supportedYears: number[],
  year: number,
  data: ProjectPlannedCommunications
) => {
  // create placeholders for the year to display option in UI
  const returnData = {};
  supportedYears.forEach((supportedYear) => {
    returnData[supportedYear] = [{ data: [] }, { data: [] }];
  });

  // before sorting, filter the list to catch months that have 0 planned or actual comms
  const filteredData = [...data].filter((p) => p.plannedComms > 0 || p.actualComms > 0);
  // if the result is an empty array, this is a no data state.
  if (filteredData.length < 1) return undefined;

  // fill data only for active year
  const sortedData = [...data].sort((a, b) => a.month - b.month);

  const plannedCommsData = sortedData.map((item) => item.plannedComms);
  const actualCommsData = sortedData.map((item) => item.actualComms);

  returnData[year] = [
    {
      data: plannedCommsData,
    },
    {
      data: actualCommsData,
    },
  ];

  return returnData;
};

const mapRecommendationsToStakeholderList = (
  commsRecommendations: CommsRecommendationArray,
  projectId: string,
  referenceData: ReferenceData | undefined
) => {
  const stakeholderList: string[] = [];
  if (!commsRecommendations) {
    return stakeholderList;
  }

  commsRecommendations.forEach((recommendation) => {
    if (recommendation.level04Groups) {
      if (projectId && referenceData?.locations) {
        const locations = destructureLocationsByLevel(referenceData.locations, 1);

        const filteredLocations = locations.filter((location) =>
          recommendation.locationIds?.includes(location?.value)
        );

        const locationNames = filteredLocations.map((location) => location.name);

        const stakeholderString = `${recommendation.level04Groups} by ${locationNames.join(', ')}`;
        stakeholderList.push(stakeholderString);
      } else {
        stakeholderList.push(recommendation.level04Groups);
      }
    }
  });

  return stakeholderList;
};

interface ICEPlannedProps {
  projectId: string;
  programId: string;
  sx?: SxProps;
}
const CEPlanned = ({ projectId, programId, sx }: ICEPlannedProps) => {
  const theme = useTheme();

  const { clientInfo } = useAuth();

  /*
   organization options requires clientId (aka clienInfo.clientUId), so that must be loaded before this component
   thus, it is passed as a prop from the parent
  */
  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      projectId,
      programId,
      pageType: PageType.Communications,
    });
  const { years, errorYears } = useGetPlannedCommunicationYears({ projectId });

  const currentYear = new Date().getFullYear();

  const supportedYears: number[] = years?.associatedCommunicationYears
    ? [...years.associatedCommunicationYears].sort((a, b) => a - b)
    : [];

  /*
    business hierarchy structure
   */
  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.Communications,
  });
  /*
   default filtering options
 */
  const [filterYear, setFilterYear] = useState<number>();
  const [filterQuarter, setFilterQuarter] = useState<string>('all quarters');
  const [filterContent, setFilterContent] = useState<string>('');
  const [filterChannel, setFilterChannel] = useState<string>('');
  // set up full payload to default value. when changed in state, will trigger the hook to reload the endpoint with the new payload
  const [CEDataPayload, setCEDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(projectId, LevelType.PROJECT)
  );

  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(CEDataPayload);

  const [showNoDataMatchCEPlanned, setShowNoDataMatchCEPlanned] = useState(false);

  /*
    state management for PlannedComms Series
  */
  const [plannedCommsSeries, setPlannedCommsSeries] = useState<
    PlannedCommunicationsSeries | undefined
  >(undefined);

  /* 
    Comms Recommendations hook for Recommendations card
  */
  const {
    isLoadingCommsRecommendations,
    isValidatingCommsRecommendations,
    commsRecommendations,
    communicationTable,
  } = useProjectCommunications(projectId);
  /*
    Planned Communications data 
  */
  const { isLoadingCEPlannedComms, plannedCommunications, errorPlannedCommunications } =
    useProjectPlannedCommunications(
      projectId,
      filterYear
        ? {
            id: CEDataPayload.id,
            level: 'PROJECT',
            month: generateMonthDates(filterYear),
            content: CEDataPayload.content,
            channel: CEDataPayload.channel,
            workstreamIds: CEDataPayload.workstreams,
            level01Ids: CEDataPayload.level01Ids || [],
            level02Ids: CEDataPayload.level02Ids || [],
            level03Ids: CEDataPayload.level03Ids || [],
            level04Ids: CEDataPayload.stakeholders,
            location1Ids: CEDataPayload.location1,
            location2Ids: CEDataPayload.location2,
            location3Ids: CEDataPayload.location3,
            businessProcessLevel1Ids: CEDataPayload.bph1,
            businessProcessLevel2Ids: CEDataPayload.bph2,
            businessProcessLevel3Ids: CEDataPayload.bph3,
          }
        : undefined
    );

  useEffect(() => {
    if (supportedYears && !filterYear) setFilterYear(findDefaultYear(currentYear, supportedYears));
  }, [supportedYears]);

  /*
   handle changing filters 
   */
  useEffect(() => {
    if (!isLoadingCEPlannedComms && plannedCommunications && filterYear) {
      const newPlannedCommsSeries = mapPlannedCommsDataToSeries(
        supportedYears,
        filterYear,
        plannedCommunications
      );

      setPlannedCommsSeries(newPlannedCommsSeries);
    } else {
      setPlannedCommsSeries(undefined);
    }
  }, [filterYear, plannedCommunications, isLoadingCEPlannedComms]);

  /**
   * instead of handleOnPostAPI, update the payload in state.
   * this causes the hook to detect that the payload has changed and send out a new request
   * this resets isLoadingCEPlannedComms to true and displays the skeleton until the new data is processed
   */
  useEffect(() => {
    if (filterYear)
      setCEDataPayload({
        ...CEDataPayload,
        ...filterData,
        year: filterYear,
        quarters: filterQuarter,
        channel: filterChannel === '' ? undefined : filterChannel,
        content: filterContent === '' ? undefined : filterContent,
      });
  }, [filterData, filterYear, filterQuarter]);

  // identify if all of the data in projectCommunications is "Descoped" status
  const isAllDescopedStatus = communicationTable?.every(
    (comm) => comm.communicationStatus === 'Descoped'
  );
  const hasPlannedComms = plannedCommunications?.some((item) => item?.plannedComms > 0) ?? false;

  return (
    <Stack id="CEPlanned" rowGap={4} sx={{ width: '100%', ...sx }}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
      >
        {errorPlannedCommunications ? (
          <NoDataMessage
            programId={programId}
            content={noDataMessageCommunicationsContent.plannedEngagements}
            isLoadingError
          />
        ) : (
          <>
            {/* display skeleton while loading filter options */}
            <SkeletonLoading
              variant={SkeletonLoadingType.SECTION_TITLE}
              crossFadeChildren
              fadeInTimeout={fadeInTimeout}
            >
              {isValidatingOrganizationOption ||
              isLoadingOrganizationOption ||
              isLoadingReferenceData ||
              isValidatingReferenceData ? null : (
                <Stack
                  direction="row"
                  gap={1.25}
                  flexWrap={'wrap'}
                  alignItems={'center'}
                  sx={{ width: '100%', marginBottom: 4 }}
                >
                  <OrganizationDropdownButton
                    title="Content type"
                    filterOptions={contentTypeOptionsPlannedComms}
                    dropdownElementTitle=""
                    buttonText={filterButton}
                    buttonSx={{ backgroundColor: theme.palette.cmp.greyShades[200] }}
                    elementSx={{ backgroundColor: theme.palette.cmp.greyShades[200] }}
                    handleButtonClick={(checked) => {
                      setFilterChannel(checked.channels.join());
                      setFilterContent(checked.contents.join());
                      setFilterData(CEDataPayload);
                    }}
                    closeAfterSubmit
                    showCount
                  />
                  <FilterDropdownCollections
                    projectId={projectId}
                    sectionName={GraphName.CEPlanned}
                    filterMetaData={organizationOption}
                    postToServer={(data) => {
                      // updates state for filters & payload
                      setFilterChannel(filterChannel);
                      setFilterContent(filterContent);
                      setFilterData(data);
                    }}
                    setShowNoData={setShowNoDataMatchCEPlanned}
                  />
                </Stack>
              )}
            </SkeletonLoading>

            {/* display skeleton while loading planned communications, switch to NoDataBox if no data is returned */}
            <SkeletonLoading
              variant={SkeletonLoadingType.GRAPH}
              crossFadeChildren
              fadeInTimeout={fadeInTimeout}
              // sx={{ height: { md: 717, lg: 717 } }}
            >
              {
                /* if loading, display skeleton by returning null */ /* after loading, if the result contains no data, display No Data view */
                !filterYear || errorYears ? (
                  <Box
                    py={showNoDataMatchCEPlanned ? 5 : 4}
                    pl={showNoDataMatchCEPlanned ? 5 : 12}
                    pr={showNoDataMatchCEPlanned ? 5 : 4}
                    sx={{
                      background: theme.newPalette.surface[96],
                      borderRadius: theme.spacing(4),
                      height: '717px',
                      width: '100%',
                    }}
                  >
                    <Typography>{noCommunicationEvents}</Typography>
                  </Box>
                ) : isLoadingCEPlannedComms ? null : plannedCommsSeries ? (
                  /* data loaded, display graph component */
                  <PlannedCommsAndEngagement
                    key={`${projectId}-${filterYear}-${plannedCommsSeries?.[filterYear].length}`}
                    chartData={{
                      title: plannedCommunicationsChartData?.title || '',
                      labels: plannedCommunicationsChartData?.labels || [],
                      series: plannedCommsSeries || [],
                    }}
                    initialYear={filterYear}
                    onChangeYear={(year: number) => {
                      setFilterYear(year);
                    }}
                    onChangeFilterQuarter={(quarter: string) => {
                      setFilterQuarter(quarter);
                    }}
                    chartProps={{
                      axisFontSize: '10px',
                      maxX: 100,
                      showX: true,
                      showY: true,
                      showDataLabels: false,
                      showGridX: false,
                      showGridY: false,
                      enableVerticalScroll: true,
                      chartHeight: 509,
                      xLabelSuffix: '',
                    }}
                    showNoDataMatch={showNoDataMatchCEPlanned}
                    showNoData={!plannedCommsSeries}
                    supportedYears={supportedYears}
                    hasPlannedComms={hasPlannedComms}
                  />
                ) : (
                  <NoDataMessage
                    content={noDataMessageCommunicationsContent.plannedEngagements}
                    isFilterDataEmpty
                  />
                )
              }
            </SkeletonLoading>
            {/* recommendation card */}
            <Stack display="flex" alignSelf="flex-start" sx={{ width: '541px', marginTop: 4.125 }}>
              <SkeletonLoading
                variant={SkeletonLoadingType.SIMPLE_CARD}
                crossFadeChildren
                fadeInTimeout={fadeInTimeout}
                sx={{
                  width: '100%',
                  height: 365,
                }}
              >
                {isLoadingReferenceData ||
                isValidatingReferenceData ||
                isLoadingCommsRecommendations ||
                isValidatingCommsRecommendations ? null : (
                  <BulletedListCard
                    title={commsPlannedRecommendationData.title}
                    subtitle={commsPlannedRecommendationData.subtitle}
                    icon={commsPlannedRecommendationData.icon}
                    iconColor={commsPlannedRecommendationData.iconColor}
                    actionText={commsPlannedRecommendationData.actionText}
                    listData={
                      !commsRecommendations
                        ? []
                        : mapRecommendationsToStakeholderList(
                            commsRecommendations,
                            projectId,
                            referenceData
                          )
                    }
                    cardWidth="541px"
                  />
                )}
              </SkeletonLoading>
            </Stack>
          </>
        )}
      </SkeletonLoading>
    </Stack>
  );
};

export default CEPlanned;
