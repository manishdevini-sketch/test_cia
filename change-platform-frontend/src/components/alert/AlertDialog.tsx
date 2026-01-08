import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onSecondaryButtonClick?: () => void;
  primaryText?: string;
  secondaryText?: string;
  PrimaryButton?: string;
  SecondaryButton?: string;
}

export default function AlertDialog(props: AlertDialogProps) {
  const {
    open,
    onClose,
    primaryText,
    secondaryText,
    PrimaryButton,
    SecondaryButton,
    onSecondaryButtonClick,
  } = props;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <DialogTitle id="alert-dialog-title">{primaryText}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">{secondaryText}</DialogContentText>
      </DialogContent>
      <DialogActions>
        {SecondaryButton && (
          <Button onClick={onSecondaryButtonClick} color="primary">
            {SecondaryButton}
          </Button>
        )}
        <Button size="large" variant="contained" onClick={onClose}>
          {PrimaryButton}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
