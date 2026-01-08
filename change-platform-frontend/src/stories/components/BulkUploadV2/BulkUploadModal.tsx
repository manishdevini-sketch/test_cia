'use-client';

// mui
import { Grid, IconButton, Modal, Stack, Typography, useTheme } from '@mui/material';

// components
import {
  BulkUploadModalContent,
  IBulkUploadModalContent,
  BulkUploadSelector,
  BulkUploadGetHelp,
  BulkUploadErrorWarningModal,
  BulkUploadAdminSelector,
  BulkUploadAdminModalContent,
} from 'src/stories/components/BulkUploadV2';
import { OutlinedButton } from 'src/stories/components/Button';
import { Notification, NotificationAlert, SIZES } from '@/stories/components/Notification';
import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import { PreventUnsavedStateLoss } from 'src/stories/components/PreventUnsavedStateLoss';

// icons
import CloseIcon from '@mui/icons-material/Close';

// validators
import { ProgramOverviewArray } from 'src/validator/program';
import { ProjectOverviewArray } from 'src/validator/project';

// context
import { BulkUploadModalProvider, TopicsEnum } from 'src/contexts/BulkUploadModalContext';

// static data
import {
  adminBulkUploadTitle,
  bulkUploadTitle,
  adminBulkUploadTitleWithCompanyName,
} from 'src/_cmp_static';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setOnConfirmCallback,
  setShowErrorWarningModal,
  setBulkUploadSuccess,
  setIsExportError,
} from 'src/redux/slices/bulkUpload';
import { setIsDirty } from 'src/redux/slices/common';
import { useState, useEffect } from 'react';
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';
import useAuth from 'src/hooks/useAuth';

export interface IBulkUploadModal extends IBulkUploadModalContent {
  open: boolean;
  onClose: () => void;
  programs?: ProgramOverviewArray;
  projects?: ProjectOverviewArray;
  activeTopic?: { value: string; label: string };
  activePage?: TopicsEnum | null;
  companyName?: string;
  isExportError?: boolean;
  isDownloadError?: boolean;
}

