/* eslint-disable react-hooks/rules-of-hooks */

'use client';

// @mui
import { useTheme, Stack } from '@mui/material';

// react
import { useEffect, useRef, useState } from 'react';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { TRootState } from 'src/redux/rootReducer';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { LevelType } from 'src/@types/global';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';
import { OutlinedButton } from 'src/stories/components/Button';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from '@/stories/components/SkeletonLoading/SkeletonLoading';

// static data
import {
  breadCrumbsTitle,
  breadcrumbsToTitleGap,
  fadeInTimeout,
  sectionChildrenGap,
} from 'src/_cmp_static';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// utils
import { replaceLinkKeyWithValue } from 'src/utils/replaceLinkKeyWithValue';
import TabInsight from '@/stories/components/TabInsight/TabInsight';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';

// page component
import MyProjects from 'src/app/(global)/cmp-my-programs/[programId]/MyProjects';
import { IStakeholderOptionData } from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';
import { CommsInsightsSection } from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-insights)/CommsInsightsSection';
import { MostSignificant } from '@/[programId]/change-impacts-analysis/MostSignificant';
import StakeholderInsightsSection from 'src/app/(global)/cmp-my-programs/[programId]/stakeholder-analysis/StakeholderInsightsSection';

// hooks
import useProgram from 'src/hooks/backend/useProgram';
import { useRouter } from 'next/navigation';
import useReferenceData from 'src/hooks/backend/useReferenceData';

// RBAC
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProgramEditorAccess } from 'src/auth/role-access-groups';
import {
  setChangeImpactFiler,
  setCommunicationsFiler,
  setOrgLevel3Filter,
} from 'src/redux/slices/program';

import useProgramCommunicationsTable from 'src/hooks/backend/useProgramCommunicationTable';
import useProgramInsightsOverview from 'src/hooks/backend/useProgramCommsInsights';
import useProgramCIInsights from 'src/hooks/backend/useProgramCIInsights';
import useProgramStakeholderInsights from 'src/hooks/backend/useProgramStakeholderInsights';

// ----------------------------------------------------------------------

interface IParams {
  params: { programId: string };
}

const CommsTabWrapper = ({ programId, selectedOptions, handleExploreMoreComms }) => {
  const { isLoadingCommsInsights, isValidatingCommsInsights } =
    useProgramInsightsOverview(programId);
  const { programCommunicationTable } = useProgramCommunicationsTable(programId);
  const isprogramCommunicationsDataEmpty = !Object.values(programCommunicationTable || {}).some(
    (value) => {
      if (!value) return false;

      if (typeof value === 'object') {
        return Object.values(value).some((prop) => prop);
      }

      return !!value;
    }
  );
  const useProgramComm = (programId, category, period) =>
    useProgramInsightsOverview(programId, {
      category,
      period,
    });

  useProgramComm(programId, 'delayed', 'Overall');
  useProgramComm(programId, 'upcoming', selectedOptions.upcoming[0]);
  useProgramComm(programId, 'completed', selectedOptions.completed[0]);

  return (
    <CommsInsightsSection
      rowGap={sectionChildrenGap}
      isLoading={isLoadingCommsInsights || isValidatingCommsInsights}
      isCommunicationsDataEmpty={isprogramCommunicationsDataEmpty}
      handleExploreMore={handleExploreMoreComms}
      id={programId}
      level={LevelType.PROGRAM}
      programId={programId}
      isProgramLevel
    />
  );
};
const CITabWrapper = ({ programId, program, programInfo, handleExploreMoreCI }) => {
  const { ciProgramInsights, errorCIProgramInsights, isLoadingCIInsights, isValidatingCIInsights } =
    useProgramCIInsights(programId);

  const useProgramCI = (programId) => useProgramCIInsights(programId);
  useProgramCI(programId);

  return (
    <MostSignificant
      isOverview
      ciProgramInsights={ciProgramInsights}
      handleExploreMore={handleExploreMoreCI}
      errorCIProgramInsights={errorCIProgramInsights}
      isLoadingCIInsights={isLoadingCIInsights || isValidatingCIInsights}
      level={LevelType.PROGRAM}
      projectName={program.title}
      programId={''}
      ProjId={''}
      isCiEmpty={programInfo?.ciCount === 0}
    />
  );
};

