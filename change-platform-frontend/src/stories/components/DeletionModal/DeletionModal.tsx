'use client';

// mui
import { Backdrop, IconButton, Modal, Stack, styled, Typography, useTheme } from '@mui/material';

// components
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';

// icon
import CloseIcon from 'src/icons/closeIcon';

// static
import { modalButtonTitle } from 'src/_cmp_static';

export interface DeletionModalProps {
  header?: string;
  body?: string;
  numItems?: number;
  open: boolean;
  closeModal: (event?: React.SyntheticEvent, reason?: 'backdropClick') => void;
  handleClick: () => void;
  isDiscard?: boolean;
  closeIconProps?: {
    sx?: object;
    size?: number;
  };
}

const StyledStack = styled(Stack)(({ theme }) => ({
  borderRadius: theme.spacing(2),
  background: theme.palette.primary.background,
  padding: theme.spacing(4),
  fontFamily: theme.newTypography.fontFamily,
  boxShadow: `${theme.spacing(0, 0.5, 3, 1)} rgba(0, 0, 0, 0.12)`,
  maxWidth: 650,
  width: 'fit-content',
  margin: 'auto',
  maxHeight: 900,
  overflowX: 'auto',
  scrollbarWidth: 'thin',
}));

const StyledTitle = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.neutrals[20],
  overflowWrap: 'anywhere',
  ...theme.newTypography.label.medium.xl,
}));

const StyledDescription = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.texts[35],
  overflowWrap: 'anywhere',
  ...theme.newTypography.body.regular.s,
}));

export default function DeletionModal({
  open,
  closeModal,
  handleClick,
  header,
  body,
  numItems,
  isDiscard,
  closeIconProps,
}: DeletionModalProps) {
  const theme = useTheme();

  const defaultHeader = `You really want to delete ${numItems || 'selected'} item${
    numItems === 1 ? '' : 's'
  }?`;

  const formattedHeader = header?.replace(/\[|\]/g, '') || defaultHeader;

  // Extracted button label logic
  let buttonLabel;
  if (header === 'Delete conversation?') {
    buttonLabel = modalButtonTitle.deleteConversation;
  } else if (isDiscard) {
    buttonLabel = modalButtonTitle.discard;
  } else {
    buttonLabel = modalButtonTitle.delete;
  }

  return (
    <Backdrop sx={{ color: '#fff', zIndex: () => theme.zIndex.drawer + 1 }} open={open}>
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick') {
            closeModal?.();
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <StyledStack direction="column" rowGap={3}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <StyledTitle>{formattedHeader}</StyledTitle>
            <IconButton
              onClick={closeModal}
              aria-label="close"
              sx={{
                ...closeIconProps?.sx,
              }}
            >
              <CloseIcon size={closeIconProps?.size || 16} />
            </IconButton>
          </Stack>
          {body && <StyledDescription>{body}</StyledDescription>}
          <Stack direction="row" justifyContent="flex-end" alignItems="center" columnGap={2}>
            <OutlinedButton size="small" onClick={closeModal} sx={{ borderRadius: '100px' }}>
              {modalButtonTitle.cancel}
            </OutlinedButton>
            <FilledButton size="small" onClick={handleClick}>
              {buttonLabel}
            </FilledButton>
          </Stack>
        </StyledStack>
      </Modal>
    </Backdrop>
  );
}
