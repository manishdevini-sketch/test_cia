'use client';

import { useEffect, useState } from 'react';

// mui
import { Box, Fade, Stack, SxProps, useTheme } from '@mui/material';

// components
import { StakeholderPrioInfo } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/StakeholderPrioInfo';
import { OrganizationDropdownButton } from '@/stories/components/DropdownButton';
import { SectionTitle } from '@/stories/components/SectionTitle';
import FilterDropdownCollection from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { PrioritizationGraph } from '@/stories/components/StakeholderPrioritizationGraph';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { StakeholderGroups } from '@/stories/components/StakeholderPrioritizationGraph/StakeholderPrioritizationGraph';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// validators
import { OrganizationOption } from 'src/validator/organization-filters';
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

// type
import { DataPayloadProps, GraphName, setupDataPayload } from 'src/@types/organizationFilters';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProjectStakeholders from 'src/hooks/backend/useProjectStakeholders';

// static
import {
  stakeholderPrioritizationStatic,
  fadeInTimeout,
  prioritizationGraphImpactFilter,
  experienceButtonText,
  noDataMessageStakeholderContent,
} from 'src/_cmp_static';

// redux
import { LevelType } from 'src/@types/global';
import { useRouter, usePathname } from 'next/navigation';
import useProject from 'src/hooks/backend/useProject';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';

export type ImpactCategoryIdType = 'processAvg' | 'peopleAvg' | 'technologyAvg';

interface Props {
  projectId: string;
  programId: string;
  showContent: boolean;
  hideDescription: boolean;
  isLoading: boolean;
  rowGap: string | number;
  organizationOptions: OrganizationOption;
  impactCategorySelection: ImpactCategoryIdType[];
  setImpactCategorySelection: (value: ImpactCategoryIdType[]) => void;
  // eslint-disable-next-line react/no-unused-prop-types
  mostImpactedStakeholder: StakeholderGroups[];
  // eslint-disable-next-line react/no-unused-prop-types
  stakeholderDataByStakeholder: PrioritizationGraphByStakeholder | null;
  personaDataByStakeholder: PrioritizationGraphByStakeholder | null;
  recommendations: Recommendations;
  sx?: SxProps;
  isFilterLoading: boolean;
}

