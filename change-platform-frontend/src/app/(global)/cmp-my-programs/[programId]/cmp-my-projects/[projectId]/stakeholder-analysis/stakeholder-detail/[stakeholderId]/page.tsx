'use client';

// react
import { useEffect, useMemo, useState } from 'react';

// next
import { usePathname, useSearchParams } from 'next/navigation';

// @mui
import { Box, Stack, useTheme } from '@mui/material';

// hooks
import useStakeholderDetails from 'src/hooks/backend/useStakeholderDetails';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

// lodash
import _isEqual from 'lodash/isEqual';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { dispatch } from 'src/redux/store';
import { setStakeholderDetails } from 'src/redux/slices/stakeholder';

// layout
import Layout from 'src/layouts';
import PageLayout from 'src/layouts/PageLayout';

// components
import StakeholderOverview from '@/stakeholder-detail/(stakeholder-overview)/StakeholderOverview';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';
import { DetailsDetailsRowItem } from 'src/stories/components/DetailsDetails/DetailsDetailsRowItem';

// icons
import { SquareForeshadowIcon } from 'src/icons/detailIcons';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { StakeholderDetails } from 'src/validator/stakeholder';
import { STATUS } from 'src/layouts/global';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// mock
import {
  impactOptions,
  influenceOptions,
  stakeholderBreadcrumbsStatic,
} from 'src/_cmp_static/_cmp_stakeholder';

// hooks
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';
import useReferenceData from 'src/hooks/backend/useReferenceData';

// utils
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';

// fallback
import { fallbackStakeholderDetails } from 'src/fallback/cmp/stakeholder';

//  --------------------------------------------------------------------

export interface GenericChildProps {
  stakeholderDetails: StakeholderDetails;
  stakeholderTemporary: StakeholderDetails;
  setStakeholderTemporary: (stakeholder: StakeholderDetails) => void;
  isAddEntity: boolean;
  isEditMode: boolean;
  onDividerClick?: () => void;
  isErrorFree: boolean;
}

