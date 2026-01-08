'use client';

import React from 'react';

// react
import { useEffect, useRef, useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory, updateInsightsCards } from 'src/redux/slices/calculations';
import { setSelectedDate, updateColumnNames } from 'src/redux/slices/communication';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';
import { dispatch } from 'src/redux/store';

// @mui
import { Grid, Stack, useTheme } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { PageHeader } from '@/stories/components/PageHeader';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { OutlinedButton } from 'src/stories/components/Button';

// layouts
import Layout from 'src/layouts';
import PageLayout from 'src/layouts/PageLayout';

// static
import {
  breadcrumbsToTitleGap,
  commsBreadCrumbsTitle,
  communicationsHeader,
  sectionChildrenGap,
  sectionToSectionGap,
} from 'src/_cmp_static';

// types
import { NavigationCategory } from 'src/@types/navigation';

import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import { LevelType } from 'src/@types/global';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';
import useAuth from 'src/hooks/useAuth';
import { PageType } from 'src/@types/organizationFilters';

// mock
import { noInsightContent } from 'src/_cmp_mock';

// auth
import { ProjectEditorAccess } from 'src/auth/role-access-groups';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import dynamic from 'next/dynamic';

// hooks
const CEPlannedSection = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-planned)/CEPlannedSection'
  ).then((module) => ({ default: module.CEPlannedSection }))
);
const CERecommendationsRibbonSection = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-recommendations)/CERecommendationsRibbonSection'
  ).then((module) => ({ default: module.CERecommendationsRibbonSection }))
);

const CommsTable = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-table)/CommsTable'
  ).then((module) => ({ default: module.default }))
);
const CommsInsightsSection = React.lazy(() =>
  import(
    '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-insights)/CommsInsightsSection'
  ).then((module) => ({ default: module.CommsInsightsSection }))
);
// ----------------------------------------------------------------------

interface IParams {
  params: {
    programId: string;
    projectId: string;
  };
}

