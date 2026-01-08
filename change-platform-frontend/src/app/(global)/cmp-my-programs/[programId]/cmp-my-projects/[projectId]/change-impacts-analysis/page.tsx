'use client';

// react
import { useEffect, useRef, useState } from 'react';

// @mui
import { Box, Stack, useTheme } from '@mui/material';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { TRootState } from 'src/redux/rootReducer';
import { updateColumnNames } from 'src/redux/slices/changeImpact';

// hooks
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useAuth from 'src/hooks/useAuth';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';

// sections
import { CIProjectInsightSection } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-project-insights)/CIProjectInsightSection';

import { CIStakeholderGroupPerception } from '@/change-impacts-analysis/(ci-stakeholder-perception)/StakeholderGroupPerception';
import ChangeImpactsTable from '@/change-impacts-analysis/(ci-table)/ChangeImpactsTable';

// layouts
import Layout from 'src/layouts';
import PageLayout from 'src/layouts/PageLayout';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { PageType } from 'src/@types/organizationFilters';

// static
import {
  breadcrumbsToTitleGap,
  cIMainHeading,
  ciBreadCrumbsTitle,
  sectionChildrenGap,
  sectionToSectionGap,
} from 'src/_cmp_static';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';
import React from 'react';

import { LevelType } from 'src/@types/global';
import NoProjectData from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/NoProjectData';

const MostSignificant = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/change-impacts-analysis/MostSignificant'
  ).then((module) => ({
    default: module.default,
  }))
);

const ChangeImpactRecommendation = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impacts-recommendation/ChangeImpactRecommendation'
  ).then((module) => ({
    default: module.ChangeImpactRecommendation,
  }))
);

const CISummarySection = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-summary)/CISummarySection'
  ).then((module) => ({
    default: module.CISummarySection,
  }))
);

export interface IParams {
  params: { programId: string; projectId: string };
}

