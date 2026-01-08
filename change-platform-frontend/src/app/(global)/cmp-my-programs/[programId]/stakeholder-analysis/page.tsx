'use client';

// react
import React, { useEffect, useRef, useState } from 'react';

// @mui
import { Stack, useTheme } from '@mui/material';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { updateProgramColumnNames } from 'src/redux/slices/programStakeholderTable';

// path
import { PATH_PAGE } from 'src/routes/paths';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useProgram from 'src/hooks/backend/useProgram';
import useProgramStakeholders from 'src/hooks/backend/useProgramStakeholders';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useAuth from 'src/hooks/useAuth';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// utils
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';

// types
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';
import { ImpactCategoryIdType } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-prioritization)/StakeholderPrioritizationSection';
import { NavigationCategory } from 'src/@types/navigation';
import { PageType } from 'src/@types/organizationFilters';

// static
import {
  projectBreadCrumbsTitle,
  sectionChildrenGap,
  sectionToSectionGap,
  stakeholderMainHeadingProgram,
} from 'src/_cmp_static';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';

// components
const StakeholderInsightsSection = React.lazy(
  () => import('@/[programId]/stakeholder-analysis/StakeholderInsightsSection')
);
const StakeholderPrioritization = React.lazy(
  () => import('@/[programId]/stakeholder-analysis/StakeholderPrioritization')
);
const StakeholderTable = React.lazy(
  () => import('@/[programId]/stakeholder-analysis/StakeholderTable')
);

// ----------------------------------------------------------------------

interface IParams {
  params: { programId: string };
}

function StakeholderAnalysisPage({ params }: IParams) {
  const { programId } = params;
  const theme = useTheme();
  const dispatch = useDispatch();
  const { isLoadingProgram, isValidatingProgram, program } = useProgram(programId);
  const { title } = program;
  const { clientInfo } = useAuth();

  const [showContent, setShowContent] = useState<boolean>(true);
  const [impactCategorySelection, setImpactCategorySelection] = useState<
    Array<ImpactCategoryIdType>
  >([]);

  const { isPageDisabled } = useSelector((state: TRootState) => state.programNavigation);
  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );
  const {
    programStakeholderInsights,
    isLoadingStakeholderInsights,
    isValidatingStakeholderInsights,
    isLoadingStakeholderPrioritization,
    isValidatingStakeholderPrioritization,
    recommendations,
  } = useProgramStakeholders(programId);
  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      programId,
      pageType: PageType.Stakeholder,
    });

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
    pageType: PageType.Stakeholder,
  });

  const { clientLabel } = useClientLabel();

  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );
  let lastWord = '';
  const sgTableRef = useRef<HTMLDivElement | null>(null);
  const [exploreData, setExploreData] = useState<string[][]>([]);

  const [selectedOptions, setSelectedOptions] = useState({
    needsAttention: ['This month'],
    mostImpacted: ['This month'],
  });
  const useProgramSG = (id, category, period) =>
    useProgramStakeholders(id, undefined, { category, period });

  useProgramSG(programId, 'needsAttention', selectedOptions.needsAttention[0]);
  useProgramSG(programId, 'mostImpacted', selectedOptions.mostImpacted[0]);

  const handleExploreMore = (data: string[]) => {
    setExploreData([data]);
    setTimeout(() => {
      if (sgTableRef && sgTableRef.current) {
        sgTableRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };
  const [initialLoad, setInitialLoad] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);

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

  const getLastHashSegment = () => {
    const hash = window.location.hash; // e.g. "#/dashboard/settings/profile"
    const segments = hash.split('/');
    return segments[segments.length - 1]; // returns "profile"
  };

  const isStakeholderDataEmpty = stakeholderData.length < 1;
  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Stakeholder }));
    dispatch(updateProgramColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel]);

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

  if (isPageDisabled[NavigationCategory.Stakeholder]) {
    return null;
  }

  return (
    <PageLayout title={`${title} ${stakeholderMainHeadingProgram.title}`}>
      <Stack rowGap={5} sx={{ marginBottom: '-90px' }}>
        <Breadcrumbs
          links={[
            { name: projectBreadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },
            {
              name: isLoadingProgram || isValidatingProgram ? '...' : title,
              href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
            },
            { name: stakeholderMainHeadingProgram.title },
          ]}
        />

        <Stack rowGap={15}>
          {/* Stakeholder Project Insights Title and Subtitle */}
          <PageHeader
            title={stakeholderMainHeadingProgram.title}
            description={hideDescription ? '' : stakeholderMainHeadingProgram.subtitle}
          />

          {/* Stakeholder Insights */}
          {initialLoad && (
            <StakeholderInsightsSection
              programId={programId}
              isLoadingStakeholderInsights={isLoadingStakeholderInsights}
              isValidatingStakeholderInsights={isValidatingStakeholderInsights}
              isStakeholderDataEmpty={isStakeholderDataEmpty}
              handleExploreMore={handleExploreMore}
              isProgramLevel
            />
          )}

          {/* Stakeholder Prioritization */}
          {initialLoad && (
            <StakeholderPrioritization
              programId={programId}
              showContent={showContent}
              hideDescription={hideDescription}
              rowGap={sectionChildrenGap}
              isLoading={
                isLoadingStakeholderPrioritization || isValidatingStakeholderPrioritization
              }
              isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
              organizationOptions={organizationOption}
              impactCategorySelection={impactCategorySelection}
              setImpactCategorySelection={setImpactCategorySelection}
              recommendations={recommendations}
              sx={{ mt: theme.spacing(sectionToSectionGap) }}
            />
          )}

          {/* Stakeholder Table */}
          <div ref={sgTableRef}>
            {initialLoad && <StakeholderTable programId={programId} filterCriteria={exploreData} />}
          </div>
        </Stack>
      </Stack>
    </PageLayout>
  );
}

export default StakeholderAnalysisPage;
