'use-client';

// mui
import { Box, Stack, SxProps, useMediaQuery, useTheme } from '@mui/material';

// react
import { useState, useEffect, Dispatch, SetStateAction } from 'react';

// components
import {
  BulkUploadDownloadSection,
  BulkUploadSection,
  IBulkUploadDownloadSectionProps,
  IBulkUploadSection,
} from 'src/stories/components/BulkUploadV2';

// context
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// hooks
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import useBulkUpload from 'src/hooks/backend/useBulkUploadV2';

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
  isAccordionExpanded?: boolean;
  setIsAccordionExpanded?: Dispatch<SetStateAction<boolean>>;
}

interface FileError {
  fileName: string;
  errorId: number;
}

export const BulkUploadModalContentContainer = ({ showModalContent, sx, children }) => {
  const theme = useTheme();
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));
  return (
    <Stack
      rowGap={5}
      direction="column"
      sx={{
        maxHeight: isXLUp ? '630px' : undefined,
        color: theme.newPalette.texts[20],
        position: 'relative',
        ...sx,
      }}
      display={showModalContent ? 'flex' : 'none'}
    >
      {children}
    </Stack>
  );
};

export const BulkUploadModalContent = ({
  state,
  file,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadSx,
  shouldShowModalContent = false,
  sx,
  isAccordionExpanded,
  setIsAccordionExpanded,
}: IBulkUploadModalContent) => {
  const theme = useTheme();
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [downloadErrorsList, setDownloadErrorsList] = useState<FileError[]>([]);
  const [isLoadingDownloadList, setIsLoadingDownloadList] = useState<number[]>([]);

  const { isExportError, isDownloadError } = useSelector(
    (propState: TRootState) => propState.bulkUpload
  );

  const { selectedProgram, selectedProject, selectedTopic } = useBulkUploadModal();
  const showModalContent =
    shouldShowModalContent || (selectedProgram && selectedTopic && selectedProject);

  const {
    uploadDownloadData,
    previousDownloadData,
    handleExcelDownload,
    fetchTemplates,
    downloadPreviousFile,
    bulkUploadDownloadData,
    previousUploadList,
  } = useBulkUpload(selectedProgram, selectedProject, selectedTopic);

  const downloadData: IUploadDownload[] = Array.isArray(uploadDownloadData)
    ? uploadDownloadData.filter((item) => item.transactionType === 'Download')
    : [];

  const [_uploadOverride, setUploadOverride] = useState(false);
  const [exportStatus, setExportStatus] = useState({});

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

  const getKey = () => `${selectedProgram}|${selectedProject}|${selectedTopic}`;

  const handleClick = async () => {
    const key = getKey();
    setExportStatus((prev) => ({
      ...prev,
      [key]: 'exporting',
    }));
    setIsLoadingTemplate(true);
    fetchTemplates().then((data) => {
      handleExcelDownload(data, false);
      setIsLoadingTemplate(false);
      setExportStatus((prev) => ({
        ...prev,
        [key]: 'done',
      }));
      bulkUploadDownloadData();
    });
  };

  const currentKey = getKey();
  const status = exportStatus[currentKey] || 'idle';

  useEffect(() => {
    if (!isDownloadError) {
      setDownloadErrorsList([]);
    }
  }, [isDownloadError]);

  const handleClickDownload = async (fileName: string, errorId: number) => {
    setIsLoadingDownloadList((prevList) => [...prevList, errorId]);
    setDownloadErrorsList((prevList) =>
      prevList.filter((prevFile) => prevFile.errorId !== errorId)
    );
    const downloadStatus = await downloadPreviousFile(fileName);
    if (!downloadStatus && fileName) {
      setDownloadErrorsList((prevList) => {
        const existingError = prevList.find((prevFile) => prevFile.errorId === errorId);
        if (!existingError) {
          return [...prevList, { fileName, errorId }];
        }
        return prevList;
      });
    }
    setIsLoadingDownloadList((prevList) => prevList.filter((id) => id !== errorId));
  };

  useEffect(() => {
    if (selectedTopic) {
      bulkUploadDownloadData();
      previousUploadList();
    }
  }, [selectedTopic]);

  return (
    <BulkUploadModalContentContainer showModalContent={showModalContent} sx={sx}>
      {showModalContent && (
        <Stack
          direction="row"
          sx={{
            gap: theme.spacing(2),
            [theme.breakpoints.down('md')]: {
              gap: theme.spacing(1.5),
            },
          }}
          justifyContent={'space-between'}
        >
          <Box
            sx={{
              flex: 1,
              p: {
                xl: theme.spacing(3),
                lg: theme.spacing(3),
                md: theme.spacing(2.25),
                xs: theme.spacing(2.25),
              },
              borderRadius: 2,
              backgroundColor: theme.newPalette.common.white,
            }}
          >
            <BulkUploadDownloadSection
              topicName={topicName}
              isLoadingDownloadButton={isLoadingDownloadList}
              isLoadingExport={isLoadingTemplate}
              handleClickDownload={handleClickDownload}
              handleClickExport={handleClick}
              exportingStatus={status}
              previousDownloads={previousDownloadData}
              lastModifiedData={downloadData?.[0]}
              isExportError={isExportError}
              isDownloadError={isDownloadError}
              downloadErrorsList={downloadErrorsList}
              isAccordionExpanded={isAccordionExpanded}
              setIsAccordionExpanded={setIsAccordionExpanded} // ✅ Pass setter
              setDownloadErrorsList={setDownloadErrorsList}
            />
          </Box>
          <Box
            sx={{
              flex: 1,
              p: {
                xl: theme.spacing(3),
                lg: theme.spacing(3),
                md: theme.spacing(2.25),
                xs: theme.spacing(2.25),
              },
              borderRadius: 2,
              backgroundColor: theme.newPalette.common.white,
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
              projectId={selectedProject}
              downloadClicked={isLoadingTemplate}
              isAccordionExpanded={isAccordionExpanded}
              setIsAccordionExpanded={setIsAccordionExpanded} // ✅ Pass setter
            />
          </Box>
        </Stack>
      )}
    </BulkUploadModalContentContainer>
  );
};
