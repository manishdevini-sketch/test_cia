'use client';

// lodash
import { clamp } from 'lodash';

// react
import React, { useEffect, useRef, useState } from 'react';

// @mui
import { useTheme } from '@mui/material';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory, updateInsightsCards } from 'src/redux/slices/calculations';
import {
  setInsightSelectedStakeholder,
  updateProjectColumnNames,
} from 'src/redux/slices/stakeholder';

// path
import { PATH_PAGE } from 'src/routes/paths';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';
import useProjectStakeholders from 'src/hooks/backend/useProjectStakeholders';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useAuth from 'src/hooks/useAuth';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// constants
import { EstNoOfEmployees } from 'src/constants/stakeholder';

// utils
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';

// types
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';
import type { StakeholderGroups } from '@/stories/components/StakeholderPrioritizationGraph/StakeholderPrioritizationGraph';
import { NavigationCategory } from 'src/@types/navigation';
import { PageType } from 'src/@types/organizationFilters';

// validator
import {
  PrioritizationGraphByPersona,
  PrioritizationGraphByStakeholder,
  RecommendationsStakeholder,
} from 'src/validator/stakeholder';

// static
import {
  breadcrumbsToTitleGap,
  sectionChildrenGap,
  sectionToSectionGap,
  stakeholderBreadcrumbsStatic,
  stakeholderMainHeadingStatic,
} from 'src/_cmp_static';

// components
const StakeholderPrioritizationSection = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-prioritization)/StakeholderPrioritizationSection'
  ).then((module) => ({ default: module.StakeholderPrioritizationSection }))
);
const StakeholderProjectInsights = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-project-insights)/StakeholderProjectInsights'
  ).then((module) => ({ default: module.StakeholderProjectInsights }))
);
const StakeholderTable = React.lazy(
  () => import('@/[projectId]/stakeholder-analysis/(stakeholder-table)/StakeholderTable')
);

// ----------------------------------------------------------------------

interface IParams {
  params: { programId: string; projectId: string };
}

type ImpactCategoryIdType = 'processAvg' | 'peopleAvg' | 'technologyAvg';

