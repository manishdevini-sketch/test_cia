// react
import { Dispatch, SetStateAction, useCallback, useEffect } from 'react';

// mui
import {
  Box,
  Grid,
  IconButton,
  Stack,
  SxProps,
  Typography,
  alpha,
  styled,
  useTheme,
} from '@mui/material';

// icons
import CloseIcon from 'src/icons/closeIcon';

// component utils
import { formatBytes } from 'src/stories/components/BulkUpload/utils';

// redux
import { useDispatch, useSelector } from 'react-redux';

// components
import { LinearProgress, UploadConstants } from 'src/stories/components/BulkUpload';
import { Iconify } from 'src/stories/components/Iconify';

// static data
import {
  error422Message,
  manageDataDropzone,
  successMessage,
  successMessageSubHeading,
} from 'src/_cmp_static';

// context
import { TopicsEnum } from 'src/contexts/BulkUploadModalContext';
import { TRootState } from 'src/redux/rootReducer';

// TODO: For Page integration the FAILED_SIZE state needs to be referenced in bulk-upload.

export enum DropzoneStates {
  DEFAULT = 'default',
  FAILED = 'failed',
  FAILED_SIZE = 'failedSize',
  ACCEPTED = 'accepted',
  UPLOADING = 'uploading',
  SUCCESSFUL = 'successful',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
}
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

const RotatingIcon = styled(Iconify)({
  animation: 'loading 1s infinite linear',
  '@keyframes loading': {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' },
  },
});

interface IDropzoneState {
  state?: DropzoneStates;
  setDropzoneState?: Dispatch<SetStateAction<DropzoneStates>>;
  file: File;
  removeFile: () => void;
  errNo?: number;
  topic: string;
  dropzoneSx?: SxProps;
  progressBar?: number;
  timeDuration?: number;
  message?: string;
}

