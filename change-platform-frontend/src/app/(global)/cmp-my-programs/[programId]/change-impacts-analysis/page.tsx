'use client';

// react
import React, { useEffect, useRef, useState } from 'react';

// @mui
import { Box, Stack, useTheme } from '@mui/material';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { updateColumnNames } from 'src/redux/slices/programChangeImpact';

// path
import { PATH_PAGE } from 'src/routes/paths';

// hooks
import useOrganizationFilter from 'src/hooks/backend/useOrganizationFilter';
import useProgram from 'src/hooks/backend/useProgram';
import useProgramChangeImpacts from 'src/hooks/backend/useProgramChangeImpacts';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useAuth from 'src/hooks/useAuth';
import useClientLabel from 'src/hooks/backend/useClientLabel';

// components
import CIInsights from '@/[programId]/change-impacts-analysis/CIInsights';

import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { PageHeader } from 'src/stories/components/PageHeader';
// layouts
import PageLayout from 'src/layouts/PageLayout';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { PageType } from 'src/@types/organizationFilters';

// static
import { cIMainHeadingProgram } from 'src/_cmp_static/_cmp_change_impacts';
import { projectBreadCrumbsTitle } from 'src/_cmp_static/_cmp_project_form';
import { setInsightSelectedStakeholder } from 'src/redux/slices/stakeholder';
import { sectionChildrenGap, sectionToSectionGap } from 'src/_cmp_static';
import { LevelType } from 'src/@types/global';

const CIPerceptionByStakeholder = React.lazy(
  () => import('@/[programId]/change-impacts-analysis/CIPerceptionByStakeholder')
);
const CISummary = React.lazy(() =>
  import('@/[programId]/change-impacts-analysis/CISummary').then((module) => ({
    default: module.CISummary,
  }))
);
const CITable = React.lazy(() =>
  import('@/[programId]/change-impacts-analysis/CITable').then((module) => ({
    default: module.CITable,
  }))
);
const CIRecommendation = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/change-impacts-analysis/CIRecommendation'
  ).then((module) => ({
    default: module.CIRecommendation,
  }))
);
const MostSignificant = React.lazy(() =>
  import(
    'src/app/(global)/cmp-my-programs/[programId]/change-impacts-analysis/MostSignificant'
  ).then((module) => ({
    default: module.default,
  }))
);

// ----------------------------------------------------------------------

