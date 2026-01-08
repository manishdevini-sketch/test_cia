'use-client';

// mui
import { Grid, Stack, SxProps, Typography, useTheme, styled } from '@mui/material';

// react
import { useState } from 'react';

// components
import { BulkUpload, IBulkUpload } from 'src/stories/components/BulkUpload/BulkUpload';
import { OutlinedButton } from 'src/stories/components/Button';
import { ClientLabel } from 'src/stories/components/ClientLabel/ClientLabel';
import { Tooltip } from '@/stories/components/Tooltip';

// static
import {
  bulkUploadSteps,
  instructionData,
  adminBulkUploadStep1,
  exportDataTitle,
  manageDataSelector,
} from 'src/_cmp_static';

// utils
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';

// context
import { TemplatesMap, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// hooks
import useAdminBulkUpload from 'src/hooks/backend/useAdminBulkUpload';
import { ClientLogo } from 'src/stories/components/BulkUpload/ClientLogo';

export interface IAdminBulkUploadModalContent extends IBulkUpload {
  shouldShowModalContent?: boolean;
  sx?: SxProps;
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.regular.m,
  lineHeight: '23.52px',
}));

export const AdminBulkUploadModalContent = ({
  state,
  file,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadSx,
  shouldShowModalContent = false,
  sx,
}: IAdminBulkUploadModalContent) => {
  const theme = useTheme();
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);

  const { selectedAdminTemplate } = useBulkUploadModal();

  const { handleExcelDownload, fetchTemplates } = useAdminBulkUpload(selectedAdminTemplate);

  const showModalContent = shouldShowModalContent || selectedAdminTemplate;

  const [uploadOverride, setUploadOverride] = useState(false);

  const [downloadClicked, setDownloadClicked] = useState(false);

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
      handleExcelDownload(data);
      setIsLoadingTemplate(false);
    });
    setDownloadClicked(!downloadClicked);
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
        TemplatesMap[selectedAdminTemplate].value === 'Client label' ? (
          <ClientLabel />
        ) : selectedAdminTemplate === 'CLIENTLOGO' ? (
          <ClientLogo
            loading={loading}
            // readAndValidate={readAndValidate}
            uploadCallback={uploadCallback}
            // bulkUploadTopic={bulkUploadTopic}
            // state={state}
            // file={file}
          />
        ) : (
          <>
            <Typography variant="largeGraphTitle" sx={{ lineHeight: theme.spacing(3.5) }}>
              {truncatedTitle(TemplatesMap[selectedAdminTemplate].value)}
            </Typography>
            {isLoadingTemplate ? (
              <Stack>Loading...</Stack>
            ) : (
              <Stack rowGap={2}>
                <Stack>
                  <Typography sx={{ ...theme.typography.bodyMediumSmallCard, pb: 1 }}>
                    {bulkUploadSteps.step1}
                  </Typography>
                  <StyledTypography>{adminBulkUploadStep1}</StyledTypography>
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
            )}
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
                state={state}
                file={file}
                bulkUploadSx={bulkUploadSx}
                setUploadOverride={setUploadOverride}
                downloadClicked={downloadClicked}
              />
            </Stack>
          </>
        )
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