export const StakeholderPrioritizationSection = ({
  projectId,
  programId,
  showContent,
  hideDescription,
  isLoading,
  rowGap,
  organizationOptions,
  impactCategorySelection,
  setImpactCategorySelection,
  personaDataByStakeholder,
  recommendations,
  sx,
  isFilterLoading,
}: Props) => {
  const theme = useTheme();
  const router = useRouter();
  const [showNoDataMatch, setShowNoDataMatch] = useState(false);
  const [activeLevel, setActiveLevel] = useState<string>(Levels.Level04);
  const [stakeholderPrioritizationDataPayload, setStakeholderPrioritizationDataPayload] =
    useState<DataPayloadProps>(setupDataPayload(projectId, LevelType.PROJECT));
  const [stakeholderDataByStakeholder, setStakeholderDataByStakeholder] =
    useState<PrioritizationGraphByStakeholder | null>(null);
  const [mostImpactedStakeholder, setMostImpactedStakeholder] = useState<StakeholderGroups[]>([]);
  // manage filterData in state separately from payload to capture changes without triggering a new endpoint call
  const [filterData, setFilterData] = useState<DataPayloadProps>(
    stakeholderPrioritizationDataPayload
  );
  const { stakeholderPrioritization, isLoadingStakeholderPrioritization } = useProjectStakeholders(
    projectId,
    stakeholderPrioritizationDataPayload
  );

  const activeLevelType = `dataBy${activeLevel[0].toUpperCase() + activeLevel.slice(1)}`;
  const [isPersonaOn, setIsPersonaOn] = useState(false);

  const { errorStakeholderPrioritization } = useProjectStakeholders(
    projectId,
    stakeholderPrioritizationDataPayload
  );

  const { project } = useProject(programId, projectId);

  const { clientLabel } = useClientLabel();

  const projectStakeholderPrioritizationLevelList = [
    { name: clientLabel.level01, level: Levels.Level01 },
    { name: clientLabel.level02, level: Levels.Level02 },
    { name: clientLabel.level03, level: Levels.Level03 },
    { name: clientLabel.level04, level: Levels.Level04 },
  ];

  const handleFilterChange = (index: number) => {
    if (projectStakeholderPrioritizationLevelList)
      setActiveLevel(projectStakeholderPrioritizationLevelList[index].level);
  };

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

  // To get the average of the selected impact categories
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

  // To get the top 7 stakeholders with the highest attention score
  const formatDataForMostImpact = (dataByStakeholder: RecommendationsStakeholder) => {
    if (dataByStakeholder && dataByStakeholder?.length > 1) {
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
    return dataByStakeholder?.map((item) => ({
      name: item?.name,
      value: item?.estimateNumberOfEmployees,
    }));
  };

  const handleOnDataByStakeholder = (dataByStakeholder: PrioritizationGraphByStakeholder) => {
    setStakeholderDataByStakeholder(formatDataByStakeholder(dataByStakeholder));
  };

  useEffect(() => {
    if (stakeholderPrioritization[activeLevelType]) {
      handleOnDataByStakeholder(stakeholderPrioritization[activeLevelType]);
      setStakeholderDataByStakeholder(
        formatDataByStakeholder(stakeholderPrioritization[activeLevelType])
      );
    } else {
      setStakeholderDataByStakeholder(null);
      setMostImpactedStakeholder([]);
    }
    if (recommendations[activeLevelType]) {
      setMostImpactedStakeholder(formatDataForMostImpact(recommendations[activeLevelType]));
      const isDraft = project && project?.status === 'Draft';
      if (isDraft) {
        alert('Data entry restricted for draft projects');
        const currentUrl = window.location.pathname; // Get the current path of the URL
        // Check if the URL includes '/stakeholder-analysis'
        let currentUrlWithoutStakeholder;
        if (currentUrl.includes('/stakeholder-analysis')) {
          // Slice the URL to remove '/stakeholder-analysis' and everything after it
          currentUrlWithoutStakeholder = currentUrl.slice(
            0,
            currentUrl.indexOf('/stakeholder-analysis')
          );
          console.log(currentUrlWithoutStakeholder, 'currentUrl without /stakeholder-analysis');
        } else {
          console.log(currentUrl, 'currentUrl does not contain /stakeholder-analysis');
        }
        router.replace(currentUrlWithoutStakeholder);
      }
    }
  }, [activeLevelType, stakeholderPrioritization, recommendations, project]);

  useEffect(() => {
    if (filterData) {
      setStakeholderPrioritizationDataPayload({
        ...stakeholderPrioritizationDataPayload,
        ...filterData,
      });
    }
  }, [filterData]);

  useEffect(() => {
    if (isPersonaOn) {
      setMostImpactedStakeholder(formatDataForMostImpact(recommendations?.dataByLevel04 || []));
    } else {
      setMostImpactedStakeholder(formatDataForMostImpact(recommendations[activeLevelType]));
    }
  }, [isPersonaOn, recommendations]);

  return (
    <Fade in={showContent} unmountOnExit>
      <Stack rowGap={rowGap} sx={sx} id="stakeholderPrioritizationGraph">
        <Box
          style={{
            position: 'relative',
            top: '-160px',
            display: 'none',
            visibility: 'hidden',
          }}
        />
        <SectionTitle
          title={stakeholderPrioritizationStatic.title}
          subtitle={stakeholderPrioritizationStatic.subtitle}
          tooltip={<StakeholderPrioInfo data={stakeholderPrioritizationStatic} />}
          hideDescription={hideDescription}
        />
        {errorStakeholderPrioritization ? (
          <NoDataMessage
            programId={programId}
            content={noDataMessageStakeholderContent.prioritization}
            isLoadingError
          />
        ) : (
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
                      setImpactCategorySelection(
                        checked.impact_category as Array<ImpactCategoryIdType>
                      );
                    }}
                    closeAfterSubmit
                  />
                  <FilterDropdownCollections
                    projectId={projectId}
                    sectionName={GraphName.StakeholderPrioritization}
                    filterMetaData={organizationOptions}
                    postToServer={(data) => {
                      // Post API call for Stakeholder Prioritization graph
                      setFilterData(data);
                    }}
                    setActiveLevel={(val: string) => setActiveLevel(val)}
                    setShowNoData={setShowNoDataMatch}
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
                    projectId={projectId}
                    impactCategorySelection={impactCategorySelection}
                    stakeholderGroups={mostImpactedStakeholder}
                    stakeholderData={stakeholderDataByStakeholder}
                    personasData={personaDataByStakeholder}
                    showNoDataMatch={showNoDataMatch}
                    showNoData={
                      !stakeholderDataByStakeholder || stakeholderDataByStakeholder.length === 0
                    }
                    activefilterIndex={
                      projectStakeholderPrioritizationLevelList
                        ? projectStakeholderPrioritizationLevelList.findIndex(
                            (item) => item.level === activeLevel
                          )
                        : undefined
                    }
                    onFilterChange={
                      projectStakeholderPrioritizationLevelList ? handleFilterChange : undefined
                    }
                    filters={
                      projectStakeholderPrioritizationLevelList
                        ? projectStakeholderPrioritizationLevelList.map((item) => item.name)
                        : undefined
                    }
                    onPersonaSwitch={(isOn) => {
                      setIsPersonaOn(isOn);
                    }}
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
        )}
      </Stack>
    </Fade>
  );
};
