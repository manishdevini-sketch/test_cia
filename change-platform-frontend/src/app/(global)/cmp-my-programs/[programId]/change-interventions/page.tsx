'use client';

// @mui
import { Stack, useTheme } from '@mui/material';

// react
import React, { useEffect, useRef, useState } from 'react';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { updateColumnNames } from 'src/redux/slices/programCommunication';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';

// path
import { PATH_PAGE } from 'src/routes/paths';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProgram from 'src/hooks/backend/useProgram';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { LevelType } from 'src/@types/global';

// mock / strings
import { commsMainHeadingProgram } from 'src/_cmp_static/_cmp_communications';
import { projectBreadCrumbsTitle } from 'src/_cmp_static/_cmp_project_form';

// static
import { breadcrumbsToTitleGap, sectionChildrenGap, sectionToSectionGap } from 'src/_cmp_static';
import useProgramCommunications from 'src/hooks/backend/useProgramCommunications';

// components
const CEPlannedSection = React.lazy(() =>
  import('@/[programId]/change-interventions/(ce-planned)/CEPlannedSection').then((module) => ({
    default: module.CEPlannedSection,
  }))
);
const CETable = React.lazy(() =>
  import('@/[programId]/change-interventions/CETable').then((module) => ({
    default: module.CETable,
  }))
);
const CommsInsightsSection = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-insights)/CommsInsightsSection'
  ).then((module) => ({ default: module.CommsInsightsSection }))
);

// ----------------------------------------------------------------------

interface IParams {
  params: { programId: string };
}

let lastWord = '';
function CommunicationsPage({ params }: IParams) {
  const theme = useTheme();
  const { programId } = params;
  const { isLoadingProgram, isValidatingProgram, program } = useProgram(programId);
  const { title } = program;
  const dispatch = useDispatch();
  const { clientLabel } = useClientLabel();

  const { isPageDisabled } = useSelector((state: TRootState) => state.programNavigation);
  const commsTableRef = useRef<HTMLDivElement | null>(null);
  const [exploreData, setExploreData] = useState<string[][]>([]);
  const [initialLoad, setInitialLoad] = useState(false);
  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const { isLoadingProgramCommunicationsTable, isValidatingProgramCommunicationsTable } =
    useProgramCommunications(programId);

  const { programCommunicationTable } = useSelector((state: TRootState) => state.communication);

  const isprogramCommunicationsDataEmpty =
    !isLoadingProgramCommunicationsTable &&
    !isValidatingProgramCommunicationsTable &&
    !Object.values(programCommunicationTable || {}).some((value) => {
      if (!value) return false;

      if (typeof value === 'object') {
        return Object.values(value).some((prop) => prop);
      }

      return !!value;
    });

  const [selectedOptions, setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
  });

  const useProgramComm = (programId, category, period) =>
    useProgramCommunications(programId, {
      category,
      period,
    });

  useProgramComm(programId, 'delayed', 'Overall');
  useProgramComm(programId, 'upcoming', selectedOptions.upcoming[0]);
  useProgramComm(programId, 'completed', selectedOptions.completed[0]);

  const handleExploreMore = (data: string[]) => {
    setExploreData([data]);
    if (commsTableRef && commsTableRef.current) {
      commsTableRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );

  // Ensure scroll to top happens only in initial load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      if (commsTableRef && commsTableRef.current) {
        lastWord = getLastHashSegment();
        if (lastWord === '#CITable') {
          commsTableRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 100);
  }, [initialLoad]);

  // get offset of header for anchor navigation
  const headerHeight = document.getElementById('SubNavbar')?.offsetHeight;
  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });

  const getLastHashSegment = () => {
    const hash = window.location.hash; // e.g. "#/dashboard/settings/profile"
    const segments = hash.split('/');
    return segments[segments.length - 1]; // returns "profile"
  };

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Communications }));
    dispatch(updateColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel]);

  if (isPageDisabled[NavigationCategory.Communications]) {
    return null;
  }

  return (
    <PageLayout title={`${title} ${commsMainHeadingProgram.title}`}>
      <Stack rowGap={5} sx={{ marginBottom: '65px' }}>
        <Breadcrumbs
          links={[
            { name: projectBreadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },
            {
              name: isLoadingProgram || isValidatingProgram ? '...' : title,
              href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
            },
            { name: commsMainHeadingProgram.title },
          ]}
        />

        {/* Change Impacts Title and Subtitle */}
        <PageHeader
          title={commsMainHeadingProgram.title}
          description={hideDescription ? '' : commsMainHeadingProgram.subTitle}
          sx={{ mt: theme.spacing(breadcrumbsToTitleGap), width: '50%' }}
        />

        {/* Communications and Engagement- WYMK */}
        {initialLoad && (
          <CommsInsightsSection
            rowGap={sectionChildrenGap}
            id={programId}
            level={LevelType.PROGRAM}
            sx={{ mt: theme.spacing(sectionToSectionGap) }}
            isCommunicationsDataEmpty={isprogramCommunicationsDataEmpty}
            handleExploreMore={handleExploreMore}
            programId={programId}
            isProgramLevel
          />
        )}

        {/* Planned Communications and Engagement */}
        {initialLoad && (
          <CEPlannedSection
            programId={programId}
            headerHeight={headerHeight}
            rowGap={sectionChildrenGap}
            sx={{ mt: theme.spacing(sectionToSectionGap) }}
            hideDescription={hideDescription}
          />
        )}

        {/* Communication Table */}
        <div ref={commsTableRef}>
          {initialLoad && (
            <CETable
              programId={programId}
              hideDescription={hideDescription}
              filterCriteria={exploreData}
            />
          )}{' '}
        </div>
      </Stack>
    </PageLayout>
  );
}

export default CommunicationsPage;
