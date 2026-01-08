'use client';

// @mui
import { IconButton, Modal, Box, styled, Stack, useTheme, SxProps } from '@mui/material';

// icons
import { InfoOutlined, Close } from '@mui/icons-material';

// react
import React, { createContext, useContext, ReactNode, useMemo } from 'react';

interface InfoModalProps {
  children?: ReactNode;
  iconSx?: SxProps;
  isCISummary?: boolean;
}
interface InfoModalButtonProps extends InfoModalProps {
  isOpen?: boolean;
  openModal?: () => void;
  closeModal?: () => void;
}

const ModalHeader = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
});

const ModalInner = styled(Box)<{ isCISummary?: boolean }>(({ theme, isCISummary }) => ({
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: isCISummary ? '1118px' : 864,
  height: isCISummary ? '600px' : '',
  backgroundColor: theme.newPalette.common.white,
  borderRadius: theme.spacing(2),
  padding: isCISummary ? '32px' : theme.spacing(5),
  '@media (max-width: 1024px) ': {
    width: isCISummary ? '800px' : 864,
  },
}));

const InfoModalContext = createContext<InfoModalButtonProps | undefined>(undefined);

export const InfoModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const contextValue = useMemo(
    () => ({
      isOpen,
      openModal: () => setIsOpen(true),
      closeModal: () => setIsOpen(false),
    }),
    [isOpen]
  );

  return <InfoModalContext.Provider value={contextValue}>{children}</InfoModalContext.Provider>;
};

export const useInfoModal = () => {
  const context = useContext(InfoModalContext);

  if (!context) {
    throw new Error('useInfoModal must be used within an InfoModalProvider');
  }

  return context;
};

export function InfoModalHeader({ children, ...restprops }: InfoModalButtonProps) {
  const { closeModal } = useInfoModal();
  const theme = useTheme();

  return (
    <ModalHeader {...restprops}>
      {children}
      <IconButton
        onClick={closeModal}
        sx={{
          mb: 'auto',
          padding: 0,
          '&:hover': {
            backgroundColor: 'transparent',
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.newPalette.action.focus}`,
            outlineOffset: theme.spacing(0.8),
          },
        }}
      >
        <Close />
      </IconButton>
    </ModalHeader>
  );
}

export function InfoModalContent({ children, ...restprops }: InfoModalProps) {
  return <Stack {...restprops}>{children}</Stack>;
}

export function InfoModalBody({ children, iconSx, isCISummary, ...restprops }: InfoModalProps) {
  const { openModal, isOpen, closeModal } = useInfoModal();
  const theme = useTheme();

  return (
    <>
      <IconButton
        {...restprops}
        onClick={openModal}
        sx={{
          alignItems: 'start',
          '&:hover': {
            backgroundColor: 'transparent',
          },
          padding: 0,
          margin: theme.spacing(0, 1, 1, 1),
          '&:focus-visible': {
            outline: `2px solid ${theme.newPalette.action.focus}`,
            outlineOffset: theme.spacing(0.8),
          },
        }}
      >
        <InfoOutlined
          sx={{
            color: theme.newPalette.neutrals[30],
            ...iconSx,
          }}
        />
      </IconButton>

      <Modal
        open={isOpen || false}
        onClose={closeModal}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <ModalInner isCISummary={isCISummary}>
          <Box id="modal-description">{children}</Box>
        </ModalInner>
      </Modal>
    </>
  );
}

export function InfoModal({ children, iconSx, isCISummary, ...restprops }: InfoModalProps) {
  return (
    <InfoModalProvider {...restprops}>
      <InfoModalBody isCISummary={isCISummary} iconSx={iconSx}>
        {children}
      </InfoModalBody>
    </InfoModalProvider>
  );
}
