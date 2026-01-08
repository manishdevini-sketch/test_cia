'use-client';

// mui
import CloseIcon from '@mui/icons-material/Close'; // Import CloseIcon
import { Grid, IconButton, Modal, Stack, Typography, useTheme } from '@mui/material';

// components
import {
  BulkUploadModalContent,
  IBulkUploadModalContent,
} from 'src/stories/components/BulkUpload/BulkUploadModalContent';
import {
  AdminBulkUploadModalContent,
  IAdminBulkUploadModalContent,
} from 'src/stories/components/BulkUpload/AdminBulkUploadModalContent';
import { BulkUploadSelector } from 'src/stories/components/BulkUpload/BulkUploadSelector';

// validators
import { ProgramOverviewArray } from 'src/validator/program';
import { ProjectOverviewArray } from 'src/validator/project';

// context
import { BulkUploadModalProvider, TopicsEnum } from 'src/contexts/BulkUploadModalContext';

// static data
import { adminBulkUploadTitle, bulkUploadTitle, manageSelectorModal } from 'src/_cmp_static';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { AdminBulkUploadSelector } from 'src/stories/components/BulkUpload/AdminBulkUploadSelector';

export interface IBulkUploadModal extends IBulkUploadModalContent {
  open: boolean;
  onClose: () => void;
  programs?: ProgramOverviewArray;
  projects?: ProjectOverviewArray;
  activeTopic?: { value: string; label: string };
  activePage?: TopicsEnum;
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
}: IBulkUploadModal) => {
  const theme = useTheme();

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 1170,
    bgcolor: theme.palette.grey[1275],
    color: theme.newPalette.grey[20],
    p: theme.spacing(4, 5),
    borderRadius: theme.spacing(4),
    zIndex: 3,
  };

  const { isAdminBulkUpload } = useSelector((state: TRootState) => state.common);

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
    message = adminBulkUploadTitle;
  } else {
    message = bulkUploadTitle;
  }

  return (
    <BulkUploadModalProvider>
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Stack rowGap={2} sx={modalStyle}>
          <Stack rowGap={3}>
            <Grid container rowGap={2} alignItems="center">
              <Grid item xs={11}>
                <Typography sx={{ ...theme.typography.bodyMediumLarge }}>{message}</Typography>
              </Grid>
              <Grid item xs={1} textAlign="right">
                <IconButton
                  onClick={onClose}
                  aria-label="close"
                  sx={{ color: theme.newPalette.neutrals[20], padding: theme.spacing(0.75) }}
                >
                  <CloseIcon />
                </IconButton>
              </Grid>
              {/* only display this header if the modal was not accessed through no data state,
          which is where we pass in the active topic */}
              {!activeTopic && (
                <Grid item xs={12}>
                  <Typography sx={{ ...theme.newTypography.body.regular.m }}>
                    {isAdminBulkUpload
                      ? manageSelectorModal.adminHeader
                      : manageSelectorModal.header}
                  </Typography>
                </Grid>
              )}
            </Grid>
            {isAdminBulkUpload ? (
              <AdminBulkUploadSelector activePage={activePage as TopicsEnum} />
            ) : (
              <BulkUploadSelector
                programs={programs}
                projects={projects}
                activeTopic={activeTopic}
                activePage={activePage as TopicsEnum}
              />
            )}
          </Stack>
          <Stack
            sx={{
              maxHeight: '50vh',
              overflowX: 'auto',
            }}
          >
            {isAdminBulkUpload ? (
              <AdminBulkUploadModalContent
                loading={loading}
                readAndValidate={readAndValidate}
                uploadCallback={uploadCallback}
                bulkUploadTopic={bulkUploadTopic}
                state={state}
                file={file}
              />
            ) : (
              <BulkUploadModalContent
                loading={loading}
                readAndValidate={readAndValidate}
                uploadCallback={uploadCallback}
                bulkUploadTopic={bulkUploadTopic}
                state={state}
                file={file}
              />
            )}
          </Stack>
        </Stack>
      </Modal>
    </BulkUploadModalProvider>
  );
};

export default BulkUploadModal;
