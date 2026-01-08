'use-client';

// mui
import { Box, Stack, SxProps, useTheme, Alert } from '@mui/material';

// react
import { useEffect, useState, Dispatch, SetStateAction } from 'react';

// components
import {
  BulkUploadDownloadSection,
  BulkUploadSection,
  IBulkUploadDownloadSectionProps,
  IBulkUploadSection,
} from 'src/stories/components/BulkUploadV2';
import { BulkUploadModalContentContainer } from '@/stories/components/BulkUploadV2/BulkUploadModalContent';

// context
import { useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// hooks
import useAdminBulkUpload from 'src/hooks/backend/useAdminBulkUploadV2';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

import { ClientLabel } from 'src/stories/components/ClientLabelV2/ClientLabel';

interface IUploadDownload {
  type: string;
  fileName: string | null;
  lastModifiedBy: string;
  lastModifiedByTooltip?: string;
  lastModifiedOn: string;
  status: string;
  transactionType: string;
  emailId: string | null;
}

export interface IBulkUploadModalContent
  extends IBulkUploadSection,
    IBulkUploadDownloadSectionProps {
  shouldShowModalContent?: boolean;
  sx?: SxProps;
  setSuccessMsgClient: Dispatch<SetStateAction<boolean>>;
  setErrorMsgClient: Dispatch<SetStateAction<boolean>>;
}

export const BulkUploadAdminModalContent = ({
  state,
  file,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadSx,
  shouldShowModalContent = false,
  sx,
  setSuccessMsgClient,
  setErrorMsgClient,
}: IBulkUploadModalContent) => {
  const theme = useTheme();
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);

  const { selectedAdminTemplate } = useBulkUploadModal();

  const { handleExcelDownload, fetchTemplates, bulkUploadDownloadData, uploadDownloadData } =
    useAdminBulkUpload(selectedAdminTemplate);

  const showModalContent = shouldShowModalContent || selectedAdminTemplate;
  const [_uploadOverride, setUploadOverride] = useState(false);

  const [downloadClicked, setDownloadClicked] = useState(false);

  const [exportStatus, setExportStatus] = useState({});

  const { isExportError } = useSelector((propState: TRootState) => propState.bulkUpload);

  // TODO: Call the API to get the last modified data
  const downloadData: IUploadDownload[] = Array.isArray(uploadDownloadData)
    ? uploadDownloadData.filter((item) => item.transactionType === 'Download')
    : [];

  const getKey = () => `${selectedAdminTemplate}`;

  const handleClick = async () => {
    const key = getKey();
    setExportStatus((prev) => ({
      ...prev,
      [key]: 'exporting',
    }));
    setIsLoadingTemplate(true);
    fetchTemplates().then((data) => {
      handleExcelDownload(data);
      setIsLoadingTemplate(false);
      setExportStatus((prev) => ({
        ...prev,
        [key]: 'done',
      }));
      bulkUploadDownloadData();
    });
    setDownloadClicked(!downloadClicked);
  };

  const currentKey = getKey();
  const status = exportStatus[currentKey] || 'idle';

  useEffect(() => {
    if (selectedAdminTemplate) {
      bulkUploadDownloadData();
    }
  }, [selectedAdminTemplate]);

  return (
    <BulkUploadModalContentContainer showModalContent={showModalContent} sx={sx}>
      {showModalContent && selectedAdminTemplate == 'CLIENTLABEL' ? (
        <ClientLabel
          setSuccessMsgClient={setSuccessMsgClient}
          setErrorMsgClient={setErrorMsgClient}
        />
      ) : (
        <Stack
          direction="row"
          sx={{
            [theme.breakpoints.up('xl')]: {
              gap: theme.spacing(3),
            },
            [theme.breakpoints.down('xl')]: {
              gap: theme.spacing(1.5),
            },
          }}
          justifyContent={'space-between'}
        >
          <Box
            sx={{
              flex: 1,
              borderRadius: 2,
              backgroundColor: theme.newPalette.common.white,
              [theme.breakpoints.up('xl')]: {
                padding: theme.spacing(3),
              },
              [theme.breakpoints.down('xl')]: {
                padding: theme.spacing(2.25),
              },
            }}
          >
            <BulkUploadDownloadSection
              topicName={selectedAdminTemplate}
              handleClickExport={handleClick}
              lastModifiedData={downloadData?.[0]}
              isExportError={isExportError}
              isLoadingExport={isLoadingTemplate}
              exportingStatus={status}
            />
          </Box>
          <Box
            sx={{
              flex: 1,
              borderRadius: 2,
              backgroundColor: theme.newPalette.common.white,
              [theme.breakpoints.up('xl')]: {
                padding: theme.spacing(3),
              },
              [theme.breakpoints.down('xl')]: {
                padding: theme.spacing(2.25),
              },
            }}
          >
            <BulkUploadSection
              loading={loading}
              readAndValidate={readAndValidate}
              uploadCallback={uploadCallback}
              file={file}
              state={state}
              bulkUploadSx={bulkUploadSx}
              setUploadOverride={setUploadOverride}
              downloadClicked={isLoadingTemplate}
              topicName={selectedAdminTemplate}
            />
          </Box>
        </Stack>
      )}
    </BulkUploadModalContentContainer>
  );
};
