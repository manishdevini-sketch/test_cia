'use client';

// react
import { useState, useEffect } from 'react';

// context
import { useNavigationBlockerContext } from 'src/contexts/NavigationBlockerContext';

// hooks
import useBackButtonNavigation from 'src/hooks/useBackButtonNavigation';
import useScrollRestoration from 'src/hooks/useScrollRestoration';

// components
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';

// static
import { discardChangesModal, discardChangesModalForm } from 'src/_cmp_static/_validation_modal';
import { useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

type DeletionModalProps = {
  isDirty: boolean;
  handleClick: () => void;
  closeModal?: () => void;
  forceOpen?: boolean;
};

/* The useBackButtonNavigation hook is used to handle the back button navigation. 
It sets the showLeaveDialog state to true when the back button is pressed and isDirty is true. */
export const DiscardChangesModal = ({
  isDirty,
  handleClick,
  closeModal,
  forceOpen = false,
}: DeletionModalProps) => {
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);

  const { saveScrollPosition } = useScrollRestoration();

  // If isBlocked is true, render the modal and block the navigation
  const { isBlocked, setBlocked } = useNavigationBlockerContext();

  const { selectedAdminTemplate } = useBulkUploadModal();

  const initiateLeaveDialog = () => {
    setShowLeaveDialog(true);
    // remember scroll position
    saveScrollPosition();
  };

  useBackButtonNavigation({
    handler: initiateLeaveDialog,
    enabled: isDirty,
    isBlocked,
  });

  useEffect(() => {
    if (isDirty) {
      setBlocked(() => true);
    }
    return () => {
      setBlocked(() => false);
    };
  }, [isBlocked, setBlocked, isDirty]);

  useEffect(() => {
    if (forceOpen) {
      setShowLeaveDialog(true);
    }
  }, [forceOpen]);

  return (
    <DeletionModal
      open={showLeaveDialog && isDirty}
      closeModal={(event, reason) => {
        if (reason !== 'backdropClick') {
          setShowLeaveDialog(false);
          closeModal?.();
        }
      }}
      handleClick={async () => {
        setShowLeaveDialog(false);
        handleClick();
      }}
      header={
        selectedAdminTemplate === 'CLIENTLABEL'
          ? discardChangesModalForm.header
          : discardChangesModal.header
      }
      body={
        selectedAdminTemplate === 'CLIENTLABEL'
          ? discardChangesModalForm.body
          : discardChangesModal.body
      }
      isDiscard
      closeIconProps={{
        size: 14,
        sx: {
          top: (theme) => theme.spacing(0.625),
          left: (theme) => theme.spacing(0.625),
          color: (theme) => theme.newPalette.neutrals[20],
        },
      }}
    />
  );
};
