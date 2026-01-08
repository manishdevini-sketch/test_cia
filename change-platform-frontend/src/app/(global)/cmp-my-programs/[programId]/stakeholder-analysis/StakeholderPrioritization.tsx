'use client';

// react
import { useEffect, useState } from 'react';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// mui
import { Stack, Box, useTheme, SxProps, Fade } from '@mui/material';

// components
import { SectionTitle } from '@/stories/components/SectionTitle';
import { StakeholderPrioInfo } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/StakeholderPrioInfo';
import FilterDropdownCollection from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';
import { PrioritizationGraph } from '@/stories/components/StakeholderPrioritizationGraph';
import { OrganizationDropdownButton } from '@/stories/components/DropdownButton';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { ImpactCategoryIdType } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-prioritization)/StakeholderPrioritizationSection';
import { StakeholderGroups } from '@/stories/components/StakeholderPrioritizationGraph/StakeholderPrioritizationGraph';

// types
import { DataPayloadProps, GraphName, setupDataPayload } from 'src/@types/organizationFilters';
import { LevelType } from 'src/@types/global';

// hooks
import useProgramStakeholders from 'src/hooks/backend/useProgramStakeholders';

// validator
import { OrganizationOptions, OrganizationOption } from 'src/validator/organization-filters';
import {
  PrioritizationGraphByStakeholder,
  Recommendations,
  RecommendationsStakeholder,
} from 'src/validator/stakeholder';

// constants
import { EstNoOfEmployees } from 'src/constants/stakeholder';
import { Levels } from 'src/constants/levels';

// lodash
import { clamp } from 'lodash';

// static
import {
  fadeInTimeout,
  programStakeholderPrioritizationStatic,
  prioritizationGraphImpactFilter,
  experienceButtonText,
  stakeholderPrioritizationLevelList,
  noDataMessageStakeholderContent,
} from 'src/_cmp_static';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';

interface IStakeholderPrioritization {
  programId: string;
  showContent: boolean;
  hideDescription: boolean;
  isLoading: boolean;
  rowGap: string | number;
  organizationOptions: OrganizationOption;
  impactCategorySelection: ImpactCategoryIdType[];
  setImpactCategorySelection: (value: ImpactCategoryIdType[]) => void;

  recommendations: Recommendations;
  // eslint-disable-next-line react/no-unused-prop-types
  sx?: SxProps;
  isFilterLoading: boolean;
}

