// mui
import { IconButton, Modal, Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';

// icons
import CloseIcon from '@mui/icons-material/Close';

export interface IBulkUploadConfirmModal {
  open: boolean;
  okTitleButton: string;
  cancelTitleButton: string;
  title: string;
  body: string;
  onOkClick?: () => void;
  onCancelClick?: () => void;
  onClose?: () => void;
  modalSx?: SxProps;
}

export const BulkUploadConfirmModal = ({
  open = false,
  okTitleButton,
  cancelTitleButton,
  title,
  body,
  onOkClick,
  onCancelClick,
  onClose,
  modalSx,
}: IBulkUploadConfirmModal) => {
  const theme = useTheme();

  const handleCancel = () => {
    if (onCancelClick) onCancelClick();
  };

  const handleOk = () => {
    if (onOkClick) onOkClick();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Stack
        direction={'column'}
        rowGap={theme.spacing(3)}
        sx={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: theme.newPalette.common.white,
          padding: theme.spacing(4),
          borderRadius: theme.spacing(2),
          width: '650px',
          ...modalSx,
        }}
      >
        <Stack direction={'row'} columnGap={2}>
          <Typography
            sx={{ ...theme.newTypography.label.medium.xl, color: theme.newPalette.primary.text }}
          >
            {title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <IconButton
              onClick={handleOk}
              aria-label="close"
              sx={{
                color: theme.newPalette.neutrals[20],
                padding: theme.spacing(0.75, 0, 0.75, 0),
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </Stack>
        <Typography
          sx={{ ...theme.newTypography.body.regular.s, color: theme.newPalette.texts[35] }}
        >
          {body}
        </Typography>
        <Stack direction={'row'} columnGap={2} justifyContent={'flex-end'}>
          <OutlinedButton
            size="small"
            sx={{ borderRadius: theme.spacing(12.5) }}
            onClick={handleOk}
          >
            {okTitleButton}
          </OutlinedButton>
          <OutlinedButton
            size="small"
            sx={{
              borderRadius: theme.spacing(12.5),
              backgroundColor: theme.newPalette.neutrals[20],
              color: theme.newPalette.common.white,
            }}
            onClick={handleCancel}
          >
            {cancelTitleButton}
          </OutlinedButton>
        </Stack>
      </Stack>
    </Modal>
  );
};
