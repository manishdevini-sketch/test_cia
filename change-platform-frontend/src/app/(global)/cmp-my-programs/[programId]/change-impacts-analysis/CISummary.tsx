'use client';

// react
import { useState, useEffect } from 'react';

// mui
import { Box, Fade, Grid, Stack, useTheme } from '@mui/material';

// static
import {
  cISummaryHeading,
  ciImpactLevel,
  fadeInTimeout,
  overallCIRecommendationData,
  noDataMessageChangeImpactContent,
} from 'src/_cmp_static';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps, setupDataPayload, GraphName } from 'src/@types/organizationFilters';

// components
import { CISummary as CISummaryInfo } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-summary)/CISummary';
import { CISummaryProps } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-summary)/CISummarySection';
import { SectionTitle } from '@/stories/components/SectionTitle';

import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// hooks
import CISummaryTab from 'src/app/(global)/cmp-my-programs/[programId]/change-impacts-analysis/CISummaryTab';
import FilterDropdownCollections from '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections';

import useProgramChangeImpactSummary from 'src/hooks/backend/useProgramChangeImpactSummary';

export const CISummary = ({
  title,
  programId,
  organizationOptions,
  showContent,
  rowGap = 32,
  hideDescription,
  isFilterLoading,
}: CISummaryProps) => {
  const theme = useTheme();
  const currentUrl = window.location.href.split('#');
  const [showNoData, setShowNoData] = useState(false);
  const [summaryDataPayload, setsummaryDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(programId, LevelType.PROGRAM)
  );
  const [filterData, setFilterData] = useState<DataPayloadProps>(summaryDataPayload);

  const [value, setValue] = useState(currentUrl[1] === 'ciSummary' ? 1 : 0);
  const [defaultActiveTab, setDefaultActiveTab] = useState();

  const { overAllCISummary, errorCISummary, isLoadingCISummary, isValidatingCISummary } =
    useProgramChangeImpactSummary(programId, summaryDataPayload);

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

  const showChangeImpactSummaryGraph = (
    <Stack rowGap={rowGap}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
      >
        {isFilterLoading ? null : (
          <Box id="ciOrganization">
            <Stack direction={'row'} gap={1.25} flexWrap={'wrap'}>
              <FilterDropdownCollections
                programId={programId}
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
        {isLoadingCISummary || isValidatingCISummary ? null : overAllCISummary ? (
          <Grid
            container
            spacing={{ xl: 1.5, lg: 1.5, xs: 3 }}
            columns={{ xl: 12, lg: 12, xs: 9 }}
            alignItems="flex-end"
            justifyContent="flex-end"
          >
            <Grid item xl={12} lg={12} xs={12}>
              <CISummaryTab
                ProjectTitle={''}
                ProgramTitle={title}
                CISummaryData={overAllCISummary}
                page={'program'}
                programId={programId}
                defaultActiveTab={defaultActiveTab}
                setDefaultActiveTab={setDefaultActiveTab}
                value={value}
                setValue={setValue}
              />
            </Grid>
            <Grid item xl={3} xs={5} />
          </Grid>
        ) : (
          <NoDataMessage
            programId={programId}
            content={noDataMessageChangeImpactContent.summary}
            isFilterDataEmpty
          />
        )}
      </SkeletonLoading>
    </Stack>
  );

  const showChangeImpactSummaryGraphContent = errorCISummary ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageChangeImpactContent.summary}
      isLoadingError
    />
  ) : (
    showChangeImpactSummaryGraph
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Stack id="ciSummary" rowGap={rowGap}>
        <SectionTitle
          title={
            <Box>
              {overAllCISummary?.category?.totalCICount
                ? `${cISummaryHeading?.title} : ${overAllCISummary?.category?.totalCICount} total impact${overAllCISummary?.category?.totalCICount > 1 ? 's' : ''}`
                : `${cISummaryHeading?.title}`}
              <CISummaryInfo />
            </Box>
          }
          subtitle={cISummaryHeading?.description}
          hideDescription={hideDescription}
        />

        {showChangeImpactSummaryGraphContent}
      </Stack>
    </Fade>
  );
};
