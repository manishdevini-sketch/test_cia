'use client';

// react
import { useEffect } from 'react';

// lodash
import _ from 'lodash';

// next
import { useSearchParams } from 'next/navigation';

// @mui
import { Box, Grid } from '@mui/material';

// redux
import { useDispatch } from 'react-redux';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { PageHeader } from 'src/stories/components/PageHeader';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import UploadsTable from '@/[programId]/previous-uploads/(uploads-table)/UploadsTable';
import { OutlinedButton } from 'src/stories/components/Button/OutlinedButton';

// layouts
import PageLayout from 'src/layouts/PageLayout';
import Layout from 'src/layouts';

// mock
import { previousUploadsHeading } from 'src/_cmp_mock';

// static
import { cIMainHeading, stakeholderAnalysisContent } from 'src/_cmp_static';

// types
import { UploadTypes } from 'src/@types/upload';
import { NavigationCategory } from 'src/@types/navigation';

// ----------------------------------------------------------------------

const mapTypeToCategory = (type: UploadTypes) => {
  if (type === UploadTypes.ChangeImpact) {
    return NavigationCategory.ChangeImpacts;
  }
  if (type === UploadTypes.Stakeholder) {
    return NavigationCategory.Stakeholder;
  }
  return NavigationCategory.ChangeImpacts;
};

function PreviousUploads() {
  const searchParams = useSearchParams();

  const uploadType = searchParams?.get('type') as UploadTypes;

  // TODO This page is currently not in use. This is just a placeholder
  const activeId = 'PLACEHOLDER';
  const activeProgramDisplayName = 'PLACEHOLDER';

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: mapTypeToCategory(uploadType) }));
  }, []);

  const {
    cmpMyPrograms,
    insightsDashboard,
    changeImpactsAnalysis,
    bulkUpload,
    cmpStakeholderAnalysis,
  } = PATH_PAGE;

  const previousCrumb = (() => {
    switch (uploadType) {
      case UploadTypes.ChangeImpact:
        return {
          name: `${cIMainHeading.title}`,
          href: `${cmpMyPrograms}/${activeId}${changeImpactsAnalysis}`,
        };
      case UploadTypes.Stakeholder:
        return {
          name: `${stakeholderAnalysisContent.overall.title}`,
          href: `${cmpMyPrograms}/${activeId}${cmpStakeholderAnalysis}`,
        };
      default:
        return {
          name: 'Bulk Upload',
          href: '/',
        };
    }
  })();

  return (
    <PageLayout title={previousCrumb.name}>
      <Breadcrumbs
        links={[
          { name: 'Home', href: insightsDashboard },
          { name: 'Programs overview', href: cmpMyPrograms },
          {
            name: activeProgramDisplayName,
            href: `${cmpMyPrograms}/${activeId}`,
          },
          previousCrumb,
          { name: `Bulk upload` },
        ]}
      />
      <Grid container rowSpacing={2} mt={4}>
        <Box sx={{ position: 'relative' }}>
          <OutlinedButton
            // make this depending on query param
            size={'small'}
            link={`${cmpMyPrograms}/${activeId}${changeImpactsAnalysis}${bulkUpload}`}
            icon={'ep:arrow-left'}
          >
            Back
          </OutlinedButton>
        </Box>

        <Grid container rowSpacing={4} mt={2}>
          <Grid item xs={9}>
            <PageHeader
              title={previousUploadsHeading.title}
              description={previousUploadsHeading.subTitle}
            />
          </Grid>
        </Grid>

        <UploadsTable type={uploadType} />
      </Grid>
    </PageLayout>
  );
}

PreviousUploads.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default PreviousUploads;
