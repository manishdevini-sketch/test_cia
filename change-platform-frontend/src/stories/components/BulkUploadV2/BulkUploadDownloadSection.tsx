'use client';

// react
import { useState, Dispatch, SetStateAction, useRef, useEffect } from 'react';

// mui
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  List,
  ListItem,
  ListItemProps,
  Stack,
  SxProps,
  Typography,
  useTheme,
  Snackbar,
  Alert,
} from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { Tooltip } from 'src/stories/components/Tooltip';
import { Notification, NotificationAlert, SIZES } from '@/stories/components/Notification';

// icons
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

// static
import { formatDate } from 'src/utils/formatTime';
import { DownloadSectionStaticData, errorDownloadFile, errorExportFile } from 'src/_cmp_static';
import { setIsExportError } from 'src/redux/slices/bulkUpload';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { TemplatesMap } from 'src/contexts/BulkUploadModalContext';

interface IInstructionListItemProps {
  text: string;
  sxProps?: SxProps;
  listItemProps?: ListItemProps;
  isAdminBulkUpload?: boolean;
}
export interface IUploadDownload {
  type: string;
  fileName: string | null;
  lastModifiedBy: string;
  lastModifiedByTooltip?: string;
  lastModifiedOn: string;
  status: string;
  transactionType: string;
  emailId: string | null;
}

export interface IPreviousDownload {
  type: string;
  fileName: string | null;
  userName: string;
  lastModifiedByTooltip?: string;
  lastModifiedOn: string;
  status: string;
  transactionType: string;
  emailId: string | null;
}

interface FileError {
  fileName: string;
  errorId: number;
}

export interface IBulkUploadDownloadSectionProps {
  topicName?: string;
  previousDownloads?: IPreviousDownload[];
  lastModifiedData?: IUploadDownload;
  isLoadingExport?: boolean;
  isLoadingDownloadButton?: number[];
  handleClickExport?: () => void;
  exportingStatus?: string;
  handleClickDownload?: (fileName: string, index: number) => void;
  isExportError?: boolean;
  isDownloadError?: boolean;
  downloadErrorsList?: FileError[];
  isAccordionExpanded?: boolean;
  setIsAccordionExpanded?: Dispatch<SetStateAction<boolean>>;
  setDownloadErrorsList?: Dispatch<SetStateAction<FileError[]>>;
}

const InstructionListItem = ({
  text,
  sxProps,
  listItemProps,
  isAdminBulkUpload,
}: IInstructionListItemProps) => {
  const theme = useTheme();
  return (
    <ListItem
      sx={{
        display: 'list-item',
        p: 0,
        ...theme.newTypography.label.regular.m,
        color: theme.newPalette.texts[35],
        fontWeight: 400,
        ...(isAdminBulkUpload
          ? {
              [theme.breakpoints.down('xl')]: {
                fontSize: theme.spacing(1.3125),
              },
            }
          : {
              [theme.breakpoints.down('lg')]: {
                fontSize: theme.spacing(1.3125),
              },
            }),
        ...sxProps,
      }}
      {...listItemProps}
    >
      {text}
    </ListItem>
  );
};