export const BulkUploadModal = ({
  open,
  onClose,
  state,
  file,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadTopic,
  programs,
  projects,
  activeTopic,
  activePage,
  companyName,
  isExportError,
  isDownloadError,
}: IBulkUploadModal) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { mutateProgramsProjects } = useProgramsProjects();
  const bulkUploadSx = {
    [theme.breakpoints.up('xl')]: {
      minWidth: '551px',
    },
    [theme.breakpoints.up('lg')]: {
      minWidth: '431px',
    },
    [theme.breakpoints.up('md')]: {
      minWidth: '322px',
    },
    [theme.breakpoints.down('md')]: {
      minWidth: '322px',
    },
  };
  const { bulkUploadStakeholderData, fileData } = useSelector(
    (state: TRootState) => state.bulkUpload
  );
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    const checkZoom = () => {
      const zoomLevel = window.devicePixelRatio;
      setIsZoomed(zoomLevel >= 1.1);
    };

    checkZoom();
    window.addEventListener('resize', checkZoom);
    return () => {
      dispatch(setBulkUploadSuccess(false));
      dispatch(setShowErrorWarningModal(false));
      window.removeEventListener('resize', checkZoom);
    };
  }, []);

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    overflowX: 'auto',
    overflowY: 'auto',
    '&::-webkit-scrollbar': {
      width: '8px',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: theme.newPalette.grey[70],
      borderRadius: theme.spacing(1),
    },

    transform: 'translate(-50%, -50%)',
    bgcolor: theme.newPalette.surface[95],
    color: theme.newPalette.grey[20],
    [theme.breakpoints.up('xl')]: {
      width: 1310,
      p: theme.spacing(5, 6),
      borderRadius: theme.spacing(4),
      maxHeight: 939,
      rowGap: theme.spacing(3),
    },
    [theme.breakpoints.up('lg')]: {
      width: 1070,
      p: theme.spacing(5, 6),
      borderRadius: theme.spacing(4),
      maxHeight: 939,
      rowGap: theme.spacing(3),
    },
    [theme.breakpoints.up('md')]: {
      width: 800,
      p: theme.spacing(3.75, 4.5),
      borderRadius: theme.spacing(3),
      maxHeight: 645,
      rowGap: theme.spacing(2.25),
    },

    [theme.breakpoints.up('sm')]: {
      width: 790,
      p: theme.spacing(3.75, 4.5),
      borderRadius: theme.spacing(3),
      maxHeight: 460,
      rowGap: theme.spacing(2.25),
    },
    [theme.breakpoints.down('sm')]: {
      width: 400,
      p: theme.spacing(3.75, 4.5),
      borderRadius: theme.spacing(3),
      maxHeight: 200,
      rowGap: theme.spacing(2.25),
    },

    zIndex: 3,
  };

  const { clientInfo } = useAuth();

  const { isAdminBulkUpload, isDirty } = useSelector((propState: TRootState) => propState.common);
  const { hasUploadError, isErrorFileDownloaded, isErrorFileName, hasSuccessBulkUpload } =
    useSelector((propState: TRootState) => propState.bulkUpload);

  const [isAccordionExpanded, setIsAccordionExpanded] = useState<boolean>(false);

  const [successMsgClient, setSuccessMsgClient] = useState<boolean>(false);
  const [errorMsgClient, setErrorMsgClient] = useState<boolean>(false);
  const [isModalClosed, setIsModalClosed] = useState<boolean>(false);

  const dataTypeToUpload =
    activeTopic?.value === TopicsEnum.STAKEHOLDER
      ? 'stakeholder'
      : activeTopic?.value === TopicsEnum.CHANGEIMPACT
        ? 'change impact'
        : activeTopic?.value === TopicsEnum.COMMUNICATION
          ? 'communication'
          : undefined;

  let message;
  if (activeTopic) {
    message = `Upload your ${dataTypeToUpload} data`;
  } else if (isAdminBulkUpload) {
    message = clientInfo?.name
      ? adminBulkUploadTitleWithCompanyName.replace('[company_name]', clientInfo?.name)
      : adminBulkUploadTitle;
  } else {
    message = bulkUploadTitle;
  }

  const handleCancel = async () => {
    if (fileData?.length === 1 && bulkUploadStakeholderData.projectId !== '') {
      await mutateProgramsProjects();
    }
    setSuccessMsgClient(false);
    setErrorMsgClient(false);
    dispatch(setIsExportError(false));
    //  Display warning modal if an  upload error occurs and the error file hasn't been downloaded
    if (hasUploadError && !isErrorFileDownloaded && isErrorFileName) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(setOnConfirmCallback(onClose));
    } else if (isDirty) {
      setIsModalClosed(true);
    } else {
      onClose();
    }
  };

  const handleConfirmDiscard = () => {
    if (isDirty) {
      // Reset states
      dispatch(setIsDirty(false));
      setIsModalClosed(false); // Close the discard modal
      setSuccessMsgClient(false);
      setErrorMsgClient(false);
      // Close modal
      onClose();
    } else {
      dispatch(setIsDirty(false)); // Ensure isDirty is reset
      setIsModalClosed(false); // Close the discard modal
      onClose();
    }
  };
  return (
    <BulkUploadModalProvider>
      <PreventUnsavedStateLoss isDirty={isDirty}>
        {isDirty && isModalClosed && (
          <DiscardChangesModal
            isDirty={isDirty}
            forceOpen={isDirty}
            handleClick={handleConfirmDiscard}
            closeModal={() => {
              setIsModalClosed(false);
            }}
          />
        )}
        <Modal
          open={open}
          onClose={(e, reason) => {
            if (reason && reason === 'backdropClick') {
              return;
            }
            if (handleCancel) {
              handleCancel();
            }
          }}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Stack sx={modalStyle}>
            {/* Title */}
            <Grid container rowGap={2} alignItems="center">
              <Grid item xs={11}>
                <Typography
                  sx={{
                    [(theme.breakpoints.up('xl'), theme.breakpoints.up('lg'))]: {
                      ...theme.newTypography.label.medium.xl,
                    },
                    [theme.breakpoints.down('lg')]: {
                      fontFamily: theme.newTypography.fontFamilySecondary,
                      fontSize: theme.spacing(2.25),
                      lineHeight: '150%',
                      fontWeight: 500,
                    },
                  }}
                >
                  {message}
                </Typography>
              </Grid>
              <Grid item xs={1} textAlign="right">
                <IconButton
                  onClick={() => {
                    if (hasSuccessBulkUpload) {
                      dispatch(setBulkUploadSuccess(true));
                      handleCancel();
                    }
                    handleCancel();
                  }}
                  aria-label="close"
                  sx={{
                    color: theme.newPalette.neutrals[20],
                    padding: theme.spacing(0.75),
                    [theme.breakpoints.down('lg')]: {
                      width: 18,
                      height: 18,
                    },
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </Grid>
            </Grid>

            {successMsgClient && (
              <Grid container item xs={12} style={{ marginBottom: theme.spacing(2) }}>
                <Notification
                  title={'Your changes have been successfully saved.'}
                  state={NotificationAlert.SUCCESS}
                  size={SIZES.MEDIUM}
                  sx={{
                    width: 'unset',
                    height: theme.spacing(8),
                  }}
                />
              </Grid>
            )}

            {errorMsgClient && (
              <Grid container item xs={12} style={{ marginBottom: theme.spacing(2) }}>
                <Notification
                  title={
                    'Some fields are missing required information or contain invalid entries. Please check the form, correct any errors, and try again.'
                  }
                  state={NotificationAlert.ALERT}
                  size={SIZES.MEDIUM}
                  sx={{
                    width: 'unset',
                  }}
                  hasCloseIcon
                  onClose={() => setErrorMsgClient(false)} // Close notification
                  isErrorAdminModal={errorMsgClient}
                />
              </Grid>
            )}

            <Stack
              sx={{
                rowGap: theme.spacing(2),
                [theme.breakpoints.down('md')]: {
                  rowGap: theme.spacing(1.5),
                },
              }}
            >
              {isAdminBulkUpload ? (
                <BulkUploadAdminSelector />
              ) : (
                <BulkUploadSelector
                  programs={programs}
                  projects={projects}
                  activeTopic={activeTopic}
                  activePage={activePage as TopicsEnum}
                  isAccordionExpanded={isAccordionExpanded}
                  setIsAccordionExpanded={setIsAccordionExpanded} // ✅ Pass setter
                />
              )}

              {isAdminBulkUpload ? (
                <BulkUploadAdminModalContent
                  loading={loading}
                  readAndValidate={readAndValidate}
                  uploadCallback={uploadCallback}
                  bulkUploadTopic={bulkUploadTopic}
                  state={state}
                  file={file}
                  bulkUploadSx={bulkUploadSx}
                  setSuccessMsgClient={setSuccessMsgClient}
                  setErrorMsgClient={setErrorMsgClient}
                />
              ) : (
                <BulkUploadModalContent
                  loading={loading}
                  readAndValidate={readAndValidate}
                  uploadCallback={uploadCallback}
                  bulkUploadTopic={bulkUploadTopic}
                  state={state}
                  file={file}
                  bulkUploadSx={bulkUploadSx}
                  isExportError={isExportError}
                  isDownloadError={isDownloadError}
                  isAccordionExpanded={isAccordionExpanded}
                  setIsAccordionExpanded={setIsAccordionExpanded} // ✅ Pass setter
                />
              )}
            </Stack>

            <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
              <BulkUploadGetHelp isClickable={isAdminBulkUpload} showFAQs={!isAdminBulkUpload} />
              <OutlinedButton
                size="small"
                sx={{
                  borderRadius: theme.spacing(12.5),
                  width: 80,
                  height: 34,
                  [theme.breakpoints.down('lg')]: {
                    width: 80,
                    height: 34,
                  },
                }}
                onClick={handleCancel}
                disabled={loading}
                aria-label={'Close'}
              >
                Close
              </OutlinedButton>
            </Stack>

            {/* skip download error log warning modal */}
            <BulkUploadErrorWarningModal />
          </Stack>
        </Modal>
      </PreventUnsavedStateLoss>
    </BulkUploadModalProvider>
  );
};

export default BulkUploadModal;