export const DropzoneState = ({
  state,
  setDropzoneState,
  file,
  removeFile,
  topic,
  dropzoneSx,
  progressBar,
  timeDuration,
  message,
}: IDropzoneState) => {
  const theme = useTheme();
  const { bulkUploadSummary } = useSelector((state: TRootState) => state.bulkUpload);
  const {
    totalRecords,
    totalRecordToBeInserted,
    totalRecordInserted,
    totalFailedInserted,
    totalRecordToBeDeactivated,
    totalRecordDeactivated,
    totalRecordFailedToDeactivate,
  } = bulkUploadSummary;
  const { isAdminBulkUpload } = useSelector((state: TRootState) => state.common);
  let render;
  let topicName = '';
  switch (topic) {
    case TopicsEnum.STAKEHOLDER:
      topicName = 'Stakeholder Analysis';
      break;
    case TopicsEnum.COMMUNICATION:
      topicName = 'Communication';
      break;
    case TopicsEnum.CHANGEIMPACT:
    default:
      topicName = 'Change Impact';
      break;
  }

  const handleButtonClickRemoveFile = useCallback(() => {
    removeFile();
    if (setDropzoneState) {
      setDropzoneState(DropzoneStates.DEFAULT);
    }
  }, [removeFile, setDropzoneState]);

  const renderSummaryMessage = () =>
    (totalRecords > 0 || totalRecordToBeInserted > 0 || totalRecordToBeDeactivated > 0) && (
      <Typography
        variant="legendCIStakeholder"
        sx={{
          color: theme.palette.grey[800],
          textAlign: 'center',
          whiteSpace: 'pre-line',
        }}
      >
        {totalRecords > 0 && (
          <span>
            Total Records to be Affected: <strong>{totalRecords}</strong>
            {'\n'}
          </span>
        )}
        {totalRecordToBeInserted > 0 && (
          <span>
            Records Created/Updated: <strong>{totalRecordInserted}</strong> out of{' '}
            <strong>{totalRecordToBeInserted}</strong>
            {'\n'}
          </span>
        )}
        {totalRecordToBeDeactivated > 0 && (
          <span>
            Records Soft Deleted: <strong>{totalRecordDeactivated}</strong> out of{' '}
            <strong>{totalRecordToBeDeactivated}</strong>
          </span>
        )}
      </Typography>
    );

  const renderErrors = () =>
    (totalFailedInserted > 0 || totalRecordFailedToDeactivate > 0) && (
      <Typography
        variant="legendCIStakeholder"
        sx={{
          color: theme.palette.error.main,
          textAlign: 'center',
          whiteSpace: 'pre-line',
        }}
      >
        {totalFailedInserted > 0 && (
          <span>
            Failed Creation/Updation: <strong>{totalFailedInserted}</strong>
            {'\n'}
          </span>
        )}
        {totalRecordFailedToDeactivate > 0 && (
          <span>
            Failed Soft Deletions: <strong>{totalRecordFailedToDeactivate}</strong>
          </span>
        )}
      </Typography>
    );

  switch (state) {
    case DropzoneStates.FAILED:
      render = (
        <>
          {isAdminBulkUpload && totalRecords > 0 ? (
            <Wrapper
              container
              sx={{
                ...dropzoneSx,
              }}
            >
              <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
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
                <Typography
                  variant="dropzoneStatesTextLarge"
                  sx={{
                    mt: theme.spacing(0.5),
                    color: theme.palette.grey[450],
                    whiteSpace: 'pre-line',
                    textAlign: 'center',
                  }}
                >
                  {error422Message}
                </Typography>
                {renderSummaryMessage()}
                {renderErrors()}
              </Stack>
            </Wrapper>
          ) : (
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
              <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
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
                <Stack direction="column" spacing={0.5} alignItems="center">
                  <Typography
                    variant="dropzoneStatesTextLarge"
                    sx={{
                      color: theme.palette.grey[450],
                      whiteSpace: 'pre-line',
                      textAlign: 'center',
                    }}
                  >
                    {manageDataDropzone.clickToSelect}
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
                    {manageDataDropzone.maximumFileSize}
                  </Typography>
                </Stack>
              </Stack>
            </Wrapper>
          )}
        </>
      );
      break;
    case DropzoneStates.FAILED_SIZE:
      render = (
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
          <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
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
            <Stack direction="column" spacing={0.5} alignItems="center">
              <Typography
                variant="dropzoneStatesTextLarge"
                sx={{
                  color: theme.palette.grey[450],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {manageDataDropzone.clickToSelect}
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
                {manageDataDropzone.maximumFileSize}
              </Typography>
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case DropzoneStates.SUCCESSFUL:
      render = (
        <Wrapper
          container
          sx={{
            ...dropzoneSx,
          }}
        >
          <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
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
            <Stack direction="column" spacing={0.5} alignItems="center">
              <Typography
                variant="dropzoneStatesTextLarge"
                sx={{
                  mt: theme.spacing(0.5),
                  marginBottom: theme.spacing(5),
                  color: theme.palette.grey[450],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {successMessage}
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
                {!isAdminBulkUpload && (
                  <span>
                    {successMessageSubHeading} {topicName}.
                  </span>
                )}
              </Typography>
              {/* Summary message */}
              {(totalRecords > 0 ||
                totalRecordToBeInserted > 0 ||
                totalRecordToBeDeactivated > 0) &&
                renderSummaryMessage()}

              {/* Errors */}
              {(totalFailedInserted > 0 || totalRecordFailedToDeactivate > 0) && renderErrors()}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case DropzoneStates.ACCEPTED:
      render = (
        <Wrapper container sx={{ ...dropzoneSx }}>
          <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1.5}>
            <IconBox>
              <Iconify
                icon={'fluent:cloud-sync-complete-16-regular'}
                sx={{ color: theme.palette.cmp.lightBlue[100] }}
                height={32}
                width={32}
              />
            </IconBox>
            <Stack direction="column" rowGap={0.5}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography
                  variant="dropzoneStatesTextLarge"
                  sx={{
                    color: theme.palette.grey[1700],
                    whiteSpace: 'pre-line',
                    textAlign: 'center',
                  }}
                >
                  {UploadConstants.ADMIN_UPLOAD_FILENAME(file?.name)}
                </Typography>
                <IconButton
                  onClick={handleButtonClickRemoveFile}
                  sx={{
                    alignSelf: 'center',
                    color: theme.palette.grey[1700],
                  }}
                >
                  <CloseIcon size={8} />
                </IconButton>
              </Stack>
              <Typography
                variant="legendCIStakeholder"
                sx={{
                  marginBottom: theme.spacing(2),
                  color: theme.palette.grey[1700],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {file?.size ? formatBytes(file?.size) : ''}
              </Typography>
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case DropzoneStates.UPLOADING:
      render = (
        <Wrapper
          container
          sx={{
            backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='6' ry='6' stroke='%230080FFFF' stroke-width='2' stroke-dasharray='4%2c 13' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e")`,
            padding: theme.spacing(2.5),
            ...dropzoneSx,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              mt: theme.spacing(1),
            }}
          >
            <Box />
            <Box
              sx={{
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
              }}
            >
              <IconBox sx={{ animation: 'loading 1s infinite linear' }}>
                <RotatingIcon
                  icon={'mingcute:loading-fill'}
                  sx={{
                    color: theme.palette.cmp.lightBlue[100],
                  }}
                  height={32}
                  width={32}
                />
              </IconBox>
              <Typography
                variant="dropzoneStatesTextLarge"
                sx={{
                  color: theme.palette.grey[450],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {UploadConstants.ADMIN_UPLOAD_FILENAME(file?.name)}
              </Typography>
              <Typography
                sx={{
                  ...theme.typography.legendCIStakeholder,
                  color: theme.palette.grey[650],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {formatBytes(file?.size)} &#x2022;{' '}
                {/* TODO: Change this to actual time implementation once API is available */}
                {timeDuration !== 0 && timeDuration !== undefined
                  ? timeDuration >= 60
                    ? `${Math.floor(timeDuration / 60)} minutes , ${Math.round(
                        (timeDuration % 60) * 60
                      )} seconds left`
                    : `0 minutes , ${Math.round(timeDuration)} seconds left`
                  : message}
              </Typography>
            </Box>
            <IconButton
              onClick={handleButtonClickRemoveFile}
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

          <Grid item sx={{ mt: theme.spacing(2) }} />
          <Box sx={{ marginBottom: theme.spacing(2), width: '100%' }}>
            <LinearProgress variant="determinate" value={progressBar || 0} />
          </Box>
        </Wrapper>
      );
      break;
    case DropzoneStates.PROCESSING:
      render = (
        <Wrapper
          container
          sx={{
            backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='6' ry='6' stroke='%230080FFFF' stroke-width='2' stroke-dasharray='4%2c 13' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e")`,
            padding: theme.spacing(2.5),
            ...dropzoneSx,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
              mt: theme.spacing(1),
            }}
          >
            <Box
              sx={{
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
                mb: theme.spacing(2),
              }}
            >
              <IconBox sx={{ animation: 'loading 1s infinite linear' }}>
                <RotatingIcon
                  icon={'mingcute:loading-fill'}
                  sx={{
                    color: theme.palette.cmp.lightBlue[100],
                  }}
                  height={32}
                  width={32}
                />
              </IconBox>
              <Typography
                variant="dropzoneStatesTextLarge"
                sx={{
                  color: theme.palette.grey[450],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {UploadConstants.ADMIN_PROCESSING()}
              </Typography>
            </Box>
          </Box>
          <Grid item sx={{ mt: theme.spacing(2) }} />
          <Box sx={{ marginBottom: theme.spacing(2), width: '100%' }} />
        </Wrapper>
      );
      break;
    case DropzoneStates.DEFAULT:
    default:
      render = (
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
          <Stack direction="column" alignItems="center" justifyContent="center" rowGap={1}>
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
            <Stack direction="column" spacing={0.5} alignItems="center">
              <Typography
                variant="dropzoneStatesTextLarge"
                sx={{
                  color: theme.palette.grey[450],
                  whiteSpace: 'pre-line',
                  textAlign: 'center',
                }}
              >
                {manageDataDropzone.clickToSelect}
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
                {manageDataDropzone.maximumFileSize}
              </Typography>
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
  }
  return render;
};