interface IStakeholderDetail {
  params: { programId: string; projectId: string; stakeholderId: string };
}
function StakeholderDetail({ params }: IStakeholderDetail) {
  const theme = useTheme();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const { programId, projectId, stakeholderId } = params;

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);

  const { stakeholderDetails: stakeholderDetailsData } = useStakeholderDetails(stakeholderId);

  const { projectNotification, mutateProjectNotification } = useProjectNotification();

  const { isOpenBanner, timeRemaining } = useSelector(
    (state: TRootState) => state.projectNotification
  );

  useEffect(() => {
    dispatch(setStakeholderDetails(stakeholderDetailsData));
  }, [stakeholderDetailsData]);

  const { referenceData } = useReferenceData({ projectId });
  const isAddEntityInit = searchParams?.get(`isAddEntity`)?.toLowerCase() === 'true';

  const activeStakeholderOverview = useSelector(
    (state: TRootState) => state.stakeholder.stakeholderDetails
  );

  // flag if the page state is dirty
  const [isDirty, setIsDirty] = useState(false);

  // stakeholderDetails data coming from redux state and used for displaying the values
  const [stakeholderDetails, setstakeholderDetails] = useState<StakeholderDetails>(
    fallbackStakeholderDetails
  );
  // stakeholderTemporary is for the onchange for the textfields
  const [stakeholderTemporary, setStakeholderTemporary] = useState<StakeholderDetails>(
    fallbackStakeholderDetails
  );

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Stakeholder }));
  }, []);

  useEffect(() => {
    const tempStakeholder = {
      ...activeStakeholderOverview,
    };
    setstakeholderDetails(tempStakeholder);
  }, [activeStakeholderOverview]);

  const [isEditMode] = useState<boolean>(isAddEntityInit);
  const [isAddEntity] = useState<boolean>(isAddEntityInit);
  const [isErrorFree] = useState<boolean>(true);

  useEffect(() => {
    setStakeholderTemporary(stakeholderDetails);
  }, [stakeholderDetails]);

  useEffect(() => {
    const isEqual = _isEqual(stakeholderDetails, stakeholderTemporary);
    setIsDirty(!isEqual);
  }, [stakeholderDetails, stakeholderTemporary]);

  const selectedInfluence = useMemo(
    () => influenceOptions.options.filter((item) => item.name === stakeholderTemporary?.influence),
    [stakeholderTemporary?.influence]
  );

  const selectedImpact = useMemo(
    () => impactOptions.options.filter((item) => item.name === stakeholderTemporary?.involvement),
    [stakeholderTemporary?.involvement]
  );

  const locationData = destructureLocationsByLevel(referenceData?.locations, 1);
  const locationValue = stakeholderTemporary?.location1?.map((item) => item.name) || [];

  const selectedLocations = useMemo(() => {
    // Ensure only location1 is returned
    const filteredLocations = locationData.filter((item) =>
      stakeholderTemporary?.location1?.some((location) => location.id === item.value)
    );
    return filteredLocations || [];
  }, [stakeholderTemporary?.location1, locationData]);

  const breadcrumbLinks = [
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
    {
      name: stakeholderBreadcrumbsStatic.stakeholderTitle,
      href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpStakeholderAnalysis}`,
    },
    {
      name: stakeholderDetails?.level04?.name,
    },
  ];

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (projectNotification && pathname?.includes(projectId)) {
      const interval = setInterval(() => {
        mutateProjectNotification();
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [projectNotification]);

  return (
    <PageLayout
      title="Stakeholder Detail"
      sx={{
        opacity: projectNotification?.status === STATUS.INPROGRESS ? 0.5 : 1,
        pointerEvents: projectNotification?.status === STATUS.INPROGRESS ? 'none' : 'auto',
      }}
    >
      <Box sx={{ mt: isOpenBanner ? '85px' : 0 }}>
        <Breadcrumbs links={breadcrumbLinks} />
      </Box>
      <Stack rowGap={11} sx={{ marginBottom: theme.spacing(13.125) }}>
        {/* Commented because it's not included in the showcase release */}
        {/*         
        <OutlinedButton size="small" link={`${cmpMyPrograms}/${programId}${cmpStakeholderAnalysis}`} icon={'ep:arrow-left'}>
          Back
        </OutlinedButton>
        */}
        <Stack rowGap={17.5}>
          <StakeholderOverview
            stakeholderDetails={stakeholderDetails}
            stakeholderTemporary={stakeholderTemporary}
            setStakeholderTemporary={setStakeholderTemporary}
            isAddEntity={isAddEntity}
            isEditMode={isEditMode}
            isErrorFree={isErrorFree}
          />

          <DetailsDetailsSection
            icon={<SquareForeshadowIcon />}
            title="Stakeholder parameters"
            isEditMode={false}
            isErrorFree={false}
            isRequired
          >
            {/* Row 1: Location */}
            <DetailsDetailsRowItem
              options={locationData}
              selectMode={false}
              multiSelectMode
              freeTextMode={false}
              isRequired={false}
              isEditMode={isEditMode}
              defaultSelection={selectedLocations}
              hasError={!isErrorFree}
              columnTitle="Location"
            />
            {/* Row 2: Influence */}
            <DetailsDetailsRowItem
              {...influenceOptions}
              selectMode
              multiSelectMode={false}
              freeTextMode={false}
              isRequired={false}
              isEditMode={isEditMode}
              defaultSelection={selectedInfluence}
              statusSelect
              hasError={!isErrorFree}
            />
            {/* Row 3: Impact */}
            <DetailsDetailsRowItem
              {...impactOptions}
              selectMode
              multiSelectMode={false}
              freeTextMode={false}
              isRequired={false}
              defaultSelection={selectedImpact}
              isEditMode={isEditMode}
              statusSelect
              hasError={!isErrorFree}
            />
            {/* Row 4: TGPS Link */}
            <DetailsDetailsRowItem
              columnTitle="TGPS Link"
              options={[]}
              openInNewTab
              selectMode={false}
              multiSelectMode={false}
              freeTextMode
              isRequired={false}
              isEditMode={false} // can't edit the TGPS link for now
              isTextLink
              isMultiLink={!!stakeholderDetails?.level04.name}
              multiFreeTextValue={stakeholderDetails?.zoneMap ? [stakeholderDetails?.zoneMap] : []}
              overrideLink={'https://orgplatform.accenture.com/#/login?to=%2fdashboard%2f'}
              freeTextValue={
                stakeholderDetails?.level04.name
                  ? `TGPS for ${stakeholderDetails?.level04.name}`
                  : ''
              }
              hasError={!isErrorFree}
              isDisabled={
                !stakeholderDetails?.level04.name ||
                stakeholderTemporary?.level04.name?.length === 0
              }
            />
            {/* Row 5: ISS Link */}
            <DetailsDetailsRowItem
              columnTitle={'Team Performance'}
              options={[]}
              overrideLink={'https://tpa.accenture.fableplus.com/auth'}
              selectMode={false}
              openInNewTab
              multiSelectMode={false}
              freeTextMode
              isRequired={false}
              isEditMode={false} // can't edit the ISS link for now
              isTextLink
              isMultiLink={stakeholderDetails?.teamPerformance !== undefined}
              multiFreeTextValue={
                stakeholderDetails?.teamPerformance ? [stakeholderDetails?.teamPerformance] : []
              }
              freeTextValue={stakeholderDetails?.teamPerformance ? `InsightScan` : ''}
              hasError={!isErrorFree}
              isDisabled={
                !stakeholderDetails?.teamPerformance ||
                stakeholderTemporary?.teamPerformance?.length === 0
              }
            />
          </DetailsDetailsSection>
        </Stack>
      </Stack>
    </PageLayout>
  );
}
// ----------------------------------------------------------------------

StakeholderDetail.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default StakeholderDetail;
