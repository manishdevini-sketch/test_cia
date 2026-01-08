'use client';

// react
import { useEffect, useState } from 'react';

// navigation
import { useRouter } from 'next/navigation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// @mui
import { Grid, Stack, useTheme } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// types
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { NavigationCategory } from 'src/@types/navigation';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { LevelType } from 'src/@types/global';

// components
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { OutlinedButton } from 'src/stories/components/Button';
import { PageHeader } from 'src/stories/components/PageHeader';
import { CommsInsightsSection } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-insights)/CommsInsightsSection';

// static
import {
  breadcrumbsToTitleGap,
  fadeInTimeout,
  projectBreadCrumbsTitle,
  projectInsightsData,
  sectionChildrenGap,
} from 'src/_cmp_static';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// custom component
import NoProjectData from '@/[projectId]/NoProjectData';
import { MostSignificant } from '@/[programId]/change-impacts-analysis/MostSignificant';
import { StakeholderProjectInsights } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-project-insights)/StakeholderProjectInsights';
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';

// hooks
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';
import useAuth from 'src/hooks/useAuth';

// auth
import { ProjectEditorAccess } from 'src/auth/role-access-groups';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';

// utils
import TabInsight from '@/stories/components/TabInsight/TabInsight';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';
import {
  setChangeImpactFiler,
  setCommunicationsFiler,
  setOrgLevel3Filter,
} from 'src/redux/slices/program';
import { SectionTitle } from '@/stories/components/SectionTitle';
import useProjectCIInsights from 'src/hooks/backend/useProjectCIInsights';
import useProjectCommsInsights from 'src/hooks/backend/useProjectCommsInsights';
import useProjectCommsTable from 'src/hooks/backend/useProjectCommsTable';
import useProjectStakeholderInsights from 'src/hooks/backend/useProjectStakeholderInsights';

// ----------------------------------------------------------------------

interface IParams {
  params: {
    projectId: string;
    programId: string;
  };
}

const CommsTabWrapper = ({ programId, projectId, selectedOptions, handleExploreMoreComms }) => {
  const { isLoadingCommsInsights, isValidatingCommsInsights } = useProjectCommsInsights(projectId);
  const { communicationTable } = useProjectCommsTable(projectId);

  const isprojectCommunicationsDataEmpty = !Object.values(communicationTable || {}).some(
    (value) => {
      if (!value) return false;

      if (typeof value === 'object') {
        return Object.values(value).some((prop) => prop);
      }

      return !!value;
    }
  );

  const useProjectComm = (_projectId, category, period) =>
    useProjectCommsInsights(projectId, {
      category,
      period,
    });

  useProjectComm(projectId, 'delayed', 'Overall');
  useProjectComm(projectId, 'upcoming', selectedOptions.upcoming[0]);
  useProjectComm(projectId, 'completed', selectedOptions.completed[0]);

  return (
    <CommsInsightsSection
      isOverview
      rowGap={sectionChildrenGap}
      isLoading={isLoadingCommsInsights || isValidatingCommsInsights}
      isCommunicationsDataEmpty={isprojectCommunicationsDataEmpty}
      handleExploreMore={handleExploreMoreComms}
      id={projectId}
      level={LevelType.PROJECT}
      programId={programId}
      projectId={projectId}
    />
  );
};

const CITabWrapper = ({ projectId, project, projectInfo, handleExploreMoreCI }) => {
  const { ciProjectInsights, errorCIProjectInsights, isLoadingCIInsights, isValidatingCIInsights } =
    useProjectCIInsights(projectId);

  return (
    <MostSignificant
      isOverview
      ciProgramInsights={ciProjectInsights}
      handleExploreMore={handleExploreMoreCI}
      isLoadingCIInsights={isLoadingCIInsights || isValidatingCIInsights}
      level={LevelType.PROJECT}
      projectName={project?.title}
      programId={''}
      ProjId={projectId}
      isCiEmpty={projectInfo?.ciCount === 0}
      errorCIProgramInsights={errorCIProjectInsights}
    />
  );
};