interface IParams {
  params: { programId: string };
}
let filterNameValue: Array<string>[];
function ChangeImpactsAnalysisPage({ params }: IParams) {
  const theme = useTheme();
  const { programId } = params;
  const { isLoadingProgram, isValidatingProgram, program } = useProgram(programId);
  const { title } = program;
  const dispatch = useDispatch();
  const { clientInfo } = useAuth();
  const standardRowGap = theme.spacing(4);
  const cITableRef = useRef<HTMLDivElement | null>(null);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const insightSelectedStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );
  const { isPageDisabled, isLoaded } = useSelector((state: TRootState) => state.programNavigation);

  const [filterName, setFilterName] = useState<string[][]>([]);

  const { isLoadingOrganizationOption, isValidatingOrganizationOption, organizationOption } =
    useOrganizationFilter({
      clientId: clientInfo?.clientId,
      programId,
      pageType: PageType.ChangeImpact,
    });

  // master data
  const { referenceData, isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
    pageType: PageType.ChangeImpact,
  });

  const {
    ciProgramInsights,
    isLoadingCIInsights,
    isValidatingCIInsights,
    ciStakeholderGroupPerception,
    isLoadingCIStakeholderPerception,
    isValidatingCIStakeholderPerception,

    errorCIProgramInsights,
  } = useProgramChangeImpacts(programId);

  const { clientLabel } = useClientLabel();

  const [showContent, setShowContent] = useState<boolean>(true);
  const { programsProjects } = useSelector((state: TRootState) => state.programs);
  const programInfo = programsProjects.find((item) => item.id === programId);

  type CIProgramInsights = {
    [key: string]: { label: string | null; count?: number | null | undefined } | null;
  };

  // const cIcardData = ciProgramInsights;
  // Check if the CI project insights data is empty
  const isCIProgramInsightsDataEmpty = !Object.values(ciProgramInsights as CIProgramInsights).some(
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
  // const isCIProgramInsightsDataEmpty = false;
  useEffect(() => {
    if (insightSelectedStakeholder) {
      dispatch(setInsightSelectedStakeholder(null));
    }
  });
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
      setShowContent(programInfo?.ciCount !== 0 || false);
    }
  }, [
    isCIProgramInsightsDataEmpty,
    isLoadingCIInsights,
    isValidatingCIInsights,
    isLoadingReferenceData,
    isValidatingReferenceData,
    filterName,
  ]);

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.ChangeImpacts }));
    dispatch(updateColumnNames({ value: clientLabel }));
  }, [dispatch, clientLabel, filterName]);

  if (isPageDisabled[NavigationCategory.ChangeImpacts]) {
    return null;
  }

  const exploreMoreFunc = (name) => {
    filterNameValue = [name];
    setFilterName([name]);
    if (cITableRef && cITableRef.current) {
      cITableRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <PageLayout title={`${title} ${cIMainHeadingProgram.title}`}>
      <Stack rowGap={5}>
        <Breadcrumbs
          links={[
            { name: projectBreadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },
            {
              name: isLoadingProgram || isValidatingProgram ? '...' : title,
              href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
            },
            { name: cIMainHeadingProgram.title },
          ]}
        />

        <Stack rowGap={15}>
          {/* Change Impacts Title and Subtitle */}
          <PageHeader
            title={cIMainHeadingProgram.title}
            description={hideDescription ? '' : cIMainHeadingProgram.subtitle}
          />

          {initialLoad && ciProgramInsights && (
            <div style={{ width: '1520px', height: '620px', position: 'relative', right: '15%' }}>
              <MostSignificant
                ciProgramInsights={ciProgramInsights}
                handleExploreMore={exploreMoreFunc}
                level={LevelType.PROGRAM}
                projectName={''}
                ProjId={''}
                programId={programId}
                errorCIProgramInsights={errorCIProgramInsights}
                isCiEmpty={programInfo?.ciCount === 0}
                isLoadingCIInsights={
                  isLoadingCIInsights ||
                  isValidatingCIInsights ||
                  isLoadingReferenceData ||
                  isValidatingReferenceData
                }
              />
            </div>
          )}

          {/* Change Impacts Summary */}
          {initialLoad && (
            <CISummary
              title={title || ''}
              programId={programId}
              isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
              organizationOptions={organizationOption}
              showContent={showContent}
              rowGap={standardRowGap}
              hideDescription={hideDescription}
            />
          )}
          {/* Change impact recommendation */}
          {initialLoad && (
            <CIRecommendation
              programId={programId}
              showContent={showContent}
              rowGap={sectionChildrenGap}
              hideDescription={hideDescription}
              sx={{ mt: theme.spacing(sectionToSectionGap) }}
            />
          )}

          {/* Change Impacts Perception by Stakeholder */}
          {initialLoad && (
            <CIPerceptionByStakeholder
              ciStakeholderGroupPerception={ciStakeholderGroupPerception}
              programId={programId}
              rowGap={standardRowGap}
              organizationOptions={organizationOption}
              showContent={showContent}
              isFilterLoading={isLoadingOrganizationOption || isValidatingOrganizationOption}
              isLoading={isLoadingCIStakeholderPerception || isValidatingCIStakeholderPerception}
              hideDescription={hideDescription}
            />
          )}

          {/* Change Impacts Table */}
          {initialLoad && (
            <div ref={cITableRef}>
              <CITable
                programId={programId}
                hideDescription={hideDescription}
                showContent={showContent}
                filterName={filterName}
              />
            </div>
          )}
        </Stack>
      </Stack>
    </PageLayout>
  );
}

export default ChangeImpactsAnalysisPage;