const StakeholderPrioritization = ({
  programId,
  showContent,
  hideDescription,
  isLoading,
  rowGap,
  organizationOptions,
  impactCategorySelection,
  setImpactCategorySelection,
  recommendations,
  isFilterLoading,
}: IStakeholderPrioritization) => {
  const theme = useTheme();
  const [showNoDataMatch, setShowNoDataMatch] = useState(false);
  const [activeLevel, setActiveLevel] = useState(Levels.Level01);
  const [stakeholderDataByStakeholder, setStakeholderDataByStakeholder] =
    useState<PrioritizationGraphByStakeholder | null>(null);
  const [mostImpactedStakeholder, setMostImpactedStakeholder] = useState<StakeholderGroups[]>([]);
  const [stakeholderPrioritizationDataPayload, setStakeholderPrioritizationDataPayload] =
    useState<DataPayloadProps>(setupDataPayload(programId, LevelType.PROGRAM));
  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(
    stakeholderPrioritizationDataPayload
  );

  const {
    programStakeholderPrioritization,
    mutateProgramStakeholderPrioritization,
    isLoadingStakeholderPrioritization,
  } = useProgramStakeholders(programId, stakeholderPrioritizationDataPayload);

  const activeLevelType = `dataBy${activeLevel[0].toUpperCase() + activeLevel.slice(1)}`;

  const { errorProgramStakeholderPrioritization } = useProgramStakeholders(programId);

  const zValue = (value) => {
    switch (value) {
      case EstNoOfEmployees['[1-10]']:
        return 20;
      case EstNoOfEmployees['[11-50]']:
        return 30;
      case EstNoOfEmployees['[51-100]']:
        return 40;
      case EstNoOfEmployees['[101-500]']:
        return 50;
      case EstNoOfEmployees['[501-2000]']:
        return 60;
      case EstNoOfEmployees['[2001-5000]']:
        return 70;
      case EstNoOfEmployees['5001+']:
        return 90;
      default:
        return 100;
    }
  };

  const mapImpactValueToX = (impactValue: number) => {
    if (impactValue >= 0 && impactValue <= 2) {
      return impactValue / 2;
    }
    if (impactValue > 2 && impactValue <= 3) {
      return impactValue - 1;
    }
    return (impactValue - 3.01) * 0.5 + 2.01;
  };

  const getXDataFromAverageCategoryScores = (itemAverageCategoryScore) =>
    impactCategorySelection.reduce(
      (accumulator, currentSelectedImpact) =>
        accumulator + itemAverageCategoryScore[currentSelectedImpact],
      0
    ) / impactCategorySelection.length;

  const formatDataByStakeholder = (data) => {
    const dataCopy = JSON.parse(JSON.stringify(data));

    const sortedData = dataCopy.sort((a, b) => {
      const zValueA = zValue(a?.estimateNumberOfEmployees);
      const zValueB = zValue(b?.estimateNumberOfEmployees);
      return zValueB - zValueA;
    });

    return sortedData
      .map((item, index) => {
        const xDataAxis =
          impactCategorySelection.length > 0
            ? getXDataFromAverageCategoryScores(item.averageCategoryScore)
            : item?.impact;

        return {
          name: `${item?.name} ${item?.estimateNumberOfEmployees
            .replace(/\[/g, '(')
            .replace(/]/g, ')')}`,
          data: [
            {
              x: mapImpactValueToX(clamp(xDataAxis, 0, 5)),
              y: clamp(item?.influenceLevel, 1, 3),
              z: zValue(item?.estimateNumberOfEmployees),
              fill: index < 7 ? theme.newPalette.grape[60] : theme.newPalette.grape[90],
            },
          ],
          stakeholderId: 32,
        };
      })
      .slice(0, 10);
  };

  const formatDataForMostImpact = (dataByStakeholder: RecommendationsStakeholder) => {
    if (dataByStakeholder.length > 1) {
      const topPriorityStakeholders = dataByStakeholder
        .filter((item) => item !== null)
        .map((item) => {
          if (item && item.attentionScore !== null) {
            return item;
          }
          return { ...item, attentionScore: 0 };
        })
        .sort((a, b) => (b.attentionScore || 0) - (a.attentionScore || 0))
        .map((item) => ({
          name: item?.name,
          value: item?.estimateNumberOfEmployees,
        }))
        .slice(0, 7);
      return topPriorityStakeholders;
    }
    return dataByStakeholder.map((item) => ({
      name: item?.name,
      value: item?.estimateNumberOfEmployees,
    }));
  };

  const handleOnDataByStakeholder = (dataByStakeholder: PrioritizationGraphByStakeholder) => {
    setStakeholderDataByStakeholder(formatDataByStakeholder(dataByStakeholder));
  };

  useEffect(() => {
    if (programStakeholderPrioritization[activeLevelType]) {
      handleOnDataByStakeholder(programStakeholderPrioritization[activeLevelType]);
      setStakeholderDataByStakeholder(
        formatDataByStakeholder(programStakeholderPrioritization[activeLevelType])
      );
    } else {
      setStakeholderDataByStakeholder(null);
      setMostImpactedStakeholder([]);
    }
    if (recommendations[activeLevelType]) {
      setMostImpactedStakeholder(formatDataForMostImpact(recommendations[activeLevelType]));
    }
  }, [programStakeholderPrioritization, impactCategorySelection, activeLevel]);

  const handleFilterChange = (index: number) => {
    if (stakeholderPrioritizationLevelList)
      setActiveLevel(stakeholderPrioritizationLevelList[index].level);
  };
  useEffect(() => {
    if (filterData) {
      setStakeholderPrioritizationDataPayload({
        ...stakeholderPrioritizationDataPayload,
        ...filterData,
      });
    }
    if ((filterData?.level03Ids ?? []).length > 0) {
      mutateProgramStakeholderPrioritization();
    }
  }, [filterData]);

  const showStakeholderPrioritization = (
    <Stack rowGap={rowGap}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{
          width: '100%',
        }}
      >
        {isFilterLoading ? null : (
          <Stack direction="row" gap={1.25} flexWrap={'wrap'} alignItems={'center'}>
            <OrganizationDropdownButton
              title="Impact category"
              filterOptions={prioritizationGraphImpactFilter}
              buttonText={experienceButtonText}
              buttonSx={{ backgroundColor: theme.palette.cmp.greyShades[200] }}
              elementSx={{ backgroundColor: theme.palette.cmp.greyShades[200] }}
              handleButtonClick={(checked) => {
                setImpactCategorySelection(checked.impact_category as Array<ImpactCategoryIdType>);
              }}
              closeAfterSubmit
            />
            <FilterDropdownCollections
              programId={programId}
              sectionName={GraphName.StakeholderPrioritization}
              filterMetaData={organizationOptions}
              postToServer={(data) => {
                // Post API call for Stakeholder Prioritization graph
                setFilterData(data);
              }}
              setShowNoData={setShowNoDataMatch}
              setActiveLevel={(val: string) => setActiveLevel(val as Levels)} //  Replace 0 from the string
            />
          </Stack>
        )}
      </SkeletonLoading>
      {stakeholderDataByStakeholder ? (
        <SkeletonLoading
          variant={SkeletonLoadingType.GRAPH}
          crossFadeChildren
          fadeInTimeout={fadeInTimeout}
          sx={{
            width: '100%',
          }}
        >
          {isLoading ? null : (
            <PrioritizationGraph
              programId={programId}
              impactCategorySelection={impactCategorySelection}
              stakeholderGroups={mostImpactedStakeholder}
              stakeholderData={stakeholderDataByStakeholder}
              showNoDataMatch={showNoDataMatch}
              showNoData={
                !stakeholderDataByStakeholder || stakeholderDataByStakeholder.length === 0
              }
              link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpCommunications}`}
              activefilterIndex={
                stakeholderPrioritizationLevelList
                  ? stakeholderPrioritizationLevelList.findIndex(
                      (item) => item.level === activeLevel
                    )
                  : undefined
              }
              onFilterChange={stakeholderPrioritizationLevelList ? handleFilterChange : undefined}
              filters={
                stakeholderPrioritizationLevelList
                  ? stakeholderPrioritizationLevelList.map((item) => item.name)
                  : undefined
              }
            />
          )}
        </SkeletonLoading>
      ) : (
        <NoDataMessage
          programId={programId}
          content={noDataMessageStakeholderContent.prioritization}
          isFilterDataEmpty
        />
      )}
    </Stack>
  );

  const showStakeholderPrioritizationContent = errorProgramStakeholderPrioritization ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageStakeholderContent.prioritization}
      isLoadingError
    />
  ) : (
    showStakeholderPrioritization
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Stack id="stakeholderPrioritizationGraph" rowGap={rowGap}>
        <Box
          style={{
            position: 'relative',
            top: '-160px',
            display: 'none',
            visibility: 'hidden',
          }}
        />
        <SectionTitle
          title={programStakeholderPrioritizationStatic.title}
          subtitle={programStakeholderPrioritizationStatic.subtitle}
          tooltip={<StakeholderPrioInfo data={programStakeholderPrioritizationStatic} />}
          hideDescription={hideDescription}
        />

        {showStakeholderPrioritizationContent}
      </Stack>
    </Fade>
  );
};

export default StakeholderPrioritization;