function CmpProjectDetail({ params }: IParams) {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { programId, projectId } = params;

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
  });

  const { clientLabel } = useClientLabel();
  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState(0);

  const { title, description } = project;

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Overview }));
  }, []);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const { programsProjects } = useSelector((state: TRootState) => state.programs);
  const programInfo = programsProjects.find((item) => item.id === programId);
  const projectInfo = programInfo?.projects?.find((projectData) => projectData.id === projectId);
  const { isOpenBanner } = useSelector((state: TRootState) => state.projectNotification);
  const { projectNotification } = useProjectNotification();

  const { isLoadingStakeholderInsights, isValidatingStakeholderInsights } =
    useProjectStakeholderInsights(projectId);

  // stakeholder table
  const { stakeholderTable } = useSelector((state: TRootState) => state.stakeholder);
  const [selectedOptions, _setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
  });
  // Utility function to check if projectInsights is empty

  const handleExploreMoreComms = (data: any) => {
    dispatch(setCommunicationsFiler(data));
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpCommunications}#CITable`
    );
  };

  const projectInsightComms = (
    <CommsTabWrapper
      programId={programId}
      projectId={projectId}
      selectedOptions={selectedOptions}
      handleExploreMoreComms={handleExploreMoreComms}
    />
  );

  const handleExploreMoreCI = (data: any) => {
    dispatch(setChangeImpactFiler([data]));
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}#CITable`
    );
  };

  const projectInsightCI = (
    <CITabWrapper
      projectId={projectId}
      project={project}
      projectInfo={projectInfo}
      handleExploreMoreCI={handleExploreMoreCI}
    />
  );

  // Stakeholder Insights Card
  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );
  const isStakeholderDataEmpty = stakeholderData.length < 1 || stakeholderTable.length < 1;

  const handleExploreMoreSG = (data: string[]) => {
    dispatch(setOrgLevel3Filter(data));
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpStakeholderAnalysis}#stakeholderTable`
    );
  };

  const projectStakeholderInsights = (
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
      handleExploreMore={handleExploreMoreSG}
    />
  );

  const isDraft = project && project?.status === 'Draft';
  const tabs = [
    { label: clientLabel.level04, content: projectStakeholderInsights },
    { label: 'Change Impacts', content: projectInsightCI },
    { label: 'Change interventions', content: projectInsightComms },
  ];
  const projectOverviewSection = (
    <Grid container spacing={1.25} mt={0} width={'100%'}>
      <TabInsight
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(tabIndex) => setActiveTab(tabIndex)}
      />
    </Grid>
  );

  const isShowNotification =
    isOpenBanner &&
    projectNotification &&
    projectNotification?.createdBy === userInfoUId &&
    projectNotification?.projectId === projectId;

  return (
    <PageLayout title={`Project Overview`}>
      <Breadcrumbs
        links={[
          { name: projectBreadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },
          {
            name:
              isLoadingProgram || isValidatingProgram || !program || program?.title === undefined
                ? '...'
                : program?.title,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
          },
          {
            name: `Project: ${isLoadingProgram || isValidatingProgram || !project || title === undefined ? '...' : title}`,
          },
        ]}
      />

      <Stack direction="column" rowGap={4}>
        <SkeletonLoading
          variant={SkeletonLoadingType.SECTION_TITLE}
          crossFadeChildren
          fadeInTimeout={fadeInTimeout}
          sx={{ mt: isShowNotification ? theme.spacing(20) : theme.spacing(breadcrumbsToTitleGap) }}
        >
          {isLoadingProject || isValidatingProject ? null : (
            <PageHeader
              title={
                <>
                  {title}
                  <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
                    {/* only Project Editors and above can see the edit button */}
                    <OutlinedButton
                      size={'small'}
                      icon={'material-symbols:edit-outline'}
                      link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${project?.projectId}${PATH_PAGE.editProject}`}
                      sx={{
                        display: 'inline-flex',
                        marginLeft: {
                          xl: theme.spacing(2.5),
                          lg: theme.spacing(1),
                          md: theme.spacing(1),
                        },
                        minWidth: '120px',
                        alignItems: 'center',
                        textTransform: 'none',
                        marginBottom: theme.spacing(0.35),
                      }}
                    >
                      Edit project
                    </OutlinedButton>
                  </RoleBasedGuard>
                </>
              }
              description={description}
              hideDescription={hideDescription}
              sx={{ display: 'flex', alignItems: 'center' }}
            />
          )}
        </SkeletonLoading>
        <Stack direction="column" rowGap={6}>
          {isDraft || projectInfo === undefined || projectInfo?.sgCount === 0 ? (
            <>
              <SectionTitle
                title={projectInsightsData?.title}
                subtitle={projectInsightsData?.subTitle ?? ''}
                hideDescription={hideDescription}
              />
              <NoProjectData
                projectId={projectId}
                programId={programId}
                page="stakeholder analysis"
                isStakeholderDataEmpty
              />
            </>
          ) : (
            projectOverviewSection
          )}
        </Stack>
      </Stack>
    </PageLayout>
  );
}

export default CmpProjectDetail;
