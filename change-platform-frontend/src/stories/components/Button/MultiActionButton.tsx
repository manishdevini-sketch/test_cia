// @mui
import { Divider, Stack, SxProps, useTheme } from '@mui/material';

// components
import { FilledButton } from 'src/stories/components/Button/FilledButton';
import { OutlinedButton } from 'src/stories/components/Button/OutlinedButton';

interface IMultiActionButtonProps {
  isAddMode: boolean;
  isEditMode: boolean;
  isCreateMode?: boolean;
  handleSave: (e, val?: boolean) => void;
  handleCancel: () => void;
  handleDelete?: () => void;
  buttonTitle: string;
  hideDelete?: boolean;
  showSaveForLater?: boolean;
  isShowSaveForLaterEnabled?: boolean;
  sx?: SxProps;
  isSubmitEnabled?: boolean;
}

export const MultiActionButton = ({
  isAddMode,
  isEditMode,
  isCreateMode,
  handleSave,
  handleCancel,
  handleDelete,
  buttonTitle,
  hideDelete = true,
  showSaveForLater,
  isShowSaveForLaterEnabled = true,
  sx,
  isSubmitEnabled = true,
}: IMultiActionButtonProps) => {
  const theme = useTheme();

  return (
    <Stack rowGap={2.75} sx={sx}>
      <Divider
        sx={{
          backgroundColor:
            (!hideDelete && !isAddMode && !isCreateMode) || (!isEditMode && !isAddMode)
              ? theme.newPalette.neutrals[90]
              : undefined,
        }}
      />
      <Stack
        direction="row"
        justifyContent="center"
        spacing={1.5}
        mb={2.75}
        style={{ paddingLeft: 'calc(100vw - 100%)' }}
      >
        {hideDelete ||
          (isEditMode && !isAddMode && !isCreateMode && (
            <OutlinedButton
              size="small"
              onClick={handleDelete}
              icon="ic:outline-delete"
              sx={{
                textTransform: 'none',
                border: 'transparent',
                color: theme.newPalette.texts[20],
                ':hover': {
                  backgroundColor: 'transparent',
                  color: theme.newPalette.blue[50],
                  '::after': {
                    content: '""',
                    position: 'absolute',
                    left: 33,
                    bottom: theme.spacing(1),
                    width: theme.spacing(5.7),
                    height: theme.spacing(0.3),
                    backgroundColor: theme.newPalette.blue[50],
                  },
                },
                '& .MuiButton-startIcon>*:nth-of-type(1)': {
                  fontSize: theme.spacing(2),
                  mb: theme.spacing(0.25),
                  color: theme.newPalette.neutrals[20],
                },
                ':focus-visible': {
                  outline: theme.newPalette.primary[50],
                  '::after': {
                    content: '""',
                    position: 'absolute',
                    left: 33,
                    bottom: theme.spacing(1),
                    width: theme.spacing(5.7),
                    height: theme.spacing(0.3),
                    backgroundColor: theme.newPalette.texts[20],
                  },
                },
              }}
            >
              Delete
            </OutlinedButton>
          ))}

        {showSaveForLater && isCreateMode && (
          <OutlinedButton
            size="small"
            disabled={(!isAddMode && !isShowSaveForLaterEnabled) || !isEditMode}
            onClick={(e) => handleSave(e, true)}
            sx={{ textTransform: 'none' }}
          >
            Save for later
          </OutlinedButton>
        )}

        <OutlinedButton
          size="small"
          disabled={!isEditMode && !isAddMode}
          onClick={handleCancel}
          sx={{
            ':hover': {
              backgroundColor: theme.newPalette.primary[50],
              color: 'white',
              borderColor: theme.newPalette.primary[50],
            },
            ':focus-visible': {
              outline: theme.newPalette.primary[50],
            },
          }}
        >
          Cancel
        </OutlinedButton>

        <FilledButton
          size="small"
          disabled={(!isEditMode && !isAddMode) || !isSubmitEnabled}
          onClick={handleSave}
          sx={{ textTransform: 'none' }}
        >
          {buttonTitle}
        </FilledButton>
      </Stack>
    </Stack>
  );
};
