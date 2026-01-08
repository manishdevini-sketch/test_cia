// mui
import { Stack, styled, SxProps } from '@mui/material';

// types
import { ModalForm } from '@/stories/components/AddCategoryListModal/types';
import { NestedData } from '@/stories/components/AddCategoryListModal/utils';

export type AddCategoryListModalProps = {
  isOpen: boolean;
  data: NestedData[];
  closeModal?: () => void;
  handleConfirm?: (form: ModalForm) => void;
  omitIds?: string[];
  sx?: SxProps;
};

export const ModalInner = styled(Stack)(({ theme }) => ({
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 1168,
  backgroundColor: theme.newPalette.surface[95],
  borderRadius: theme.spacing(2),
  padding: `${theme.spacing(4)} ${theme.spacing(5)}`,
  zIndex: 3,
  gap: theme.spacing(2),
}));
