'use client';

import { useState, useEffect } from 'react';

// mui
import { Box, Fade, Grid, Stack, SxProps, useTheme } from '@mui/material';

// static
import {
  cISummaryHeading,
  ciImpactLevel,
  fadeInTimeout,
  overallCIRecommendationData,
} from 'src/_cmp_static';

// components
import { CISummary } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-summary)/CISummary';
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { TChartData } from 'src/stories/components/CISummarySection';

// validator
import { OrganizationOption } from 'src/validator/organization-filters';

// hooks

import useProjectChangeImpactSummary from 'src/hooks/backend/useProjectChangeImpactSummary';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps, setupDataPayload, GraphName } from 'src/@types/organizationFilters';
import CISummaryTab from '@/[programId]/change-impacts-analysis/CISummaryTab';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';
import { noDataMessageChangeImpactContent } from 'src/_cmp_static';

export interface CISummaryProps {
  activeChangeImpactScore?: TChartData[];
  projectId?: string;
  programId: string;

  organizationOptions: OrganizationOption;
  showContent: boolean;
  rowGap: string | number;
  hideDescription: boolean;
  sx?: SxProps;
  title?: string;
  isFilterLoading: boolean;
}

export const CISummarySection = ({
  title,
  projectId,
  programId,
  organizationOptions,
  showContent,
  rowGap = 32,
  hideDescription,
  sx,
  isFilterLoading,
}: CISummaryProps) => {
  const theme = useTheme();
  const currentUrl = window.location.href.split('#');
  const [showNoData, setShowNoData] = useState(false);
  const [summaryDataPayload, setsummaryDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(projectId ?? '', LevelType.PROJECT)
  );
  const [filterData, setFilterData] = useState<DataPayloadProps>(summaryDataPayload);

  const [value, setValue] = useState(currentUrl[1] === 'ciSummary' ? 1 : 0);

  const [defaultActiveTab, setDefaultActiveTab] = useState();

  const { overAllCISummary, errorCISummary, isLoadingCISummary, isValidatingCISummary } =
    useProjectChangeImpactSummary(projectId || '', undefined, summaryDataPayload);

  useEffect(() => {
    if (filterData) {
      setsummaryDataPayload({
        ...summaryDataPayload,
        ...filterData,
      });
    }
  }, [filterData]);

  useEffect(() => {
    if (currentUrl[1] === 'ciSummary') {
      const cISummary = document.getElementById('ciSummary');
      if (cISummary) {
        const offset = -80; // Adjust the offset as needed
        const top = cISummary.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  }, []);
  return (
    <Fade in={showContent} unmountOnExit>
      <Stack id="ciSummary" rowGap={rowGap} sx={sx}>
        <SectionTitle
          title={
            <Box>
              {overAllCISummary?.category?.totalCICount
                ? `${cISummaryHeading?.title} : ${overAllCISummary?.category?.totalCICount} total ${
                    overAllCISummary?.category?.totalCICount === 1 ? 'impact' : 'impacts'
                  }`
                : `${cISummaryHeading?.title}`}
              <CISummary />
            </Box>
          }
          subtitle={cISummaryHeading?.subtitle}
          hideDescription={hideDescription}
        />
        {errorCISummary ? (
          <NoDataMessage
            programId={programId}
            content={noDataMessageChangeImpactContent.summary}
            isLoadingError
          />
        ) : (
          <Stack rowGap={rowGap} minWidth="100%">
            <SkeletonLoading
              variant={SkeletonLoadingType.SECTION_TITLE}
              crossFadeChildren
              fadeInTimeout={fadeInTimeout}
            >
              {isFilterLoading ? null : (
                <Box id="ciOrganization">
                  <Stack direction={'row'} gap={1.25} flexWrap={'wrap'}>
                    <FilterDropdownCollections
                      projectId={projectId}
                      sectionName={GraphName.CISummary}
                      filterMetaData={organizationOptions}
                      postToServer={(data) => {
                        // Post API call for CISummary graph
                        setFilterData(data);
                      }}
                      setShowNoData={setShowNoData}
                    />
                  </Stack>
                </Box>
              )}
            </SkeletonLoading>

            <SkeletonLoading
              variant={SkeletonLoadingType.GRAPH}
              crossFadeChildren
              fadeInTimeout={fadeInTimeout}
            >
              {isLoadingCISummary || isValidatingCISummary ? null : (
                <Grid
                  container
                  spacing={{ xl: 1.5, lg: 1.5, xs: 3 }}
                  columns={{ xl: 12, lg: 12, xs: 9 }}
                  alignItems="flex-end"
                  justifyContent="flex-end"
                >
                  <Grid item xl={12} lg={12} md={12} xs={9}>
                    <CISummaryTab
                      ProjectTitle={title}
                      ProgramTitle={''}
                      page={'project'}
                      CISummaryData={overAllCISummary}
                      programId={programId}
                      projectId={projectId}
                      defaultActiveTab={defaultActiveTab}
                      setDefaultActiveTab={setDefaultActiveTab}
                      value={value}
                      setValue={setValue}
                    />
                  </Grid>
                  <Grid item xl={3} xs={5} />
                </Grid>
              )}
            </SkeletonLoading>
          </Stack>
        )}
      </Stack>
    </Fade>
  );
};