// ----------------------------------------------------------------------
let filterNameValue: Array<string>[];
function ChangeImpactAnalysis({ params }: IParams) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { programId, projectId } = params;

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);
  const cITableRef = useRef<HTMLDivElement | null>(null);
  const { programsProjects } = useSelector((state: TRootState) => state.programs);
  const programInfo = programsProjects.find((item) => item.id === programId);
  const projectInfo = programInfo?.projects?.find((projectData) => projectData.id === projectId);
  const [filterName, setFilterName] = useState<string[][]>([]);
  const { clientInfo } = useAuth();

  const userInfoUId = clientInfo?.userInfoUId;

  const {
    ciProjectInsights,
    isLoadingCIInsights,
    isValidatingCIInsights,
    isLoadingCIStakeholderPerception,
    isValidatingCIStakeholderPerception,
    errorCIProjectInsights,
  } = useProjectChangeImpacts(projectId);

  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.ChangeImpact,
  });

  const { isOpenBanner } = useSelector((state: TRootState) => state.projectNotification);
  const { projectNotification } = useProjectNotification();

  const { clientLabel } = useClientLabel();

  const [showContent, setShowContent] = useState<boolean>(true);

  const { isPageDisabled, isLoaded } = useSelector((state: TRootState) => state.projectNavigation);

  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );

  type CIProjectInsights = {
    [key: string]: { label: string | null; count?: number | null } | null;
  };

  // Check if the CI project insights data is empty
  const isCIProjectInsightsDataEmpty = !Object.values(ciProjectInsights as CIProjectInsights).some(
    (value) => {
      if (value === null || value === undefined) return false;

      if (typeof value === 'object') {
        return Object.values(value).some(
          (prop) => prop !== null && prop !== undefined && prop !== '' && prop !== 0
        );
      }

      return !!value;
    }
  );
  const [initialLoad, setInitialLoad] = useState(false);
  useEffect(() => {
    setTimeout(() => {
      setInitialLoad(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (
      !isLoadingCIInsights &&
      !isValidatingCIInsights &&
      !isLoadingReferenceData &&
      !isValidatingReferenceData
    ) {
      setShowContent(projectInfo?.ciCount !== 0 || false);
    }
  }, [
    isCIProjectInsightsDataEmpty,
    isLoadingCIInsights,
    isValidatingCIInsights,
    isLoadingReferenceData,
    isValidatingReferenceData,
    filterName,
    ciProjectInsights,
    projectInfo,
  ]);

  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      projectId,
      pageType: PageType.ChangeImpact,
    });

  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.ChangeImpacts }));
    dispatch(updateColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel]);

  const projectTitle = isLoadingProject || isValidatingProject ? '...' : project.title;
  const programTitle = isLoadingProgram || isValidatingProgram ? '...' : program.title;

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  if (!isLoaded || isPageDisabled[NavigationCategory.ChangeImpacts]) {
    return null;
  }

  const exploreMoreFunc = (name) => {
    filterNameValue = [name];
    setFilterName([name]);
    if (cITableRef && cITableRef.current) {
      cITableRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isShowNotification =
    isOpenBanner &&
    projectNotification &&
    projectNotification?.createdBy === userInfoUId &&
    projectNotification?.projectId === projectId;

  return (
    <PageLayout title="Change impacts">
      <Breadcrumbs
        links={[
          {
            name: ciBreadCrumbsTitle.myPrograms,
            href: `${PATH_PAGE.cmpMyPrograms}`,
          },
          {
            name: programTitle,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
          },
          {
            name: `Project: ${projectTitle}`,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
          },
          { name: ciBreadCrumbsTitle.changeImpacts },
        ]}
      />
      <Stack rowGap={15}>
        {/* Change Impact Title and Subtitle */}
        <PageHeader
          title={cIMainHeading?.title}
          description={cIMainHeading?.subtitle}
          hideDescription={hideDescription}
          sx={{ mt: isShowNotification ? theme.spacing(20) : theme.spacing(breadcrumbsToTitleGap) }}
        />
        {ciProjectInsights?.mostImpactedLevel04Data == null || projectInfo?.ciCount == 0 ? (
          <div style={{ marginTop: '10%' }}>
            <NoProjectData
              programId={programId}
              projectId={projectId}
              page={'change impact analysis'}
            />
          </div>
        ) : (
          <div>
            {initialLoad && (
              <div
                style={{
                  width: '1520px',
                  height: '620px',
                  position: 'relative',
                  right: projectInfo?.ciCount === 0 ? 0 : '15%',
                }}
              >
                <MostSignificant
                  ciProgramInsights={ciProjectInsights}
                  handleExploreMore={exploreMoreFunc}
                  isLoadingCIInsights={
                    isLoadingCIInsights ||
                    isValidatingCIInsights ||
                    isLoadingReferenceData ||
                    isValidatingReferenceData
                  }
                  projectName={project.title}
                  ProjId={projectId}
                  programId={programId}
                  level={LevelType.PROJECT}
                  errorCIProgramInsights={errorCIProjectInsights}
                  isCiEmpty={projectInfo?.ciCount === 0}
                />
              </div>
            )}
            {/* Change Impacts Summary Section */}
            {initialLoad && projectInfo?.ciCount !== 0 && (
              <CISummarySection
                title={project.title}
                projectId={projectId}
                programId={programId}
                isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
                organizationOptions={organizationOption}
                showContent={showContent}
                rowGap={sectionChildrenGap}
                hideDescription={hideDescription}
                sx={{ mt: theme.spacing(sectionToSectionGap) }}
              />
            )}
            {/* Recommendation section */}
            {initialLoad && projectInfo?.ciCount !== 0 && (
              <ChangeImpactRecommendation
                projectId={projectId}
                programId={programId}
                showContent={showContent}
                rowGap={sectionChildrenGap}
                hideDescription={hideDescription}
                sx={{ mt: theme.spacing(sectionToSectionGap) }}
              />
            )}
            {/* Change Impacts Perception Section */}
            {initialLoad && projectInfo?.ciCount !== 0 && (
              <CIStakeholderGroupPerception
                showContent={showContent}
                projectId={projectId}
                programId={programId}
                rowGap={sectionChildrenGap}
                isLoading={isLoadingCIStakeholderPerception || isValidatingCIStakeholderPerception}
                isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
                organizationOptions={organizationOption}
                hideDescription={hideDescription}
                sx={{ mt: theme.spacing(sectionToSectionGap) }}
              />
            )}
            {/* Change Impact Table Section */}
            {initialLoad && projectInfo?.ciCount !== 0 && (
              <div ref={cITableRef}>
                <ChangeImpactsTable
                  programId={programId}
                  projectId={projectId}
                  showContent={showContent}
                  hideDescription={hideDescription}
                  sx={{ mt: theme.spacing(sectionToSectionGap) }}
                  filterName={filterName}
                />
              </div>
            )}
          </div>
        )}
      </Stack>
    </PageLayout>
  );
}

ChangeImpactAnalysis.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default ChangeImpactAnalysis;