function StakeholderAnalysisPage({ params }: IParams) {
  const theme = useTheme();

  const [showContent, setShowContent] = useState<boolean>(true);

  const { programId, projectId } = params;

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);

  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;

  const {
    projectStakeholderInsights,
    isLoadingStakeholderInsights,
    isValidatingStakeholderInsights,
    stakeholderPrioritization,
    isLoadingStakeholderPrioritization,
    isValidatingStakeholderPrioritization,
    isLoadingRecommendations,
    isValidatingRecommendations,
    recommendations,
    stakeholderTable,
  } = useProjectStakeholders(projectId);

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.Stakeholder,
  });

  const { isOpenBanner } = useSelector((state: TRootState) => state.projectNotification);
  const { projectNotification } = useProjectNotification();

  const sgTableRef = useRef<HTMLDivElement | null>(null);
  const [exploreData, setExploreData] = useState<string[][]>([]);
  const [initialLoad, setInitialLoad] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({
    needsAttention: ['This month'],
    mostImpacted: ['This month'],
  });
  const dispatch = useDispatch();
  let lastWord = '';
  const useProjectSG = (id, category, period) =>
    useProjectStakeholders(id, undefined, { category, period });

  useProjectSG(projectId, 'needsAttention', selectedOptions.needsAttention[0]);
  useProjectSG(projectId, 'mostImpacted', selectedOptions.mostImpacted[0]);
  const getPeriod = (label) => selectedOptions?.[0] || 'This month';
  useEffect(() => {
    setTimeout(() => {
      if (sgTableRef && sgTableRef.current) {
        lastWord = getLastHashSegment();
        if (lastWord === '#stakeholderTable') {
          sgTableRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 100);
  }, [initialLoad]);
  const handleExploreMore = (data: string[], label) => {
    const getData = {
      category: label,
      period: getPeriod(label),
    };
    dispatch(updateInsightsCards(getData));
    setExploreData([data]);
    setTimeout(() => {
      if (sgTableRef && sgTableRef.current) {
        sgTableRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const getLastHashSegment = () => {
    const hash = window.location.hash; // e.g. "#/dashboard/settings/profile"
    const segments = hash.split('/');
    return segments[segments.length - 1]; // returns "profile"
  };

  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );

  // check if stakeholder data is empty
  const isStakeholderDataEmpty = stakeholderData.length < 1 || stakeholderTable.length < 1;

  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      projectId,
      pageType: PageType.Stakeholder,
    });

  const [impactCategorySelection, setImpactCategorySelection] = useState<
    Array<ImpactCategoryIdType>
  >([]);

  const { clientLabel } = useClientLabel();

  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);
  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Stakeholder }));
    dispatch(updateProjectColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel]);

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

  const formatDataByStakeholderOrPersona = (data) => {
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

  const [stakeholderDataByStakeholder, setStakeholderDataByStakeholder] =
    useState<PrioritizationGraphByStakeholder | null>(null);

  const [personaDataByStakeholder, setPersonaDataByStakeholder] = useState(null);

  const [mostImpactedStakeholder, setMostImpactedStakeholder] = useState<StakeholderGroups[]>([]);

  const handleOnDataByStakeholder = (dataByStakeholder: PrioritizationGraphByStakeholder) => {
    setStakeholderDataByStakeholder(formatDataByStakeholderOrPersona(dataByStakeholder));
  };

  const handleOnDataByPersona = (dataByPersona: PrioritizationGraphByPersona) => {
    setPersonaDataByStakeholder(formatDataByStakeholderOrPersona(dataByPersona));
  };

  useEffect(() => {
    if (stakeholderPrioritization.dataByLevel04) {
      handleOnDataByStakeholder(stakeholderPrioritization.dataByLevel04);
      setStakeholderDataByStakeholder(
        formatDataByStakeholderOrPersona(stakeholderPrioritization.dataByLevel04)
      );
    } else {
      setStakeholderDataByStakeholder(null);
      setMostImpactedStakeholder([]);
    }
    if (recommendations.dataByLevel04) {
      setMostImpactedStakeholder(formatDataForMostImpact(recommendations.dataByLevel04));
    }
    if (stakeholderPrioritization.dataByPersona) {
      handleOnDataByPersona(stakeholderPrioritization.dataByPersona);
      setPersonaDataByStakeholder(
        formatDataByStakeholderOrPersona(stakeholderPrioritization.dataByPersona)
      );
    } else {
      setStakeholderDataByStakeholder(null);
      setMostImpactedStakeholder([]);
    }
  }, [stakeholderPrioritization, impactCategorySelection, recommendations]);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );
  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });

  useEffect(() => {
    if (
      !isLoadingStakeholderInsights &&
      !isValidatingStakeholderInsights &&
      !isLoadingReferenceData &&
      !isValidatingReferenceData
    ) {
      setShowContent(!isStakeholderDataEmpty);
    }
  }, [
    isStakeholderDataEmpty,
    isLoadingStakeholderInsights,
    isValidatingStakeholderInsights,
    isLoadingReferenceData,
    isValidatingReferenceData,
  ]);

  const isShowNotification =
    isOpenBanner &&
    projectNotification &&
    projectNotification?.createdBy === userInfoUId &&
    projectNotification?.projectId === projectId;

  return (
    <PageLayout title={stakeholderMainHeadingStatic.title}>
      <Breadcrumbs
        links={[
          {
            name: stakeholderBreadcrumbsStatic.title,
            href: `${PATH_PAGE.cmpMyPrograms}`,
          },
          {
            name: isLoadingProgram || isValidatingProgram ? '...' : program?.title,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
          },
          {
            name: `Project: ${isLoadingProject || isValidatingProject ? '...' : project?.title}`,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
          },
          { name: stakeholderBreadcrumbsStatic.stakeholderTitle },
        ]}
      />

      <PageHeader
        title={stakeholderMainHeadingStatic.title}
        description={stakeholderMainHeadingStatic.subtitle}
        hideDescription={hideDescription}
        sx={{ mt: isShowNotification ? theme.spacing(20) : theme.spacing(breadcrumbsToTitleGap) }}
      />

      {/* Stakeholder Project Insights */}
      {initialLoad && (
        <StakeholderProjectInsights
          projectId={projectId}
          programId={programId}
          rowGap={sectionChildrenGap}
          isLoading={
            isLoadingStakeholderInsights ||
            isValidatingStakeholderInsights ||
            isLoadingReferenceData ||
            isValidatingReferenceData
          }
          isStakeholderDataEmpty={isStakeholderDataEmpty}
          sx={{ mt: theme.spacing(sectionToSectionGap) }}
          handleExploreMore={handleExploreMore}
        />
      )}
      {/* Stakeholder Prioritization */}
      {initialLoad && (
        <StakeholderPrioritizationSection
          projectId={projectId}
          programId={programId}
          showContent={showContent}
          hideDescription={hideDescription}
          isLoading={
            isLoadingStakeholderInsights ||
            isValidatingStakeholderInsights ||
            isLoadingStakeholderPrioritization ||
            isValidatingStakeholderPrioritization ||
            isLoadingRecommendations ||
            isValidatingRecommendations
          }
          isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
          rowGap={sectionChildrenGap}
          organizationOptions={organizationOption}
          impactCategorySelection={impactCategorySelection}
          setImpactCategorySelection={setImpactCategorySelection}
          mostImpactedStakeholder={mostImpactedStakeholder}
          stakeholderDataByStakeholder={stakeholderDataByStakeholder}
          personaDataByStakeholder={personaDataByStakeholder}
          recommendations={recommendations}
          sx={{ mt: theme.spacing(sectionToSectionGap) }}
        />
      )}

      {/* Stakeholder Table Section */}
      <div ref={sgTableRef}>
        {initialLoad && (
          <StakeholderTable
            programId={programId}
            projectId={projectId}
            rowGap={sectionChildrenGap}
            showContent={showContent}
            sx={{ mt: theme.spacing(sectionToSectionGap) }}
            filterCriteria={exploreData}
          />
        )}
      </div>
    </PageLayout>
  );
}

export default StakeholderAnalysisPage;