export const BulkUploadDownloadSection = ({
  topicName,
  previousDownloads,
  lastModifiedData,
  isLoadingExport,
  isLoadingDownloadButton,
  handleClickExport,
  exportingStatus,
  handleClickDownload,
  isExportError,
  isDownloadError,
  downloadErrorsList,
  isAccordionExpanded,
  setIsAccordionExpanded,
  setDownloadErrorsList,
}: IBulkUploadDownloadSectionProps) => {
  const theme = useTheme();
  const { isAdminBulkUpload } = useSelector((propState: TRootState) => propState.common);

  const [copySuccess, setCopySuccess] = useState(false);
  const dispatch = useDispatch();

  const [isTruncated, setIsTruncated] = useState(false);

  const notificationStyles = {
    width: 'auto',
    '.MuiStack-root': {
      color: theme.newPalette.alert[100],
      width: 'auto',
      margin: 0,
      '.MuiStack-root': {
        width: 'auto',
      },
    },
  };
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(true); // Shows notification
    });
  };

  const handleAccordionToggle = () => {
    if (setIsAccordionExpanded) {
      setIsAccordionExpanded((prev) => !prev);
    }
  };

  const handleOnClose = (isDownloadError, downloadErrorsList, file) => {
    if (isDownloadError && downloadErrorsList && setDownloadErrorsList) {
      const updatedList = downloadErrorsList.filter((item) => item.fileName !== file.fileName);
      setDownloadErrorsList(updatedList);
    }
  };

  const isButtonLoading = (index: number): boolean =>
    Array.isArray(isLoadingDownloadButton) && isLoadingDownloadButton.includes(index);

  const textRef = useRef<HTMLSpanElement | null>(null);

  const fileNames = Array.isArray(previousDownloads)
    ? previousDownloads.map((download) => download.fileName)
    : [];

  useEffect(() => {
    if (textRef.current) {
      const element = textRef.current;
      // Calculate line height (approximate method)
      const style = window.getComputedStyle(element);
      const lineHeight = parseInt(style.lineHeight) || parseInt(style.fontSize) * 1.2;
      // Check if text exceeds 2 lines
      const maxHeight = lineHeight * 2;
      const isOverflowing = element.scrollHeight > maxHeight;
      setIsTruncated(isOverflowing);
    }
  }, [fileNames]);

  return (
    <Stack
      rowGap={theme.spacing(3)}
      sx={{
        width: isAdminBulkUpload ? { xl: 551, lg: 445, md: 322 } : { xl: 551, lg: 431, md: 322 },
      }}
    >
      <Snackbar
        open={copySuccess}
        autoHideDuration={5000}
        onClose={() => setCopySuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setCopySuccess(false)} severity="success">
          Copied to clipboard!
        </Alert>
      </Snackbar>
      <Stack rowGap={theme.spacing(0.5)}>
        <Box>
          <Typography
            sx={{
              ...theme.newTypography.title.h2,
              fontWeight: 400,
              color: theme.newPalette.texts[20],
              minHeight: theme.spacing(5),
              ...(isAdminBulkUpload
                ? {
                    [theme.breakpoints.down('xl')]: {
                      fontSize: theme.spacing(3),
                      minHeight: theme.spacing(3.75),
                    },
                  }
                : {
                    [theme.breakpoints.down('lg')]: {
                      fontSize: theme.spacing(3),
                      minHeight: theme.spacing(3.75),
                    },
                  }),
            }}
          >
            {DownloadSectionStaticData.title}
          </Typography>
        </Box>
        {isExportError && (
          <Notification
            title={errorExportFile.errorMessage}
            state={NotificationAlert.ALERT}
            size={SIZES.SMALL}
            sx={{ ...notificationStyles, height: theme.spacing(4.5) }}
          />
        )}
        <Stack
          rowGap={theme.spacing(1)}
          pt={theme.spacing(1)}
          sx={{ paddingTop: isExportError ? theme.spacing(1) : theme.spacing(2) }}
        >
          <Stack
            direction="row"
            columnGap={
              isAdminBulkUpload
                ? { xl: theme.spacing(1), lg: theme.spacing(0.75), md: theme.spacing(0.75) }
                : { xl: theme.spacing(1), lg: theme.spacing(1), md: theme.spacing(0.75) }
            }
            sx={{ alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
          >
            <Typography
              sx={{
                ...theme.newTypography.title.h5,
                color: theme.newPalette.texts[20],
                ...(isAdminBulkUpload
                  ? {
                      [theme.breakpoints.down('xl')]: {
                        fontSize: theme.spacing(1.5),
                      },
                    }
                  : {
                      [theme.breakpoints.down('lg')]: {
                        fontSize: theme.spacing(1.5),
                      },
                    }),
                flexGrow: 1,
              }}
            >
              {topicName
                ? DownloadSectionStaticData.exportTitle.replace(
                    '[topicName]',
                    TemplatesMap[topicName] && TemplatesMap[topicName]?.displayValue
                      ? TemplatesMap[topicName].displayValue
                      : topicName.toLowerCase()
                  )
                : ''}
            </Typography>
            <OutlinedButton
              size="small"
              sx={{
                borderRadius: theme.spacing(12.5),
                backgroundColor: theme.newPalette.neutrals[20],
                color: theme.newPalette.common.white,
                border: 'none',
                [theme.breakpoints.up(isAdminBulkUpload ? 'xl' : 'lg')]: {
                  lineHeight: theme.spacing(2.45),
                  fontSize: theme.spacing(1.75),
                  fontWeight: 500,
                  padding: theme.spacing(0.875, 1.5),
                  minHeight: isAdminBulkUpload ? theme.spacing(3.1875) : theme.spacing(4.25),
                  minWidth: theme.spacing(12.75),
                },
                [theme.breakpoints.down(isAdminBulkUpload ? 'xl' : 'lg')]: {
                  lineHeight: theme.spacing(1.8375),
                  fontSize: '10.5px',
                  padding: theme.spacing(0.65625, 1.125),
                  minHeight: theme.spacing(3.1875),
                  minWidth: theme.spacing(9.625),
                },
                '& .MuiButton-startIcon': {
                  marginLeft: 0,
                  [theme.breakpoints.down(isAdminBulkUpload ? 'xl' : 'lg')]: {
                    marginRight: theme.spacing(0.75),
                  },
                },
                '& .MuiButton-endIcon': {
                  marginRight: 0,
                  [theme.breakpoints.down(isAdminBulkUpload ? 'xl' : 'lg')]: {
                    marginLeft: theme.spacing(0.75),
                  },
                },
              }}
              endIcon={isLoadingExport ? '' : 'mdi:tray-download'}
              onClick={() => {
                if (handleClickExport) {
                  handleClickExport();
                  dispatch(setIsExportError(false));
                }
              }}
              disabled={isLoadingExport && exportingStatus === 'exporting'}
              aria-label={DownloadSectionStaticData.exportBtnAltText}
              iconSx={{
                [theme.breakpoints.up(isAdminBulkUpload ? 'xl' : 'lg')]: {
                  width: 16,
                  height: 16,
                },
                [theme.breakpoints.down(isAdminBulkUpload ? 'xl' : 'lg')]: {
                  width: 12,
                  height: 12,
                },
              }}
            >
              <Typography
                sx={{
                  [theme.breakpoints.up(isAdminBulkUpload ? 'xl' : 'lg')]: {
                    paddingTop: theme.spacing(0.125),
                    height: theme.spacing(2.5),
                    minWidth: isLoadingExport ? theme.spacing(6.375) : theme.spacing(5.75),
                    lineHeight: theme.spacing(2.45),
                    fontSize: theme.spacing(1.75),
                    fontWeight: 500,
                  },
                  [theme.breakpoints.down(isAdminBulkUpload ? 'xl' : 'lg')]: {
                    minWidth: isLoadingExport ? theme.spacing(7.375) : theme.spacing(4.375),
                    height: theme.spacing(1.875),
                    lineHeight: theme.spacing(1.8375),
                    fontSize: theme.spacing(1.3125),
                    fontWeight: 500,
                  },
                }}
              >
                {isLoadingExport && exportingStatus === 'exporting'
                  ? DownloadSectionStaticData.exportingButtonTitle
                  : exportingStatus === 'done'
                    ? DownloadSectionStaticData.exportButtonTitle
                    : DownloadSectionStaticData.exportButtonTitle}
              </Typography>
            </OutlinedButton>
          </Stack>

          <Typography
            sx={{
              ...theme.newTypography.label.regular.m,
              fontWeight: 400,
              color: theme.newPalette.texts[35],
              ...(isAdminBulkUpload
                ? {
                    [theme.breakpoints.down('xl')]: {
                      fontSize: theme.spacing(1.3125),
                    },
                  }
                : {
                    [theme.breakpoints.down('lg')]: {
                      fontSize: theme.spacing(1.3125),
                    },
                  }),
              minHeight: theme.spacing(2.5),
            }}
          >
            {lastModifiedData ? (
              <>
                {DownloadSectionStaticData.lastExportTitle
                  .replace(
                    '[lastModifiedOn]',
                    formatDate(new Date(lastModifiedData?.lastModifiedOn), 'MM/dd/yyyy ')
                  )

                  .replace('[lastModifiedBy]', '')}
                <Tooltip
                  tooltipSx={{
                    width: 'fit-content',
                    maxWidth: 'none',
                  }}
                  sx={{
                    fontSize: theme.spacing(1.75),
                    fontWeight: 400,
                    lineHeight: theme.spacing(2.1),
                    paddingY: theme.spacing(1),
                    width: 'auto',
                    maxWidth: '100%', // Allow tooltip to adjust width
                  }}
                  filteredPlacement="top-start"
                  arrow
                  title={
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      width="100%"
                      sx={{
                        gap: '8px',
                      }}
                    >
                      {lastModifiedData?.emailId ?? ''}

                      <Typography
                        sx={{
                          whiteSpace: 'nowrap',
                          maxWidth: 'fit-content',
                          ...theme.newTypography.label.regular.s,
                        }}
                      />
                      <OutlinedButton
                        size={'small'}
                        icon={'ic:baseline-content-copy'}
                        sx={{
                          minWidth: 'unset', // Ensure button takes minimal space
                          padding: 0,
                          border: 'transparent',
                          '.MuiButton-endIcon>*:nth-of-type(1)': {
                            fontSize: theme.spacing(2),
                          },
                          '.MuiButton-startIcon': { margin: 0 },
                          '.MuiButton-endIcon': { margin: 0 },
                          '&:hover': {
                            borderColor: 'transparent',
                            backgroundColor: 'transparent',
                            color: theme.newPalette.blue[50],
                          },
                        }}
                        onClick={() => handleCopy(lastModifiedData?.emailId || '')}
                      >
                        {''}
                      </OutlinedButton>
                    </Stack>
                  }
                >
                  <span>{lastModifiedData?.lastModifiedBy}</span>
                </Tooltip>
              </>
            ) : (
              DownloadSectionStaticData.lastExportTitleNoData
            )}
          </Typography>
        </Stack>

        <Stack
          sx={{
            padding: {
              xl: theme.spacing(2, 3, 0, 0),
              lg: isAdminBulkUpload ? theme.spacing(1.5, 2.25, 0, 0) : theme.spacing(2, 3, 0, 0),
              md: theme.spacing(1.5, 2.25, 0, 0),
              xs: theme.spacing(1.5, 2.25, 0, 0),
            },
            rowGap: {
              xl: theme.spacing(1),
              lg: isAdminBulkUpload ? theme.spacing(0.75) : theme.spacing(1),
              md: theme.spacing(0.75),
              xs: theme.spacing(0.75),
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              [theme.breakpoints.up('lg')]: {
                height: theme.spacing(5),
              },
              [theme.breakpoints.down('lg')]: {
                height: theme.spacing(3.75),
              },
            }}
          >
            <Typography
              sx={{
                ...theme.newTypography.title.h5,
                color: theme.newPalette.texts[20],
                ...(isAdminBulkUpload
                  ? {
                      [theme.breakpoints.down('xl')]: {
                        fontSize: theme.spacing(1.5),
                      },
                    }
                  : {
                      [theme.breakpoints.down('lg')]: {
                        fontSize: theme.spacing(1.5),
                      },
                    }),
              }}
            >
              {DownloadSectionStaticData.instructionsTitle}
            </Typography>
          </Box>

          {topicName === 'USER' ? (
            <List
              sx={{
                listStyleType: 'disc',
                p: 0,
                pl: { xl: 3, lg: 3, md: 2.25 },
                minHeight: {
                  xl: isAdminBulkUpload ? theme.spacing(7.5) : theme.spacing(5),
                  lg: isAdminBulkUpload ? theme.spacing(4.875) : theme.spacing(10),
                  md: isAdminBulkUpload ? theme.spacing(9.75) : theme.spacing(7.5),
                  xs: isAdminBulkUpload ? theme.spacing(9.75) : theme.spacing(7.5),
                },
              }}
            >
              {DownloadSectionStaticData.instructionsForUserInfo.map(
                (instruction, index, array) => (
                  <InstructionListItem
                    key={`instruction-${crypto.randomUUID()}`}
                    text={instruction}
                    isAdminBulkUpload={isAdminBulkUpload}
                    sxProps={{
                      listStyleType: index === array.length - 1 ? 'none' : 'disc',
                      pl: 0,
                    }}
                  />
                )
              )}
            </List>
          ) : (
            <List
              sx={{
                listStyleType: 'disc',
                p: 0,
                pl: { xl: 3, lg: 3, md: 2.25, xs: 2.25 },
                minHeight: {
                  xl: isAdminBulkUpload ? theme.spacing(7.5) : theme.spacing(5),
                  lg: isAdminBulkUpload ? theme.spacing(4.875) : theme.spacing(10),
                  md: isAdminBulkUpload ? theme.spacing(9.75) : theme.spacing(7.5),
                  xs: isAdminBulkUpload ? theme.spacing(9.75) : theme.spacing(7.5),
                },
              }}
            >
              {DownloadSectionStaticData.instructions.map((instruction) => (
                <InstructionListItem
                  key={`instruction-${crypto.randomUUID()}`}
                  text={instruction}
                  isAdminBulkUpload={isAdminBulkUpload}
                />
              ))}
            </List>
          )}
        </Stack>
      </Stack>

      {previousDownloads && previousDownloads.length > 0 && (
        <Accordion
          expanded={isAccordionExpanded}
          onChange={handleAccordionToggle}
          sx={{
            border: 'none',
            borderTop: `2px solid ${theme.newPalette.surface[92]}`,
            '::before': { display: 'none' },
            '&.Mui-expanded': {
              boxShadow: 'none',
              margin: 0,
              borderRadius: theme.spacing(0),
            },
          }}
        >
          <Stack
            direction="column"
            sx={{
              paddingBottom: theme.spacing(1.25),
            }}
          >
            <AccordionSummary
              expandIcon={
                <ExpandMoreIcon
                  sx={{
                    transition: 'transform 0.3s ease',
                    [theme.breakpoints.down('lg')]: {
                      width: 18,
                      height: 18,
                    },
                  }}
                />
              }
              aria-controls="panel1-content"
              id="panel1-header"
              sx={{
                p: 0,
                minHeight: 0,

                '&.Mui-expanded': {
                  minHeight: 0,
                },
                '.MuiAccordionSummary-content': {
                  margin: 0,
                  '&.Mui-expanded': {
                    minHeight: 0,
                    margin: 0,
                  },
                },
                '.MuiAccordionSummary-expandIconWrapper': {
                  padding: theme.spacing(1),
                  [theme.breakpoints.up('lg')]: {
                    padding: theme.spacing(1),
                    margin: theme.spacing(0.25, 0),
                  },
                  [theme.breakpoints.down('lg')]: {
                    padding: theme.spacing(0.75),
                    margin: theme.spacing(0.1875, 0),
                  },
                },
                [theme.breakpoints.up('xl')]: {
                  marginTop: theme.spacing(3),
                  marginBottom: theme.spacing(1),
                },
                [theme.breakpoints.up('lg')]: {
                  marginTop: theme.spacing(2),
                  marginBottom: theme.spacing(1),
                },
                [theme.breakpoints.down('lg')]: {
                  marginTop: theme.spacing(1.5),
                  marginBottom: theme.spacing(0.75),
                },
              }}
            >
              <Typography
                sx={{
                  ...theme.newTypography.title.h5,
                  color: theme.newPalette.texts[20],
                  [theme.breakpoints.up('lg')]: {
                    minWidth: theme.spacing(27.125),
                  },
                  [theme.breakpoints.down('lg')]: {
                    fontSize: theme.spacing(1.5),
                    minWidth: theme.spacing(20.375),
                  },
                }}
              >
                {DownloadSectionStaticData.previousVersionsTitle}
              </Typography>
            </AccordionSummary>
            <Typography
              sx={{
                ...theme.newTypography.label.regular.m,
                fontWeight: 400,
                color: theme.newPalette.texts[35],
                [theme.breakpoints.down('lg')]: {
                  fontSize: theme.spacing(1.25),
                },
              }}
            >
              {DownloadSectionStaticData.previousVersionsSubtitle}
            </Typography>
          </Stack>
          <AccordionDetails sx={{ p: 0 }}>
            <Stack gap={2}>
              {isDownloadError &&
                downloadErrorsList &&
                downloadErrorsList.map((file) => (
                  <Notification
                    key={`notification-${crypto.randomUUID()}`}
                    title={errorDownloadFile.errorMessage(file.fileName)}
                    state={NotificationAlert.ALERT}
                    size={SIZES.SMALL}
                    sx={notificationStyles}
                    hasCloseIcon
                    onClose={() => handleOnClose(isDownloadError, downloadErrorsList, file)}
                  />
                ))}
              <Box
                sx={{
                  overflow: 'auto',
                  [theme.breakpoints.up('lg')]: {
                    maxHeight: 180,
                  },
                  [theme.breakpoints.down('lg')]: {
                    maxHeight: 135,
                  },
                  '&::-webkit-scrollbar': { width: 8 },
                  '&::-webkit-scrollbar-thumb': {
                    background: theme.palette.grey[375],
                    borderRadius: theme.spacing(1.25),
                    border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
                    backgroundClip: 'content-box',
                  },
                  '&::-webkit-scrollbar-track': {
                    margin: theme.spacing(1),
                  },
                }}
              >
                {previousDownloads?.map((download, index) => (
                  <Stack
                    // eslint-disable-next-line react/no-array-index-key
                    key={`previous-download-${index}`}
                    direction="row"
                    sx={{
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      borderBottom: `1px solid ${theme.newPalette.surface[90]}`,
                      '&:last-child': { borderBottom: 'none' },
                      [theme.breakpoints.up('xl')]: {
                        gap: theme.spacing(2),
                        padding: theme.spacing(1.5, 3),
                      },
                      [theme.breakpoints.up('lg')]: {
                        gap: theme.spacing(2),
                        padding: theme.spacing(1.5, 3),
                      },
                      [theme.breakpoints.down('lg')]: {
                        gap: theme.spacing(1.5),
                        padding: theme.spacing(1.5, 2.25),
                      },
                    }}
                  >
                    <Stack
                      direction="column"
                      sx={{
                        flexGrow: 1,
                        [theme.breakpoints.up('xl')]: {
                          maxWidth: '338px',
                        },
                        [theme.breakpoints.up('lg')]: {
                          maxWidth: '254px',
                        },
                        [theme.breakpoints.down('lg')]: {
                          maxWidth: '162px',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                        }}
                      >
                        {isTruncated ? (
                          <Tooltip
                            arrow
                            title={download.fileName}
                            tooltipSx={{
                              width: 'fit-content', // Let width adjust dynamically
                              maxWidth: 'none', // Remove any width constraint
                            }}
                            sx={{
                              fontSize: theme.spacing(1.75),
                              fontWeight: 400,
                              lineHeight: theme.spacing(2.1),
                              paddingY: theme.spacing(1),
                              width: 'auto',
                            }}
                            filteredPlacement="top-start"
                            componentsProps={{
                              tooltip: {
                                sx: {
                                  maxWidth: 'none',
                                },
                              },
                            }}
                          >
                            <Typography
                              ref={textRef}
                              sx={{
                                color: theme.newPalette.texts[20],
                                ...theme.newTypography.label.medium.s,
                                overflow: 'hidden', // Ensure hidden overflow
                                maxWidth: '300px',
                                textOverflow: 'ellipsis',
                                wordBreak: 'break-word',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                lineHeight: '20px',
                                cursor: 'pointer',
                              }}
                            >
                              {download.fileName}
                            </Typography>
                          </Tooltip>
                        ) : (
                          <Typography
                            ref={textRef}
                            sx={{
                              color: theme.newPalette.texts[20],
                              ...theme.newTypography.label.medium.s,
                              overflow: 'hidden',
                              maxWidth: '300px',
                              textOverflow: 'ellipsis',
                              wordBreak: 'break-word',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              lineHeight: '20px',
                            }}
                          >
                            {download.fileName}
                          </Typography>
                        )}
                      </Box>
                      <Typography
                        sx={{
                          color: theme.newPalette.texts[35],
                          ...theme.newTypography.label.regular.s,
                          wordWrap: 'break-word',
                          [theme.breakpoints.down('lg')]: {
                            fontSize: theme.spacing(1.125),
                          },
                        }}
                      >
                        {DownloadSectionStaticData.previousUploadOn
                          .replace(
                            '[lastModifiedOn]',
                            formatDate(new Date(download?.lastModifiedOn), 'MM/dd/yyyy ')
                          )
                          .replace('[lastModifiedBy]', '')}

                        <Tooltip
                          tooltipSx={{
                            width: 'fit-content', // Let width adjust dynamically
                            maxWidth: 'none', // Remove any width constraint
                          }}
                          sx={{
                            fontSize: theme.spacing(1.75),
                            fontWeight: 400,
                            lineHeight: theme.spacing(2.1),
                            paddingY: theme.spacing(1),
                            width: 'auto',
                          }}
                          filteredPlacement="top-start"
                          arrow
                          title={
                            <Stack
                              direction="row"
                              sx={{
                                gap: '8px',
                              }}
                            >
                              <span>{download?.emailId ?? ''}</span>
                              <OutlinedButton
                                size={'small'}
                                icon={'ic:baseline-content-copy'}
                                sx={{
                                  minWidth: 'unset', // Ensure button takes minimal space
                                  padding: 0,
                                  border: 'none',
                                  backgroundColor: 'transparent',
                                  '&:hover': {
                                    backgroundColor: 'transparent',
                                    color: theme.newPalette.blue[50],
                                  },
                                }}
                                onClick={() => handleCopy(lastModifiedData?.emailId || '')}
                              >
                                {''}
                              </OutlinedButton>
                            </Stack>
                          }
                        >
                          <span>{download.userName}</span>
                        </Tooltip>
                      </Typography>
                    </Stack>
                    <OutlinedButton
                      size={'small'}
                      endIcon={isButtonLoading(index) ? '' : 'mdi:tray-download'}
                      sx={{
                        [theme.breakpoints.up('lg')]: {
                          fontSize: theme.spacing(1.75),
                          fontWeight: 500,
                          lineHeight: theme.spacing(2.45),
                          borderRadius: theme.spacing(12.5),
                          padding: theme.spacing(0.875, 1.5),
                          minWidth: theme.spacing(15.625),
                        },
                        [theme.breakpoints.down('lg')]: {
                          fontSize: theme.spacing(1.25),
                          lineHeight: theme.spacing(1.65),
                          borderRadius: theme.spacing(12.5),
                          padding: theme.spacing(0.875, 1.5),
                          minWidth: theme.spacing(11.75),
                        },
                        minWidth: 'auto',
                        '& .MuiButton-startIcon': {
                          marginLeft: 0,
                          [theme.breakpoints.down('lg')]: {
                            marginRight: theme.spacing(0.5),
                          },
                        },
                        '& .MuiButton-endIcon': {
                          marginRight: 0,
                          [theme.breakpoints.down('lg')]: {
                            marginLeft: theme.spacing(0.5),
                          },
                        },
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      onClick={() =>
                        handleClickDownload &&
                        download?.fileName &&
                        handleClickDownload(download?.fileName, index)
                      }
                      disabled={isButtonLoading(index)}
                      aria-label={DownloadSectionStaticData.downloadBtnAltText}
                      iconSx={{
                        [theme.breakpoints.up('lg')]: {
                          width: 16,
                          height: 16,
                        },
                        [theme.breakpoints.down('lg')]: {
                          width: 12,
                          height: 12,
                        },
                      }}
                    >
                      <Typography
                        sx={{
                          ...theme.newTypography.button.s,
                          [theme.breakpoints.up('lg')]: {
                            height: theme.spacing(2.5),
                            minWidth: theme.spacing(8.625),
                            lineHeight: theme.spacing(2.45),
                          },
                          [theme.breakpoints.down('lg')]: {
                            fontSize: theme.spacing(1.25),
                            lineHeight: theme.spacing(1.65),
                            minWidth: theme.spacing(6.25),
                            height: theme.spacing(1.625),
                          },
                        }}
                      >
                        {isButtonLoading(index)
                          ? DownloadSectionStaticData.downloadingButtonTitle
                          : DownloadSectionStaticData.downloadButtonTitle}
                      </Typography>
                    </OutlinedButton>
                  </Stack>
                ))}
              </Box>
            </Stack>
          </AccordionDetails>
        </Accordion>
      )}
    </Stack>
  );
};
