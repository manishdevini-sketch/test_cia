'use client';

// @mui
import { Stack, Grid, Modal, useTheme, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close'; // Import CloseIcon

// components
import StakeholderGroupAssociationModalHeader from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupAssociationModalHeader';
import Iconify from 'src/stories/components/Iconify/Iconify';
import StakeholderGroupReassignDropdown from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupReassignDropdown';
import StakeholderGroupUniqueAssociations from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupUniqueAssociations';
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';

// static
import { shgAssociationModal } from 'src/_cmp_static/_cmp_stakeholder';
import { IOption } from 'src/@types/option';

interface ISHGAssociationModalProps {
  open: boolean;
  shgName: string;
  setIsOpen: (open: boolean) => void;
  shgToReassign: IOption[];
  associatedCIs: string[];
  associatedComms: string[];
  deleteAllWithoutReassigning?: () => void;
  reassignAndDelete?: () => void;
  selectedOptions: string[];
  setSelectedOptions: (value: string[]) => void;
  hasError?: boolean;
  errorMessage?: string;
  clearField?: () => void;
}

export const StakeholderGroupAssociationModal = ({
  open,
  shgName,
  setIsOpen,
  shgToReassign,
  associatedCIs,
  associatedComms,
  deleteAllWithoutReassigning,
  reassignAndDelete,
  selectedOptions,
  setSelectedOptions,
  hasError,
  errorMessage,
  clearField,
}: ISHGAssociationModalProps) => {
  const theme = useTheme();

  const onClose = () => {
    setIsOpen(!open);
    if (clearField) clearField();
    setSelectedOptions([]);
  };

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    bgcolor: theme.newPalette.surface[96],
    p: 6,
    borderRadius: theme.spacing(4),
    zIndex: 3,
    rowGap: theme.spacing(2),
    width: '1148px',
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="shg-association-modal-title"
      aria-describedby="shg-association-modal-description"
    >
      <Stack sx={modalStyle}>
        <Grid container xs={12} rowGap={3} alignItems="center">
          <Stack direction="row" spacing={2} justifyContent="space-between" sx={{ width: '100%' }}>
            <Stack direction="row" alignItems="center" columnGap={2}>
              <Iconify
                icon={'ic:baseline-warning-amber'}
                sx={{ width: 24, height: 24, color: theme.newPalette.alert[40] }}
              />
              <Typography sx={{ ...theme.newTypography.title.h3, fontWeight: 500 }}>
                {shgAssociationModal.header}
              </Typography>
            </Stack>
            <Stack justifyContent="flex-end">
              <IconButton
                onClick={onClose}
                aria-label="close"
                sx={{ color: theme.newPalette.neutrals[20] }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>
          <StakeholderGroupAssociationModalHeader
            leftHeading={shgAssociationModal.option1}
            rightHeading={shgAssociationModal.option2}
            leftDescription={shgAssociationModal.desc1}
            rightDescription={shgAssociationModal.desc2}
          />
        </Grid>
        <Grid container spacing={2} rowGap={3} justifyContent="center" xs={12}>
          <Grid item xs={5} sx={{ minHeight: '397px', maxHeight: '397px' }}>
            <StakeholderGroupReassignDropdown
              header={shgAssociationModal.currentStakeholderGroup}
              shgName={shgName}
              options={shgToReassign}
              selectedOptions={selectedOptions}
              setSelectedOptions={setSelectedOptions}
              hasError={hasError}
              errorMessage={errorMessage}
              clearField={clearField}
            />
          </Grid>
          <Grid item xs={7}>
            <StakeholderGroupUniqueAssociations
              header={shgAssociationModal.uniqueAssociationsTo}
              ciOptions={associatedCIs}
              commsOptions={associatedComms}
            />
          </Grid>
          <Grid container rowGap={2} pl={2} justifyContent="space-between">
            <OutlinedButton size="small" onClick={onClose}>
              {shgAssociationModal.cancel}
            </OutlinedButton>
            <Stack direction={'row'} sx={{ justifyContent: 'flex-end' }} columnGap={2}>
              <OutlinedButton size="small" onClick={deleteAllWithoutReassigning}>
                {shgAssociationModal.deleteAllWithoutReassigning}
              </OutlinedButton>
              <FilledButton size="small" onClick={reassignAndDelete}>
                {shgAssociationModal.reassignAndDelete}
              </FilledButton>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Modal>
  );
};
