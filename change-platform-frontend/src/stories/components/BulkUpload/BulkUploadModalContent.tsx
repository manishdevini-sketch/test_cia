'use-client';

// mui
import { Grid, Stack, SxProps, Typography, useTheme, styled } from '@mui/material';

// react
import { useCallback, useState } from 'react';

// components
import { BulkUpload, IBulkUpload } from 'src/stories/components/BulkUpload/BulkUpload';
import { OutlinedButton } from 'src/stories/components/Button';
import { Tooltip } from '@/stories/components/Tooltip';

// static
import {
  bulkUploadSteps,
  exportDataTitle,
  instructionData,
  latestDownload,
  latestUpload,
  manageDataSelector,
  noFileDownload,
} from 'src/_cmp_static';

// utils
import dateFormats from 'src/theme/dates';
import { formatDate } from 'src/utils/formatTime';
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';

// context
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// hooks
import useBulkUpload from 'src/hooks/backend/useBulkUpload';
import useProjects from 'src/hooks/backend/useProjects';
import usePrograms from 'src/hooks/backend/usePrograms';
import useAuth from 'src/hooks/useAuth';

interface IUploadDownload {
  type: string;
  fileName: string | null;
  lastModifiedBy: string;
  lastModifiedOn: string;
  status: string;
  transactionType: string;
}

export interface IBulkUploadModalContent extends IBulkUpload {
  shouldShowModalContent?: boolean;
  sx?: SxProps;
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.regular.m,
  lineHeight: '23.52px',
}));

export const BulkUploadModalContent = ({
  state,
  file,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadSx,
  shouldShowModalContent = false,
  sx,
}: IBulkUploadModalContent) => {
  const theme = useTheme();
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);

  const { selectedProgram, selectedProject, selectedTopic } = useBulkUploadModal();
  const showModalContent =
    shouldShowModalContent || (selectedProgram && selectedTopic && selectedProject);

  const { uploadDownloadData, isLoadingUploadDownload, handleExcelDownload, fetchTemplates } =
    useBulkUpload(selectedProgram, selectedProject, selectedTopic);

  const uploadedData: IUploadDownload[] = Array.isArray(uploadDownloadData)
    ? uploadDownloadData.filter((item) => item.transactionType === 'Upload')
    : [];
  const downloadData: IUploadDownload[] = Array.isArray(uploadDownloadData)
    ? uploadDownloadData.filter((item) => item.transactionType === 'Download')
    : [];

  const { programs } = usePrograms();
  const { projects } = useProjects(selectedProgram);

  const [uploadOverride, setUploadOverride] = useState(false);

  // get user data from AuthContext
  const { enterpriseUserAccount } = useAuth();

  const program = programs?.find((item) => item.id === selectedProgram);
  const programName = program ? program.title : '';
  const projectData = projects?.find((item) => item.id === selectedProject);
  const projectName = projectData ? projectData.title : '';

  let topicName = '';
  switch (selectedTopic) {
    case TopicsEnum.STAKEHOLDER:
      topicName = 'Stakeholder Analysis';
      break;
    case TopicsEnum.COMMUNICATION:
      topicName = 'Communications';
      break;
    case TopicsEnum.CHANGEIMPACT:
    default:
      topicName = 'Change Impacts';
      break;
  }

  const truncatedTitle = (title: string) =>
    title.length > 40 ? (
      <Tooltip title={title} filteredPlacement="top-end" arrow size="small">
        {shortenToDisplayLength(title, 40)}
      </Tooltip>
    ) : (
      title
    );

  const handleClick = async () => {
    setIsLoadingTemplate(true);
    fetchTemplates().then((data) => {
      handleExcelDownload(data, false);
      setIsLoadingTemplate(false);
    });
  };

  return (
    <Stack
      rowGap={5}
      direction="column"
      alignItems="flex-start"
      sx={{
        borderRadius: 2,
        backgroundColor: theme.palette.grey[0],
        p: 4,
        color: theme.newPalette.texts[20],
        position: 'relative',
        ...sx,
      }}
    >
      {showModalContent ? (
        <>
          <Typography variant="largeGraphTitle" sx={{ lineHeight: theme.spacing(3.5) }}>
            {truncatedTitle(programName)} / {truncatedTitle(projectName)} /{' '}
            {truncatedTitle(topicName)}
          </Typography>

          <Stack rowGap={2}>
            <Stack>
              <Typography sx={{ ...theme.typography.bodyMediumSmallCard, pb: 1 }}>
                {bulkUploadSteps.step1}
              </Typography>
              {!isLoadingTemplate && downloadData.length > 0 ? (
                downloadData?.map((item) => (
                  <StyledTypography key={item.lastModifiedOn}>
                    {latestDownload}{' '}
                    {formatDate(item.lastModifiedOn, dateFormats.uploadDownloadForm)} by{' '}
                    {item.lastModifiedBy}
                  </StyledTypography>
                ))
              ) : (
                <StyledTypography>
                  {latestDownload} {noFileDownload}
                </StyledTypography>
              )}
              {!isLoadingTemplate && uploadedData.length > 0 ? (
                uploadedData?.map((item) => (
                  <StyledTypography key={item.lastModifiedOn}>
                    {uploadOverride
                      ? `${latestUpload} ${formatDate(
                          new Date(),
                          dateFormats.uploadDownloadForm
                        )} by ${enterpriseUserAccount?.firstName} ${
                          enterpriseUserAccount?.lastName
                        }`
                      : `${latestUpload} ${formatDate(
                          item.lastModifiedOn,
                          dateFormats.uploadDownloadForm
                        )} by ${item.lastModifiedBy}`}
                  </StyledTypography>
                ))
              ) : (
                <StyledTypography>
                  {latestUpload} {noFileDownload}
                </StyledTypography>
              )}
            </Stack>
            <Grid item xs={8}>
              <OutlinedButton
                size="small"
                sx={{ borderRadius: theme.spacing(12.5) }}
                onClick={handleClick}
                disabled={isLoadingTemplate}
                aria-label={manageDataSelector.exportBtnAltText}
              >
                {isLoadingTemplate ? 'Fetching...' : exportDataTitle}
              </OutlinedButton>
            </Grid>
          </Stack>

          <Stack>
            <Typography sx={{ ...theme.typography.bodyMediumSmallCard, pb: 1 }}>
              {bulkUploadSteps.step2}
            </Typography>
            {instructionData?.map((item) => (
              <StyledTypography key={item.id}>{item.instruction}</StyledTypography>
            ))}
          </Stack>
          <Stack width={'100%'}>
            <Typography sx={{ ...theme.typography.bodyMediumSmallCard, pb: 1 }}>
              {bulkUploadSteps.step3}
            </Typography>
            <BulkUpload
              loading={loading}
              readAndValidate={readAndValidate}
              uploadCallback={uploadCallback}
              bulkUploadTopic={selectedTopic}
              state={state}
              file={file}
              bulkUploadSx={bulkUploadSx}
              setUploadOverride={setUploadOverride}
              projectId={selectedProject}
            />
          </Stack>
        </>
      ) : (
        <Stack
          style={{
            display: 'flex',
            left: 0,
            minHeight: '30vh',
            right: 0,
            backgroundColor: theme.palette.cmp.redOrange,
            zIndex: 1,
            opacity: 1.0,
            borderRadius: 8,
          }}
        />
      )}
    </Stack>
  );
};
