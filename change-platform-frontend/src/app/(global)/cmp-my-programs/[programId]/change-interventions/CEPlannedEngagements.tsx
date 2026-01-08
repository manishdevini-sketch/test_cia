'use client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// hooks
import useProgramPlannedCommunications from 'src/hooks/backend/useProgramPlannedCommunications';
import useProgramCommunications from 'src/hooks/backend/useProgramCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useGetPlannedCommunicationYears from 'src/hooks/backend/useGetPlannedCommunicationYears';
import useAuth from 'src/hooks/useAuth';

// components
import { BulletedListCard } from 'src/stories/components/Card';
import { OrganizationDropdownButton } from 'src/stories/components/DropdownButton';
import { PlannedCommsAndEngagement } from 'src/stories/components/PlannedCommsAndEngagement/PlannedCommsAndEngagement';
import FilterDropdownCollection from 'src/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';

// types
import { CommsRecommendationArray } from 'src/validator/communications/commsRecommendation';
import { ProgramPlannedCommunications } from 'src/validator/communications/programPlannedCommunications';
import { ReferenceData } from 'src/validator/referenceData';
import {
  GraphName,
  DataPayloadProps,
  setupDataPayload,
  PageType,
} from 'src/@types/organizationFilters';
import { LevelType } from 'src/@types/global';

import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';

// static
import {
  commsPlannedRecommendationData,
  contentTypeOptionsPlannedComms,
  plannedCommunicationsChartData,
  filterButton,
} from 'src/_cmp_static/_cmp_communications';
import {
  fadeInTimeout,
  noCommunicationEvents,
  noDataMessageCommunicationsContent,
} from 'src/_cmp_static';

