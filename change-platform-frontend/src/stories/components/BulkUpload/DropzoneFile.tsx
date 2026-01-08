// mui
import { Box, Grid, Stack, SxProps, Typography, alpha, styled, useTheme } from '@mui/material';

import { Iconify } from 'src/stories/components/Iconify';

// static data
import { adminDataLogoUpload } from 'src/_cmp_static';
import CircularProgress from '@mui/material/CircularProgress';

const Wrapper = styled(Grid)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  minWidth: theme.spacing(123.5),
  minHeight: theme.spacing(17.75),
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  justifyContent: 'center',
  columnGap: theme.spacing(2),
}));

const IconBox = styled(Box)(({ theme }) => ({
  borderRadius: theme.spacing(8),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

interface IDropzoneFile {
  file: File | null;
  dropzoneSx?: SxProps;
  errorMessage?: string;
  successMessage?: string;
  loadingProgress?: boolean;
  uploadIconSuccess?: boolean;
}

export const DropzoneFile = ({
  file,
  dropzoneSx,
  errorMessage,
  successMessage,
  loadingProgress,
  uploadIconSuccess,
}: IDropzoneFile) => {
  const theme = useTheme();
  return (
    <Wrapper
      container
      sx={{
        backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='6' ry='6' stroke='%2398979BFF' stroke-width='2' stroke-dasharray='4%2c 13' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e")`,
        '&:hover': {
          backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='6' ry='6' stroke='%230080FFFF' stroke-width='2' stroke-dasharray='4%2c 13' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e")`,
          backgroundColor: alpha(theme.palette.cmp.lightBlue[300], 0.95),
          cursor: 'pointer',
        },
        ...dropzoneSx,
      }}
    >
      {successMessage && (
        <Stack direction="column" spacing={0.5} alignItems="center">
          <Typography
            variant="dropzoneStatesTextLarge"
            sx={{
              color: theme.palette.chart.green[1],
              whiteSpace: 'pre-line',
              textAlign: 'center',
            }}
          >
            {successMessage}
          </Typography>
        </Stack>
      )}
      {file && (
        <Stack direction="column" spacing={0.5} alignItems="center">
          <Typography
            variant="dropzoneStatesTextLarge"
            sx={{
              color: theme.palette.chart.blue[1],
              whiteSpace: 'pre-line',
              textAlign: 'center',
            }}
          >
            {file.name}
          </Typography>
        </Stack>
      )}
      {loadingProgress ? (
        <Box sx={{ display: 'flex' }}>
          <CircularProgress size={24} />
        </Box>
      ) : (
        <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
          {uploadIconSuccess ? (
            <IconBox
              sx={{
                backgroundColor: theme.palette.cmp.green[100],
                width: 30,
                height: 30,
              }}
            >
              <Iconify
                icon={'material-symbols-light:check'}
                sx={{ color: theme.palette.cmp.green[200] }}
                height={18}
                width={18}
              />
            </IconBox>
          ) : (
            <IconBox
              sx={{
                backgroundColor: alpha(theme.palette.cmp.lightBlue[200], 0.5),
                width: 30,
                height: 30,
              }}
            >
              <Iconify
                icon={'ic:outline-cloud-upload'}
                sx={{ color: alpha(theme.palette.cmp.lightBlue[100], 0.9) }}
                height={12}
                width={18}
              />
            </IconBox>
          )}
          <Stack direction="column" spacing={0.5} alignItems="center">
            <Typography
              variant="dropzoneStatesTextLarge"
              sx={{
                color: theme.palette.grey[450],
                whiteSpace: 'pre-line',
                textAlign: 'center',
              }}
            >
              {adminDataLogoUpload.clickToSelect}
            </Typography>
            <Typography
              variant="legendCIStakeholder"
              sx={{
                mb: theme.spacing(3.5),
                color: theme.palette.grey[650],
                whiteSpace: 'pre-line',
                textAlign: 'center',
              }}
            >
              {adminDataLogoUpload.maximumFileSize}
            </Typography>
          </Stack>
        </Stack>
      )}
    </Wrapper>
  );
};