let lastWord = '';
function Communications({ params }: IParams) {
  const theme = useTheme();

  const { programId, projectId } = params;

  const { clientLabel } = useClientLabel();

  const [showContent, setShowContent] = useState<boolean>(true);

  // Get the addCommLink from noInsightContent
  const {
    createButton: { addCommLink },
  } = noInsightContent(
    programId,
    projectId,
    'Communications',
    'Communication',
    'Communication',
    theme
  );

  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;

  const {
    isLoadingCommsInsights,
    isValidatingCommsInsights,
    isLoadingProjectCommunicationsTable,
    isValidatingProjectCommunicationsTable,
    commsRecommendationRibbon,
    isLoadingCommsRecommendationRibbon,
    isValidatingCommsRecommendationRibbon,
    communicationTable,
  } = useProjectCommunications(projectId);

  const { isLoadingProgram, isValidatingProgram, program } = useProgram(programId);
  const { isLoadingProject, isValidatingProject, project } = useProject(programId, projectId);
  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.Communications,
  });

  const { isOpenBanner } = useSelector((state: TRootState) => state.projectNotification);
  const { projectNotification } = useProjectNotification();

  // get offset of header for anchor navigation
  const headerHeight = document.getElementById('SubNavbar')?.offsetHeight;

  const { isPageDisabled, isLoaded } = useSelector((state: TRootState) => state.projectNavigation);
  const { selectedDate } = useSelector((state: TRootState) => state.communication);
  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );

  const commsTableRef = useRef<HTMLDivElement | null>(null);
  const [exploreData, setExploreData] = useState<string[][]>([]);
  const [initialLoad, setInitialLoad] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
  });

  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (!selectedDate) {
      dispatch(setSelectedDate(new Date()));
    }
    setTimeout(() => {
      if (commsTableRef && commsTableRef.current) {
        lastWord = getLastHashSegment();
        if (lastWord === '#CITable') {
          commsTableRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 100);
  }, [initialLoad]);

  const useProjectComm = (projectId, category, period) =>
    useProjectCommunications(projectId, {
      category,
      period,
    });

  useProjectComm(projectId, 'delayed', 'Overall');
  useProjectComm(projectId, 'upcoming', selectedOptions.upcoming[0]);
  useProjectComm(projectId, 'completed', selectedOptions.completed[0]);
  // Check if the Comms project table data is empty
  const isprojectCommunicationsDataEmpty =
    !isLoadingProjectCommunicationsTable &&
    !isValidatingProjectCommunicationsTable &&
    !Object.values(communicationTable || {}).some((value) => {
      if (!value) return false;

      if (typeof value === 'object') {
        return Object.values(value).some((prop) => prop);
      }

      return !!value;
    });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!isValidatingCommsInsights && !isLoadingReferenceData && !isValidatingReferenceData) {
      setShowContent(!isprojectCommunicationsDataEmpty);
    }
  }, [
    isprojectCommunicationsDataEmpty,
    isValidatingCommsInsights,
    isLoadingReferenceData,
    isValidatingReferenceData,
  ]);

  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });
  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Communications }));
    dispatch(updateColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel]);

  const getLastHashSegment = () => {
    const hash = window.location.hash; // e.g. "#/dashboard/settings/profile"
    const segments = hash.split('/');
    return segments[segments.length - 1]; // returns "profile"
  };

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  if (!isLoaded || isPageDisabled[NavigationCategory.ChangeImpacts]) {
    return null;
  }
  const getPeriod = (label) => {
    if (label === 'Delayed') {
      return 'Overall';
    }
    return selectedOptions?.[0] || 'This month';
  };

  const handleExploreMore = (data: string[], label) => {
    const getData = {
      category: label.toLowerCase(),
      period: getPeriod(label),
    };
    dispatch(updateInsightsCards(getData));

    setExploreData([data]);
    if (commsTableRef && commsTableRef.current) {
      commsTableRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isShowNotification =
    isOpenBanner &&
    projectNotification &&
    projectNotification?.createdBy === userInfoUId &&
    projectNotification?.projectId === projectId;

  return (
    <PageLayout title="Communications">
      <Breadcrumbs
        links={[
          {
            name: commsBreadCrumbsTitle.myPrograms,
            href: `${PATH_PAGE.cmpMyPrograms}`,
          },
          {
            name: isLoadingProgram || isValidatingProgram ? '...' : program?.title,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
          },
          {
            name: isLoadingProject || isValidatingProject ? '...' : `Project: ${project?.title}`,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
          },
          { name: commsBreadCrumbsTitle.comms },
        ]}
      />
      {/* Page Header */}
      <Stack rowGap={15} flexDirection={'row'} alignItems={'stretch'}>
        <PageHeader
          title={communicationsHeader.title}
          description={communicationsHeader.description}
          hideDescription={hideDescription}
          sx={{
            mt: isShowNotification ? theme.spacing(20) : theme.spacing(breadcrumbsToTitleGap),
          }}
        />

        {/* Add Communication Button */}
        {/* Only visible to Project Editor and Above */}
        <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
          <Grid
            sx={{
              height: 'auto',
              display: 'flex',
              justifyContent: 'flex-end',
              width: '50%',
            }}
          >
            <OutlinedButton
              link={addCommLink}
              size="small"
              icon="material-symbols:add"
              sx={{
                height: theme.spacing(5),
                backgroundColor: theme.newPalette.neutrals[20],
                color: theme.newPalette.surface[97],
                border: theme.newPalette.neutrals[20],
                mt: 4,
              }}
            >
              Add Communication
            </OutlinedButton>
          </Grid>
        </RoleBasedGuard>
      </Stack>

      {/* Communications Insights */}
      {initialLoad && (
        <CommsInsightsSection
          rowGap={sectionChildrenGap}
          isLoading={isLoadingCommsInsights || isValidatingCommsInsights}
          sx={{ mt: theme.spacing(sectionToSectionGap) }}
          isCommunicationsDataEmpty={isprojectCommunicationsDataEmpty}
          handleExploreMore={handleExploreMore}
          id={projectId}
          level={LevelType.PROJECT}
          programId={programId}
          projectId={projectId}
        />
      )}
      {/* PLANNED COMMS - Communications and Engagement Effectiveness */}
      {initialLoad && (
        <CEPlannedSection
          programId={programId}
          projectId={projectId}
          headerHeight={headerHeight}
          rowGap={sectionChildrenGap}
          sx={{ mt: theme.spacing(sectionToSectionGap) }}
          hideDescription={hideDescription}
          showContent={showContent}
        />
      )}
      {/* Recommendations Ribbon */}
      {initialLoad && (
        <CERecommendationsRibbonSection
          hideDescription={hideDescription}
          rowGap={4}
          isLoading={
            isLoadingReferenceData ||
            isValidatingReferenceData ||
            isLoadingCommsRecommendationRibbon ||
            isValidatingCommsRecommendationRibbon ||
            isLoadingCommsInsights ||
            isValidatingCommsInsights
          }
          programId={programId}
          commsRecommendationRibbon={commsRecommendationRibbon || []}
          sx={{ mt: theme.spacing(sectionToSectionGap) }}
          showContent={showContent}
        />
      )}

      {/* Communication table */}
      <div ref={commsTableRef}>
        {initialLoad && (
          <CommsTable
            programId={programId}
            projectId={projectId}
            hideDescription={hideDescription}
            sx={{ mt: theme.spacing(sectionToSectionGap) }}
            showContent={showContent}
            filterCriteria={exploreData}
          />
        )}
      </div>
    </PageLayout>
  );
}

Communications.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default Communications;