function CmpProgramDetail({ params }: IParams) {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState(0);

  const { programId } = params;

  // useRef to track the previous programId
  const prevProgramIdRef = useRef<string | null>(null);

  // Determine if the programId has changed
  const isProgramIdChanged = prevProgramIdRef.current !== programId;

  // Conditionally call useProgram only if programId has changed
  const programHook = useProgram(isProgramIdChanged ? programId : '');

  const { isLoadingProgram, isValidatingProgram, program, errorProgram } = programHook;

  const { programsProjects } = useSelector((state: TRootState) => state.programs);
  const programInfo = programsProjects.find((item) => item.id === programId);
  // Update the prevProgramIdRef after the programId has changed
  useEffect(() => {
    if (isProgramIdChanged) {
      prevProgramIdRef.current = programId;
    }
  }, [programId, isProgramIdChanged]);

  const [selectedOptions, setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
    needsAttention: ['This month'],
    mostImpacted: ['This month'],
  });

  // Stakeholder insights
  const { isLoadingStakeholderInsights, isValidatingStakeholderInsights } =
    useProgramStakeholderInsights(programId);

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
  });
  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );
  const useProgramSG = (id, category, period) =>
    useProgramStakeholderInsights(id, { category, period });

  useProgramSG(programId, 'needsAttention', selectedOptions.needsAttention[0]);
  useProgramSG(programId, 'mostImpacted', selectedOptions.mostImpacted[0]);

  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );

  const isStakeholderDataEmpty = stakeholderData.length < 1;
  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });
  const handleExploreMoreSG = (data: string[]) => {
    dispatch(setOrgLevel3Filter(data));
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpStakeholderAnalysis}#stakeholderTable`
    );
  };

  const handleExploreMoreCI = (data: any) => {
    dispatch(setChangeImpactFiler([data]));
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.changeImpactsAnalysis}#CITable`
    );
  };

  const handleExploreMoreComms = (data: any) => {
    dispatch(setCommunicationsFiler(data));
    router.push(`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpCommunications}#CITable`);
  };

  let isdisableTab: boolean = false;

  isdisableTab = !!(programInfo === undefined || programInfo?.sgCount === 0);

  const programInsightsSG = (
    <StakeholderInsightsSection
      programId={programId}
      isLoadingStakeholderInsights={isLoadingStakeholderInsights}
      isValidatingStakeholderInsights={isValidatingStakeholderInsights}
      isStakeholderDataEmpty={isStakeholderDataEmpty}
      handleExploreMore={handleExploreMoreSG}
      isProgramLevel
    />
  );

  // Change Impacts insights
  const programInsightsCI = (
    <CITabWrapper
      programId={programId}
      program={program}
      programInfo={programInfo}
      handleExploreMoreCI={handleExploreMoreCI}
    />
  );

  // Communications insights
  const programInsightsComms = (
    <CommsTabWrapper
      programId={programId}
      selectedOptions={selectedOptions}
      handleExploreMoreComms={handleExploreMoreComms}
    />
  );

  // Program Overview Insights Tabs
  const programTabs = [
    { label: 'Org level 3', content: programInsightsSG },
    { label: 'Change Impacts', content: programInsightsCI },
    { label: 'Change interventions', content: programInsightsComms },
  ];

  // redirect to 404 page if there was an error loading the program
  if (!isLoadingProgram && !isValidatingProgram && errorProgram) {
    // throw new Error(errorProgram);
    router.push(PATH_PAGE.page404);
  }

  const { title, description } = program;

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Overview }));
  }, []);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  return (
    // I removed the title because of double-rendering
    <PageLayout title={`Programs Overview - Project Overview`}>
      <Breadcrumbs
        links={[
          { name: breadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },
          { name: isLoadingProgram || isValidatingProgram ? '...' : program?.title },
        ]}
      />

      {/* Title and subtitle */}
      <Stack direction="column" rowGap={4}>
        <SkeletonLoading
          variant={SkeletonLoadingType.SECTION_TITLE}
          crossFadeChildren
          fadeInTimeout={fadeInTimeout}
          sx={{ mt: theme.spacing(breadcrumbsToTitleGap) }}
        >
          {isLoadingProgram || isValidatingProgram ? null : (
            <PageHeader
              title={
                <>
                  {title}
                  <RoleBasedGuard allowedRoles={ProgramEditorAccess}>
                    <OutlinedButton
                      link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.editProgram}`}
                      sx={{
                        display: 'inline-flex',
                        marginLeft: theme.spacing(2.5),
                        marginBottom: theme.spacing(0.35),
                        minWidth: 'auto',
                      }}
                      size={'small'}
                      icon={'material-symbols:edit-outline'}
                    >
                      Edit program
                    </OutlinedButton>
                  </RoleBasedGuard>
                </>
              }
              description={hideDescription ? '' : description}
              sx={{ display: 'flex', alignItems: 'center' }}
            />
          )}
        </SkeletonLoading>

        <Stack direction="column" rowGap={16}>
          <TabInsight
            tabs={programTabs}
            activeTab={activeTab}
            onTabChange={(tabIndex) => setActiveTab(tabIndex)}
            isdisableTab={isdisableTab}
          />

          {/* My projects list section */}
          <MyProjects programId={programId} />
        </Stack>
      </Stack>
    </PageLayout>
  );
}

export default CmpProgramDetail;