// utils
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';
import { findDefaultYear } from 'src/utils/findDefaultYear';
import { generateMonthDates } from 'src/utils/generateMonthDates';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';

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
  data: ProgramPlannedCommunications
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
  programId: string,
  referenceData: ReferenceData | undefined
) => {
  const stakeholderList: string[] = [];
  if (!commsRecommendations) {
    return stakeholderList;
  }

  commsRecommendations.forEach((recommendation) => {
    if (recommendation.level04Groups) {
      if (programId && referenceData?.locations) {
        const locations = destructureLocationsByLevel(referenceData.locations, 1);

        const filteredLocations = locations.filter((location) =>
          recommendation.locationIds?.includes(location?.value?.toString() ?? '')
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
interface ICEPlannedEngagementsProps {
  programId: string;
  sx?: SxProps;
}

const CEPlannedEngagements = ({ programId, sx }: ICEPlannedEngagementsProps) => {
  const theme = useTheme();

  const { clientInfo } = useAuth();

  const { years, errorYears } = useGetPlannedCommunicationYears({ programId });

  /*
    organization options requires clientId (aka userInfo.clientUId), so that must be loaded before this component
    thus, it is passed as a prop from the parent
    */
  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      programId,
      pageType: PageType.Communications,
    });

  const currentYear = new Date().getFullYear();

  const supportedYears: number[] = years?.associatedCommunicationYears
    ? [...years.associatedCommunicationYears].sort((a, b) => a - b)
    : [];
  /*
    business hierarchy structure
    */

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
    pageType: PageType.Communications,
  });

  const [filterYear, setFilterYear] = useState<number>();
  const [filterQuarter, setFilterQuarter] = useState<string>('all quarters');
  const [filterContent, setFilterContent] = useState<string>('');
  const [filterChannel, setFilterChannel] = useState<string>('');
  const [CEDataPayload, setCEDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(programId, LevelType.PROGRAM)
  );

  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(CEDataPayload);

  const [showNoDataCEPlanned, setShowNoDataCEPlanned] = useState(false);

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
    programCommunicationTable,
  } = useProgramCommunications(programId);

  const {
    isLoadingProgramCEPlannedComms,
    programPlannedCommunications,
    errorProgramPlannedCommunications,
  } = useProgramPlannedCommunications(
    programId,
    filterYear
      ? {
          id: CEDataPayload.id,
          level: 'PROGRAM',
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

  useEffect(() => {
    if (!isLoadingProgramCEPlannedComms && programPlannedCommunications && filterYear) {
      const newPlannedCommsSeries = mapPlannedCommsDataToSeries(
        supportedYears,
        filterYear,
        programPlannedCommunications
      );
      setPlannedCommsSeries(newPlannedCommsSeries);
    } else {
      setPlannedCommsSeries(undefined);
    }
  }, [filterYear, programPlannedCommunications, isLoadingProgramCEPlannedComms]);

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
  const isAllDescopedStatus = programCommunicationTable?.every(
    (comm) => comm.communicationStatus === 'Descoped'
  );
  const hasPlannedComms =
    programPlannedCommunications?.some((item) => item?.plannedComms > 0) ?? false;

  const showPlannedEngagements =
    programPlannedCommunications &&
    programPlannedCommunications.length > 0 &&
    filterYear &&
    plannedCommsSeries ? (
      /* data loaded, display graph component */
      <PlannedCommsAndEngagement
        key={`${programId}-${filterYear}-${plannedCommsSeries?.[filterYear]?.length}`}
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
        showNoDataMatch={showNoDataCEPlanned}
        showNoData={!plannedCommsSeries}
        supportedYears={supportedYears}
        hasPlannedComms={hasPlannedComms}
      />
    ) : (
      <NoDataMessage
        programId={programId}
        content={noDataMessageCommunicationsContent.plannedEngagements}
        isFilterDataEmpty
      />
    );

  const showPlannedEngagementsContent = errorProgramPlannedCommunications ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageCommunicationsContent.plannedEngagements}
      isLoadingError
    />
  ) : (
    showPlannedEngagements
  );

  const showPlannedEngagementsSection = isLoadingProgramCEPlannedComms
    ? null
    : showPlannedEngagementsContent;

  const showRecommendationsContent =
    !errorProgramPlannedCommunications &&
    programPlannedCommunications &&
    programPlannedCommunications.length > 0 ? (
      <BulletedListCard
        title={commsPlannedRecommendationData.title}
        subtitle={commsPlannedRecommendationData.subtitle}
        icon={commsPlannedRecommendationData.icon}
        iconColor={commsPlannedRecommendationData.iconColor}
        actionText={commsPlannedRecommendationData.actionText}
        listData={
          !commsRecommendations
            ? []
            : mapRecommendationsToStakeholderList(commsRecommendations, programId, referenceData)
        }
        cardWidth="541px"
      />
    ) : (
      <> </>
    );

  return (
    <Stack id="CEPlanned" rowGap={4} sx={{ width: '100%', ...sx }}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
      >
        {errorProgramPlannedCommunications ? (
          <NoDataMessage
            programId={programId}
            content={noDataMessageCommunicationsContent.plannedEngagements}
            isLoadingError
          />
        ) : programPlannedCommunications && programPlannedCommunications.length > 0 ? (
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
                    programId={programId}
                    sectionName={GraphName.CEPlanned}
                    filterMetaData={organizationOption}
                    postToServer={(data) => {
                      // updates state for filters & payload
                      setFilterChannel(filterChannel);
                      setFilterContent(filterContent);
                      setFilterData(data);
                    }}
                    setShowNoData={setShowNoDataCEPlanned}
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
                    py={showNoDataCEPlanned ? 5 : 4}
                    pl={showNoDataCEPlanned ? 5 : 12}
                    pr={showNoDataCEPlanned ? 5 : 4}
                    sx={{
                      background: theme.newPalette.surface[96],
                      borderRadius: theme.spacing(4),
                      height: '717px',
                      width: '100%',
                    }}
                  >
                    <Typography>{noCommunicationEvents}</Typography>
                  </Box>
                ) : (
                  showPlannedEngagementsSection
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
                isValidatingCommsRecommendations
                  ? null
                  : showRecommendationsContent}
              </SkeletonLoading>
            </Stack>
          </>
        ) : (
          <NoDataMessage
            programId={programId}
            content={noDataMessageCommunicationsContent.plannedEngagements}
            isDataEmpty
          />
        )}
      </SkeletonLoading>
    </Stack>
  );
};

export default CEPlannedEngagements;
