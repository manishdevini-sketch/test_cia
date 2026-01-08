import { Dispatch, SetStateAction } from 'react';

// mui
import { Grid, Typography, Box, useTheme, styled, IconButton } from '@mui/material';

// icons
import CloseIcon from 'src/icons/closeIcon';
import WarningIcon from 'src/icons/warningIcon';

// components
import { DropzoneStates } from 'src/stories/components/BulkUpload/DropzoneState';

const Wrapper = styled(Grid)(({ theme }) => ({
  borderRadius: theme.spacing(4),
  padding: theme.spacing(2.5),
  minWidth: theme.spacing(80),
  minHeight: theme.spacing(32),
  margin: theme.spacing(3),
  background: theme.palette.grey[75],
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  columnGap: theme.spacing(2),
}));

export interface IUploadSummaryError {
  errorMessage?: string;
  state?: DropzoneStates;
  setState?: Dispatch<SetStateAction<DropzoneStates>>;
}

export const UploadSummaryError = ({ errorMessage, setState }: IUploadSummaryError) => {
  const theme = useTheme();

  function handleButtonClick() {
    if (setState) {
      setState(DropzoneStates.DEFAULT);
    }
  }

  return (
    <>
      {DropzoneStates.FAILED || DropzoneStates.FAILED_SIZE ? (
        <Wrapper container>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              paddingLeft: theme.spacing(4),
            }}
          >
            <Box />
            <Box sx={{ mt: theme.spacing(4) }}>
              <WarningIcon />
            </Box>
            <IconButton
              onClick={handleButtonClick}
              sx={{
                alignSelf: 'flex-start',
                '&:focus-visible': {
                  outline: `2px solid ${theme.palette.action.focus}`,
                  outlineOffset: theme.spacing(0.8),
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <Typography
            sx={{
              ...theme.typography.dropzoneStatesTextLarge,
              color: theme.palette.grey[450],
              mt: theme.spacing(2),
              whiteSpace: 'pre-line',
              textAlign: 'center',
            }}
          >
            {errorMessage}
          </Typography>
        </Wrapper>
      ) : null}
    </>
  );
};
