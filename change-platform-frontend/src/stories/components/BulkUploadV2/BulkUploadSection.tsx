/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

// package
import Dropzone, { ErrorCode, FileError, FileRejection } from 'react-dropzone';

// mui
import {
  Box,
  Grid,
  Stack,
  SxProps,
  Typography,
  useTheme,
  List,
  ListItem,
  ListItemProps,
} from '@mui/material';

// react
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';

// components utils
import { ValidationError } from 'src/stories/components/BulkUpload/utils';

// components
import {
  DropzoneState,
  DropzoneStates,
  UploadConstants,
} from 'src/stories/components/BulkUploadV2';
import { OutlinedButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';

// path
import { PATH_PAGE } from 'src/routes/paths';

// next
import { useRouter } from 'next/navigation';

// static data
import {
  bulkUploadMessage,
  getErrorMessage,
  UploadSectionStaticData,
  manageDataDropzone,
} from 'src/_cmp_static';

// hooks
import useBulkUpload from 'src/hooks/backend/useBulkUploadV2';
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useProjectStakeholders from 'src/hooks/backend/useProjectStakeholders';
import useProjectPlannedCommunications from 'src/hooks/backend/useProjectPlannedCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useAuth from 'src/hooks/useAuth';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

// context
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  resetBulkUploadState,
  setFileData,
  setFileName,
  setFiles,
  setBulkUploadSummary,
  setbulkUploadCommData,
  setbulkUploadStakeholderData,
  setbulkUploadCIData,
  resetBulkUploadData,
  setIsErrorFileDownloaded,
  setShowErrorWarningModal,
  setOnConfirmCallback,
  setHasUploadError,
  setBulkUploadSuccess,
  setBulkUploadOrganizationData,
  setBulkUploadClientConsentData,
  setBulkUploadBPHData,
  setBulkUploadLanguagesData,
  setBulkUploadLocationData,
  setIsErrorFileName,
  setBulkUploadUserInfoData,
  setUploadErrorMsg,
} from 'src/redux/slices/bulkUpload';
import { setIsBulkUploadOpen, setIsBulkUploadOpenProject } from 'src/redux/slices/common';
import { setIsOpenBanner } from 'src/redux/slices/projectNotification';

// csv
import csv from 'csvtojson';
import { blobToString } from 'src/utils/blobToString';
import {
  fileFormatError,
  fileSizeError,
  fileSizeErrorMessage,
  fileUploadError,
  genericErrorMessage,
} from 'src/_cmp_static/_cmp_bulk_upload';

import useAdminBulkUpload from 'src/hooks/backend/useAdminBulkUploadV2';

// enums
import { STATUS } from 'src/layouts/global';
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';
import useProjectChangeImpactSummary from 'src/hooks/backend/useProjectChangeImpactSummary';

interface IListItemProps {
  text: string;
  sxProps?: SxProps;
  listItemProps?: ListItemProps;
  isAdminBulkUpload?: boolean;
}

const InstructionListItem = ({
  text,
  sxProps,
  listItemProps,
  isAdminBulkUpload,
}: IListItemProps) => {
  const theme = useTheme();
  return (
    <ListItem
      sx={{
        display: 'list-item',
        p: 0,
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
        ...sxProps,
      }}
      {...listItemProps}
    >
      {text}
    </ListItem>
  );
};

const ErrorListItem = ({ text, sxProps, listItemProps }: IListItemProps) => {
  const theme = useTheme();
  return (
    <ListItem
      sx={{
        display: 'list-item',
        p: 0,
        fontWeight: 400,
        color: theme.newPalette.alert[100],
        ...theme.newTypography.label.regular.s,
        ...sxProps,
      }}
      {...listItemProps}
    >
      {text}
    </ListItem>
  );
};

export interface IBulkUploadSection {
  state?: DropzoneStates;
  file?: File[];
  loading: boolean;
  readAndValidate: (
    csvFile: File,
    handleIsUpload: Dispatch<SetStateAction<boolean>>,
    handleValidationError: Dispatch<SetStateAction<ValidationError[] | null>>,
    validationError: Array<ValidationError | []>
  ) => Promise<
    | {
        validationError: ([] | ValidationError)[];
        jsonArray: any[];
      }
    | undefined
  >;
  uploadCallback: (data: any[]) => void;
  bulkUploadTopic?: string;
  bulkUploadSx?: SxProps;
  setUploadOverride?: (boolean) => void;
  projectId?: string;
  downloadClicked?: boolean;
  isAccordionExpanded?: boolean;
  setIsAccordionExpanded?: Dispatch<SetStateAction<boolean>>; // ✅ Correct type
  topicName?: string;
}

export const BulkUploadSection = ({
  state: initialState,
  loading,
  bulkUploadTopic,
  bulkUploadSx,
  projectId,
  downloadClicked,
  setIsAccordionExpanded,
  topicName,
}: IBulkUploadSection) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const router = useRouter();
  const {
    files,
    fileName,
    errorPostBulkUpload,
    isErrorFileDownloaded,
    isErrorFileName,
    uploadErrorMsg,
  } = useSelector((state: TRootState) => state.bulkUpload);
  const { isAdminBulkUpload } = useSelector((state: TRootState) => state.common);

  const { bulkUploadSummary, hasUploadError, hasSuccessBulkUpload } = useSelector(
    (state: TRootState) => state.bulkUpload
  );

  const { clientInfo } = useAuth();

  const [isUpload, setIsUpload] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<ValidationError[] | null>(null);
  const [dropError, setDropError] = useState<FileError[] | null>(null);
  const [errNo, setErrNo] = useState<number>(0);

  const [jsonData, setJsonData] = useState<any[]>([]);
  const [isUploadLoading, setIsUploadLoading] = useState(false);

  const [errorFileName, setErrorFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<any>('');
  const [fileProcessingDetailUId, setFileProcessingDetailUId] = useState<string | null>(null);
  const [dropzoneState, setDropzoneState] = useState<DropzoneStates>(
    initialState ?? DropzoneStates.DEFAULT
  );
  const [ciStatusLoading, setCiStatusLoading] = useState<boolean>(false);
  const [sgStatusLoading, setSgStatusLoading] = useState<boolean>(false);
  const [commStatusLoading, setCommStatusLoading] = useState<boolean>(false);

  const [isDragFocused, setIsDragFocused] = useState(false);
  const [isDisable, setIsDisable] = useState(false);
  const [bulkUploadError, setBulkUploadError] = useState<string[] | string>();
  const [dataProcessingError, setDataProcessingError] = useState<boolean>(false);
  const [fileUploadLoading, setFileUploadLoading] = useState<boolean>(false);
  const [seeResults, setSeeResults] = useState<boolean>(false);

  const {
    selectedProgram,
    selectedProject,
    selectedTopic,
    selectedAdminTemplate,
    updateBulkUploadProcessStarted,
  } = useBulkUploadModal();

  const {
    uploadToStorageAccountAdmin,
    adminProgress,
    adminDuration,
    bulkUploadUserInfo,
    bulkUploadClientConsent,
    bulkUploadLanguage,
    bulkUploadLocations,
    bulkUploadOrganization,
    bulkUploadBusinessHierarchy,
    downloadFile,
    fileUploadAPI,
    adminFileStatus,
    updateFileStatusAdmin,
  } = useAdminBulkUpload(selectedAdminTemplate);

  const {
    uploadToStorageAccount,
    progress,
    duration,
    communicationbulkUploadFileProcessing,
    bulkUploadCommunicationV2,
    bulkUploadFileProcessing,
    fileStatus,
    communicationFileStatus,
    downloadCommunicationErrorFile,
    downloadErrorFile,
    handleExcelDownload,
    stakeholderFileStatus,
    bulkUploadStakeholderV2,
    stakeholderbulkUploadFileProcessing,
    downloadStakeholderErrorFile,
    updateFileStatus,
    previousUploadList,
    ciDataValidation,
  } = useBulkUpload(selectedProgram, selectedProject, selectedTopic);

  const { mutateProjectNotification } = useProjectNotification();
  const { mutateProgramsProjects } = useProgramsProjects();
  const { projectNotification } = useProjectNotification();

  const markSeenFileStatus = (result, topic) => {
    if (result?.data?.status === 'Completed' || result?.data?.status === 'Failed') {
      if (
        topic === TopicsEnum.CHANGEIMPACT ||
        topic === TopicsEnum.COMMUNICATION ||
        topic === TopicsEnum.STAKEHOLDER
      ) {
        updateFileStatus({
          fileStatus: 'Seen',
          fileProcessingDetailId: result?.data?.fileProcessingDetailId,
          selectedTopic: topic,
        });
      } else {
        updateFileStatusAdmin({
          fileStatus: 'Seen',
          fileProcessingDetailId:
            result?.data?.adminFileProcessingDetailId || result?.data?.fileProcessingDetailId,
          selectedTopic: topic,
        });
      }
    }
  };

  const handleCloseModal = () => {
    dispatch(setBulkUploadSuccess(false));
    // Closing the modal if it's accessed through Main Navbar
    dispatch(setIsBulkUploadOpen(false));
    // Closing the modal if it's accessed through a project's no data state (Stakeholder, CI, or Comms)
    dispatch(setIsBulkUploadOpenProject(false));
  };

  const getLatestProgramProject = async () => {
    await mutateProgramsProjects();
  };

  const fetchData = useCallback(async () => {
    await mutateProjectNotification();
    if (selectedTopic === TopicsEnum.CHANGEIMPACT && dropzoneState !== DropzoneStates.ACCEPTED) {
      try {
        const result = (await fileStatus()) ?? errorPostBulkUpload;
        markSeenFileStatus(result, TopicsEnum.CHANGEIMPACT);
        if (result) {
          dispatch(setIsOpenBanner(true));
        }
        switch (result?.data?.status) {
          case 'InProgress':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (result?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (dropzoneState === DropzoneStates.PROCESSING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              if (dropzoneState === 'uploading') {
                setDropzoneState(DropzoneStates.VALIDATING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.PROCESSING);
                }, 1500);
                break;
              }
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            } else {
              break;
            }
          case 'Processing':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (result?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (dropzoneState === DropzoneStates.PROCESSING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              if (dropzoneState === 'uploading') {
                setDropzoneState(DropzoneStates.VALIDATING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.PROCESSING);
                }, 1500);
                break;
              }
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            } else {
              break;
            }
          case 'Draft':
            if (
              result?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            if (dropzoneState === DropzoneStates.UPLOADING) {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.PROCESSING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.SUCCESSFUL);
                }, 1000);
              }, 1000);
            } else if (dropzoneState === DropzoneStates.VALIDATING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.SUCCESSFUL);
                previousUploadList({
                  type: selectedTopic,
                  projectId: selectedProject,
                });
              }, 1000);
            } else {
              setDropzoneState(DropzoneStates.SUCCESSFUL);
              previousUploadList({
                type: selectedTopic,
                projectId: selectedProject,
              });
            }
            getLatestProgramProject();
            break;
          case 'Failed':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(result?.data.errorFilename);
                setErrorMessage(getErrorMessage(result?.data));
              }, 2000);

              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              setDataProcessingError(true);
            }
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(result?.data.errorFilename);
            setErrorMessage(getErrorMessage(result?.data));

            break;
          case 'Seen':
            break;
        }
      } catch (error) {
        markSeenFileStatus(error, TopicsEnum.CHANGEIMPACT);
        if (error) {
          dispatch(setIsOpenBanner(true));
        }
        switch (error?.data?.status) {
          case 'InProgress':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (error?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            setDataProcessingError(true);
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Processing':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (error?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            setDataProcessingError(true);
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            if (
              error?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);

            break;
          case 'Failed':
            if (
              error?.data?.progressIndicator === 'Validating' &&
              error?.data?.fileProcessingDetailId
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              await ciDataValidation({ fileProcessingUID: error?.data?.fileProcessingDetailId })
                .then((res) => {
                  if (res?.success) {
                    setBulkUploadError(res?.data?.error);
                    setErrorFileName(res?.data?.errorFileName);
                    setErrorMessage(getErrorMessage(res?.data));
                  }
                })
                .catch((err) => {
                  setBulkUploadError(err?.error);
                  setErrorMessage(getErrorMessage(err));
                })
                .finally(() => {
                  setDropzoneState(DropzoneStates.FAILED);
                  setFileProcessingDetailUId(error?.data.fileProcessingDetailId);
                });
              break;
            }
            if (error?.data?.progressIndicator === 'Processing') {
              setDataProcessingError(true);
            }
            setDropzoneState(DropzoneStates.FAILED);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            break;
          default:
            break;
        }
      }
      setCiStatusLoading(true);
    }
    if (selectedTopic === TopicsEnum.STAKEHOLDER && dropzoneState !== DropzoneStates.ACCEPTED) {
      try {
        const result = (await stakeholderFileStatus()) ?? errorPostBulkUpload;
        markSeenFileStatus(result, TopicsEnum.STAKEHOLDER);
        if (result) {
          dispatch(setIsOpenBanner(true));
        }
        switch (result?.data?.status) {
          case 'InProgress':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (result?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (dropzoneState === DropzoneStates.PROCESSING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              if (dropzoneState === 'uploading') {
                setDropzoneState(DropzoneStates.VALIDATING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.PROCESSING);
                }, 1500);
                break;
              }
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            } else {
              break;
            }
          case 'Draft':
            if (
              result?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            if (dropzoneState === DropzoneStates.UPLOADING) {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.PROCESSING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.SUCCESSFUL);
                }, 1000);
              }, 1000);
            } else if (dropzoneState === DropzoneStates.VALIDATING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.SUCCESSFUL);
              }, 1000);
            } else {
              setDropzoneState(DropzoneStates.SUCCESSFUL);
            }
            break;
          case 'Failed':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(result?.data.errorFilename);
                setErrorMessage(getErrorMessage(result?.data));
              }, 2000);

              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              setDataProcessingError(true);
            }
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(result?.data.errorFilename);
            setErrorMessage(getErrorMessage(result?.data));

            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      } catch (error) {
        markSeenFileStatus(error, TopicsEnum.STAKEHOLDER);
        if (error) {
          dispatch(setIsOpenBanner(true));
        }
        switch (error?.data?.status) {
          case 'InProgress':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (error?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            setDataProcessingError(true);
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            if (
              error?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(error?.data.errorFileName);
                setErrorMessage(getErrorMessage(error?.data));
              }, 2000);
              break;
            }
            await setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.errorFileName);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          default:
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      }
      setSgStatusLoading(true);
    }

    if (selectedTopic === TopicsEnum.COMMUNICATION && dropzoneState !== DropzoneStates.ACCEPTED) {
      try {
        const result = (await communicationFileStatus()) ?? errorPostBulkUpload;
        markSeenFileStatus(result, TopicsEnum.COMMUNICATION);
        if (result) {
          dispatch(setIsOpenBanner(true));
        }
        switch (result?.data?.status) {
          case 'InProgress':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (result?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (dropzoneState === DropzoneStates.PROCESSING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              if (dropzoneState === 'uploading') {
                setDropzoneState(DropzoneStates.VALIDATING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.PROCESSING);
                }, 1500);
                break;
              }
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            } else {
              break;
            }
          case 'Draft':
            if (
              result?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            if (dropzoneState === DropzoneStates.UPLOADING) {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.PROCESSING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.SUCCESSFUL);
                }, 1000);
              }, 1000);
            } else if (dropzoneState === DropzoneStates.VALIDATING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.SUCCESSFUL);
              }, 1000);
            } else {
              setDropzoneState(DropzoneStates.SUCCESSFUL);
            }
            break;
          case 'Failed':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(result?.data.errorFilename);
                setErrorMessage(getErrorMessage(result?.data));
              }, 2000);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              setDataProcessingError(true);
            }
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(result?.data.errorFilename);
            setErrorMessage(getErrorMessage(result?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      } catch (error) {
        markSeenFileStatus(error, TopicsEnum.COMMUNICATION);
        if (error) {
          dispatch(setIsOpenBanner(true));
        }
        switch (error?.data?.status) {
          case 'InProgress':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (error?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            setDataProcessingError(true);
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            if (
              error?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(error?.data.errorFileName);
                setErrorMessage(getErrorMessage(error?.data));
              }, 2000);
              break;
            }
            await setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.errorFileName);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          default:
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      }
      setCommStatusLoading(true);
    }

    if (
      (selectedAdminTemplate === 'CLIENTCONSENT' ||
        selectedAdminTemplate === 'ORGANIZATION' ||
        selectedAdminTemplate === 'BUSINESSPROCESSHIERARCHY' ||
        selectedAdminTemplate === 'LANGUAGE' ||
        selectedAdminTemplate === 'LOCATION' ||
        selectedAdminTemplate === 'USER') &&
      dropzoneState !== DropzoneStates.ACCEPTED
    ) {
      try {
        const result = (await adminFileStatus()) ?? errorPostBulkUpload;
        markSeenFileStatus(result, selectedAdminTemplate);
        if (result) {
          dispatch(setIsOpenBanner(true));
        }
        switch (result?.data?.status) {
          case 'InProgress':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (result?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (dropzoneState === DropzoneStates.PROCESSING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              if (dropzoneState === 'uploading') {
                setDropzoneState(DropzoneStates.VALIDATING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.PROCESSING);
                }, 1500);
                break;
              }
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            } else {
              break;
            }
          case 'Draft':
            if (
              result?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              result?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            if (dropzoneState === DropzoneStates.UPLOADING) {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.PROCESSING);
                setTimeout(() => {
                  setDropzoneState(DropzoneStates.SUCCESSFUL);
                }, 1000);
              }, 1000);
            } else if (dropzoneState === DropzoneStates.VALIDATING) {
              setDropzoneState(DropzoneStates.PROCESSING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.SUCCESSFUL);
              }, 1000);
            } else {
              setDropzoneState(DropzoneStates.SUCCESSFUL);
            }
            break;
          case 'Failed':
            if (result?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(result?.data.errorFilename);
                setErrorMessage(getErrorMessage(result?.data));
              }, 2000);
              break;
            }
            if (result?.data?.progressIndicator === 'Processing') {
              setDataProcessingError(true);
            }
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(result?.data.errorFilename);
            setErrorMessage(getErrorMessage(result?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      } catch (error) {
        markSeenFileStatus(error, selectedAdminTemplate);
        if (error) {
          dispatch(setIsOpenBanner(true));
        }
        switch (error?.data?.status) {
          case 'InProgress':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (error?.data?.progressIndicator === 'Uploading') {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            setDataProcessingError(true);
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            if (
              error?.data?.progressIndicator === 'Validating' &&
              dropzoneState !== DropzoneStates.VALIDATING
            ) {
              setDropzoneState(DropzoneStates.VALIDATING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Uploading' &&
              dropzoneState !== DropzoneStates.UPLOADING
            ) {
              setDropzoneState(DropzoneStates.UPLOADING);
              break;
            }
            if (
              error?.data?.progressIndicator === 'Processing' &&
              dropzoneState !== DropzoneStates.PROCESSING
            ) {
              setDropzoneState(DropzoneStates.PROCESSING);
              break;
            }
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            if (error?.data?.progressIndicator === 'Validating') {
              setDropzoneState(DropzoneStates.VALIDATING);
              setFileProcessingDetailUId(error?.data?.fileProcessingDetailId);
              setTimeout(() => {
                setDropzoneState(DropzoneStates.FAILED);
                setErrorFileName(error?.data.errorFileName);
                setErrorMessage(getErrorMessage(error?.data));
              }, 2000);
              break;
            }
            await setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.errorFileName);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          default:
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
        }
      }
    }
  }, [
    setDropzoneState,
    selectedTopic,
    selectedAdminTemplate,
    fileStatus,
    stakeholderFileStatus,
    communicationFileStatus,
    errorPostBulkUpload,
    dropzoneState,
  ]);

  const setInitialDropzoneState = () => {
    dispatch(setHasUploadError(false));
    dispatch(setIsErrorFileDownloaded(false));
    dispatch(setIsErrorFileName(null));
    setIsUpload(false);
    setValidationError(null);
    setDropzoneState(DropzoneStates.DEFAULT);
    setIsDragFocused(false);
    setBulkUploadError([]);
    setDropError([]);
    dispatch(
      setBulkUploadSummary({
        totalRecords: 0,
        totalRecordToBeInserted: 0,
        totalRecordInserted: 0,
        totalFailedInserted: 0,
        totalRecordToBeDeactivated: 0,
        totalRecordDeactivated: 0,
        totalRecordFailedToDeactivate: 0,
        errorFileName: null,
        error: [],
      })
    );
  };

  const handleRemoveFile = () => {
    dispatch(setFiles([]));
    dispatch(setFileName(''));
    dispatch(setFileData([]));
    setInitialDropzoneState();
    dispatch(resetBulkUploadState());
  };

  useEffect(() => {
    if (
      selectedTopic !== TopicsEnum.CHANGEIMPACT &&
      selectedTopic !== TopicsEnum.STAKEHOLDER &&
      selectedTopic !== TopicsEnum.COMMUNICATION
    ) {
      setDropzoneState(DropzoneStates.DEFAULT);
      setSgStatusLoading(false);
      setCiStatusLoading(false);
      setCommStatusLoading(false);
      setBulkUploadError([]);
      setDropError([]);
      dispatch(setHasUploadError(false));
      dispatch(setIsErrorFileDownloaded(false));
      dispatch(setIsErrorFileName(null));
    } else {
      dispatch(setIsErrorFileDownloaded(false));
      dispatch(setIsErrorFileName(null));
      dispatch(setHasUploadError(false));
      setDropzoneState(DropzoneStates.DEFAULT);
      setSgStatusLoading(false);
      setCiStatusLoading(false);
      setCommStatusLoading(false);
      setBulkUploadError([]);
      setDropError([]);
      handleRemoveFile();
      setErrorFileName(null);
    }
    dispatch(setBulkUploadSuccess(false));
    dispatch(resetBulkUploadData());
  }, [selectedTopic, selectedAdminTemplate]);

  useEffect(() => {
    if (dropzoneState !== DropzoneStates.ACCEPTED && !fileUploadLoading) {
      const interval = setInterval(fetchData, 2000);
      return () => clearInterval(interval);
    }
    return () => {};
  }, [selectedTopic, errorPostBulkUpload, dropzoneState, fileUploadLoading, selectedAdminTemplate]);

  useEffect(() => {
    if (
      dropzoneState === DropzoneStates.UPLOADING ||
      dropzoneState === DropzoneStates.PROCESSING ||
      dropzoneState === DropzoneStates.VALIDATING
    ) {
      updateBulkUploadProcessStarted(true);
    } else {
      updateBulkUploadProcessStarted(false);
    }
  }, [selectedTopic, dropzoneState, selectedAdminTemplate]);

  const { mutateProjectCITable, mutateProjectCIStakeholderPerc, mutateProjectCIInsights } =
    useProjectChangeImpacts(
      hasSuccessBulkUpload && selectedTopic === TopicsEnum.CHANGEIMPACT && projectId
        ? projectId
        : ''
    );
  const { mutateProjectCISummary } = useProjectChangeImpactSummary(
    hasSuccessBulkUpload && selectedTopic === TopicsEnum.CHANGEIMPACT && projectId ? projectId : ''
  );

  const {
    mutateProjectStakeholderTable,
    mutateProjectStakeholderInsights,
    mutateProjectStakeholderPrioritization,
  } = useProjectStakeholders(
    hasSuccessBulkUpload && selectedTopic === TopicsEnum.STAKEHOLDER && projectId ? projectId : ''
  );

  const { mutateCommunicationsTable } = useProjectCommunications(
    hasSuccessBulkUpload && selectedTopic === TopicsEnum.COMMUNICATION && projectId ? projectId : ''
  );

  const { mutateCEPlannedComms } = useProjectPlannedCommunications(
    hasSuccessBulkUpload && selectedTopic === TopicsEnum.COMMUNICATION && projectId ? projectId : ''
  );

  const { mutateReferenceData } = useReferenceData({
    projectId: hasSuccessBulkUpload && projectId ? projectId : '',
  });

  const refetchData = async () => {
    await mutateReferenceData();

    if (selectedTopic === TopicsEnum.CHANGEIMPACT) {
      if (seeResults) {
        router.push(
          `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.changeImpactsAnalysis}`
        );
      }
      try {
        await Promise.all([
          mutateProjectCIStakeholderPerc(),
          mutateProjectCISummary(),
          mutateProjectCIInsights(),
          mutateProjectCITable(),
        ]);
      } catch (error) {
        console.error(error);
      }
    } else if (selectedTopic === TopicsEnum.STAKEHOLDER) {
      if (seeResults) {
        router.push(
          `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.cmpStakeholderAnalysis}`
        );
      }
      try {
        await Promise.all([
          mutateProjectStakeholderInsights(),
          mutateProjectStakeholderPrioritization(),
          mutateProjectStakeholderTable(),
        ]);
      } catch (error) {
        console.error(error);
      }
    } else if (selectedTopic === TopicsEnum.COMMUNICATION) {
      if (seeResults) {
        router.push(
          `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.cmpCommunications}`
        );
      }
      try {
        await Promise.all([mutateCEPlannedComms(), mutateCommunicationsTable()]);
      } catch (error) {
        console.error(error);
      }
    }
    setSeeResults(false);
  };

  const style = useMemo(
    () => ({
      border: 'none',
      borderRadius: '6px',
      height: 'auto',
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      alignContent: 'center',
      fontFamily: theme.typography.fontFamily,

      ...(isDragFocused
        ? {
            borderColor: 'none',
          }
        : {}),
    }),
    [isDragFocused, dropzoneState]
  );

  const handleDropRejection = (fileRejections: FileRejection[]) => {
    const errors: FileError[] = [];

    fileRejections.forEach((rejection) => {
      rejection.errors.forEach((error) => {
        errors.push(error);
      });
    });

    const sizeExceeded = errors.some((error) => error.code === 'file-too-large');
    const invalidFileType = errors.some((error) => error.code === 'file-invalid-type');

    if (sizeExceeded) {
      setDropzoneState(DropzoneStates.FAILED_SIZE);
      setDropError([
        {
          message: UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG,
          code: ErrorCode.FileTooLarge,
        },
      ]);
      setErrorMessage(UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG);
    } else if (invalidFileType) {
      setDropzoneState(DropzoneStates.FAILED);
      setDropError([
        {
          message: UploadConstants.ADMIN_UPLOAD_INVALID_FILE_ERROR_MSG,
          code: ErrorCode.FileInvalidType,
        },
      ]);
    } else {
      setDropzoneState(DropzoneStates.FAILED);
      const rejectedFiles = fileRejections.map((rejection: FileRejection) => rejection.file);
      dispatch(setFiles(rejectedFiles));
      dispatch(setFileName(''));
      dispatch(setFileData([]));
      setDropError(fileRejections[0].errors);
    }
  };

  const handleBulkUpload = async (droppedFile: string) => {
    try {
      setErrorFileName(null);
      let result;
      setIsDisable(true);

      if (isAdminBulkUpload) {
        // Switch case for admin bulk upload
        switch (selectedAdminTemplate) {
          case 'USER':
            // eslint-disable-next-line no-case-declarations
            const userInfoResults = await fileUploadAPI({
              topic: 'USER',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadUserInfoData({
                clientId: clientInfo?.clientId,
                adminFileProcessingDetailId: userInfoResults?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadUserInfo({
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
              fileProcessingDetailId: userInfoResults?.data?.adminFileProcessingDetailId,
            });
            break;
          case 'LANGUAGE':
            // eslint-disable-next-line no-case-declarations
            const languageResults = await fileUploadAPI({
              topic: 'LANGUAGE',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadLanguagesData({
                clientId: clientInfo?.clientId,
                adminFileProcessingDetailId: languageResults?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadLanguage({
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
              fileProcessingDetailId: languageResults?.data?.adminFileProcessingDetailId,
            });
            break;
          case 'LOCATION':
            // eslint-disable-next-line no-case-declarations
            const locResults = await fileUploadAPI({
              topic: 'LOCATION',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadLocationData({
                clientId: clientInfo?.clientId,
                adminFileProcessingDetailId: locResults?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadLocations({
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
              fileProcessingDetailId: locResults?.data?.adminFileProcessingDetailId,
            });
            break;
          case 'ORGANIZATION':
            // eslint-disable-next-line no-case-declarations
            const results = await fileUploadAPI({
              topic: 'ORGANIZATION',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadOrganizationData({
                clientId: clientInfo?.clientId,
                adminFileProcessingDetailId: results?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadOrganization({
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
              fileProcessingDetailId: results?.data?.adminFileProcessingDetailId,
            });
            break;
          case 'BUSINESSPROCESSHIERARCHY':
            // eslint-disable-next-line no-case-declarations
            const bphResults = await fileUploadAPI({
              topic: 'BUSINESSPROCESSHIERARCHY',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadBPHData({
                clientId: clientInfo?.clientId,
                adminFileProcessingDetailId: bphResults?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadBusinessHierarchy({
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
              fileProcessingDetailId: bphResults?.data?.adminFileProcessingDetailId,
            });
            break;
          case 'CLIENTCONSENT':
            // eslint-disable-next-line no-case-declarations
            const clientConsentResults = await fileUploadAPI({
              topic: 'CLIENTCONSENT',
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setBulkUploadClientConsentData({
                adminFileProcessingDetailId:
                  clientConsentResults?.data?.adminFileProcessingDetailId,
                fileName: droppedFile,
                clientId: clientInfo?.clientId,
              })
            );
            result = await bulkUploadClientConsent({
              fileName: droppedFile,
              fileProcessingDetailId: clientConsentResults?.data?.adminFileProcessingDetailId,
            });
            break;
          default:
            break;
        }
      } else {
        // Switch case for regular bulk upload
        switch (selectedTopic) {
          case TopicsEnum.STAKEHOLDER:
            // eslint-disable-next-line no-case-declarations
            const results = await stakeholderbulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setbulkUploadStakeholderData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: results?.data?.fileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadStakeholderV2({
              clientId: clientInfo?.clientId,
              projectId: selectedProject,
              fileProcessingDetailId: results?.data?.fileProcessingDetailId,
              fileName: droppedFile,
            });

            // Check if result is successful before calling the function
            if (result?.success || result?.success === 'true') {
              previousUploadList({ type: selectedTopic, projectId: selectedProject });
            }

            break;
          case TopicsEnum.COMMUNICATION:
            // eslint-disable-next-line no-case-declarations
            const resultComms = await communicationbulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName: droppedFile,
            }).finally(() => {
              setFileUploadLoading(false);
              fetchData();
            });
            await dispatch(
              setbulkUploadCommData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: resultComms?.data?.fileProcessingDetailId,
                fileName: droppedFile,
              })
            );
            result = await bulkUploadCommunicationV2({
              clientId: clientInfo?.clientId,
              projectId: selectedProject,
              fileProcessingDetailId: resultComms?.data?.fileProcessingDetailId,
              fileName: droppedFile,
            });

            // Check if result is successful before calling the function
            if (result?.success || result?.success === 'true') {
              previousUploadList({ type: selectedTopic, projectId: selectedProject });
            }
            break;
          case TopicsEnum.CHANGEIMPACT:
          default:
            await dispatch(
              setbulkUploadCIData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: '',
                fileName: droppedFile,
              })
            );
            await bulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              fileName: droppedFile,
            })
              .catch((err) => {
                setDropzoneState(DropzoneStates.FAILED);
                setBulkUploadError(err?.error || err?.data?.error);
              })
              .finally(() => {
                setFileUploadLoading(false);
                fetchData();
              });
            break;
        }
      }
    } catch (error) {
      if (error?.error?.includes('CSV') || error?.error === fileSizeError) {
        await setDropzoneState(DropzoneStates.FAILED);
        const fileMessage = error?.error === fileSizeError ? fileSizeErrorMessage : fileFormatError;
        setBulkUploadError([`${fileMessage}`]);
        setIsDisable(false);
      } else {
        setIsDisable(false);
        setBulkUploadError(error?.error || error?.data?.error);
      }
    }
  };

  const handleDrop = async (droppedFiles: File[]) => {
    if (setIsAccordionExpanded) {
      setIsAccordionExpanded(false); //  Toggle accordion state
    }
    dispatch(setHasUploadError(false));
    dispatch(setIsErrorFileDownloaded(false));
    dispatch(setIsErrorFileName(null));
    if (droppedFiles.length === 0) {
      setDropzoneState(DropzoneStates.FAILED);
      setErrorMessage(fileFormatError);
      return;
    }
    const maxFileSize = UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE;

    // Ensure ADMIN_UPLOAD_MAX_FILE_SIZE is defined in bytes
    if (!maxFileSize) {
      // eslint-disable-next-line no-console
      console.error('ADMIN_UPLOAD_MAX_FILE_SIZE is not defined');
      return;
    }

    // Check individual file sizes
    const invalidFile = droppedFiles.find((file) => file.size > maxFileSize);

    if (invalidFile) {
      setDropzoneState(DropzoneStates.FAILED_SIZE);
      setDropError([
        {
          message: UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG,
          code: ErrorCode.FileTooLarge,
        },
      ]);
      setErrorMessage(UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG);
      return;
    }

    // Rest of the logic for processing valid files
    const csvString = await blobToString(droppedFiles[0]);
    const jsonArray = (await csv().fromString(csvString as string)) ?? [];

    await dispatch(setFiles(droppedFiles));
    await dispatch(setFileName(droppedFiles[0]?.name));
    await dispatch(setFileData(jsonArray));
    await setDropzoneState(DropzoneStates.UPLOADING);
    updateBulkUploadProcessStarted(true);
    setIsDisable(false);
    try {
      let result;
      setFileUploadLoading(true);
      if (isAdminBulkUpload) {
        result = await uploadToStorageAccountAdmin();
      } else {
        result = await uploadToStorageAccount();
      }
      if (result?.status === 200 && !isUploadLoading) {
        handleBulkUpload(droppedFiles[0]?.name ?? fileName);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      await setDropzoneState(DropzoneStates.FAILED);
      setErrorMessage(fileUploadError);
      setFileUploadLoading(false);
    }
  };

  useEffect(() => {
    setIsUploadLoading(loading);
  }, [loading]);

  useEffect(() => {
    if (hasSuccessBulkUpload && seeResults) {
      refetchData();
    }
  }, [hasSuccessBulkUpload, seeResults]);

  useEffect(() => {
    handleRemoveFile();
    dispatch(setBulkUploadSuccess(false));
  }, [downloadClicked]);

  useEffect(() => {
    let errors = 0;
    if (isUpload && validationError) {
      const uniqueRows = [...new Set(validationError.map((v) => v.row))];
      errors = (uniqueRows?.length, jsonData.length); // Note: This line seems to have an issue. See below.
    } else if (dropError) {
      errors = dropError.length;
    }

    setErrNo(errors);
  }, [isUpload, validationError, dropError, jsonData.length]);

  const handleClickErroFile = async () => {
    if (selectedTopic === TopicsEnum.CHANGEIMPACT) {
      downloadErrorFile(fileProcessingDetailUId).then((data) => {
        handleExcelDownload(data, true);
      });
    } else if (selectedTopic === TopicsEnum.STAKEHOLDER) {
      downloadStakeholderErrorFile(errorFileName).then((data) => {
        handleExcelDownload(data, true);
      });
    } else if (selectedTopic === TopicsEnum.COMMUNICATION) {
      downloadCommunicationErrorFile(errorFileName).then((data) => {
        handleExcelDownload(data, true);
      });
    } else if (bulkUploadSummary?.errorFileName) {
      await downloadFile(bulkUploadSummary?.errorFileName);
    }

    // This will tell the system that the error file has been downloaded
    dispatch(setIsErrorFileDownloaded(true));
  };

  const handleClickRetry = () => {
    //  Display warning modal if an  upload error occurs and the error file hasn't been downloaded
    if (hasUploadError && errorFileName != null && !isErrorFileDownloaded) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(
        setOnConfirmCallback(() => {
          dispatch(setFiles([]));
          dispatch(setFileName(''));
          dispatch(setFileData([]));
          setInitialDropzoneState();
          dispatch(resetBulkUploadState());
          dispatch(setHasUploadError(false));
          dispatch(setUploadErrorMsg([]));
          setBulkUploadError([]);
          setDropError([]);
          setErrorFileName(null);
        })
      );
    } else {
      dispatch(setFiles([]));
      dispatch(setFileName(''));
      dispatch(setFileData([]));
      setInitialDropzoneState();
      dispatch(resetBulkUploadState());
      dispatch(setHasUploadError(false));
      dispatch(setUploadErrorMsg([]));
      setBulkUploadError([]);
      setDropError([]);
      setErrorFileName(null);
    }
  };

  useEffect(() => {
    if (errorFileName !== isErrorFileName) {
      dispatch(setIsErrorFileName(errorFileName));
    }
  }, [errorFileName]);

  useEffect(() => {
    if (bulkUploadSummary?.errorFileName) {
      setErrorFileName(bulkUploadSummary.errorFileName);
    }
  }, [bulkUploadSummary]);

  useEffect(() => {
    const hasError =
      (dropzoneState === DropzoneStates.FAILED ||
        dropzoneState === DropzoneStates.FAILED_SIZE ||
        bulkUploadSummary?.errorFileName !== null ||
        (!isAdminBulkUpload && projectNotification?.status === STATUS.FAILED)) &&
      dropzoneState !== DropzoneStates.DEFAULT &&
      (errorMessage?.length > 0 || isAdminBulkUpload);
    if (hasError !== hasUploadError) {
      dispatch(setHasUploadError(hasError));
    }
  }, [dropzoneState, errorMessage, bulkUploadSummary?.errorFileName, isAdminBulkUpload]);

  const handleDragEnter = (event) => {
    event.preventDefault();
    setDropzoneState(DropzoneStates.DRAG_ENTER);
    setIsDragFocused(true);
  };

  return (
    <Box sx={{ flexGrow: 2 }}>
      <Stack
        rowGap={theme.spacing(0.5)}
        sx={{
          marginBottom: theme.spacing(3),
          pb: theme.spacing(3),
          rowGap: theme.spacing(0.5),
          ...(isAdminBulkUpload
            ? {
                [theme.breakpoints.down('xl')]: {
                  marginBottom: theme.spacing(2.25),
                  pb: theme.spacing(2.25),
                  rowGap: theme.spacing(0.375),
                },
              }
            : {
                [theme.breakpoints.down('lg')]: {
                  marginBottom: theme.spacing(2.25),
                  pb: theme.spacing(2.25),
                  rowGap: theme.spacing(0.375),
                },
              }),
        }}
      >
        {/* Title section */}
        <Box>
          <Typography
            sx={{
              ...theme.newTypography.title.h2,
              fontWeight: 400,
              flexGrow: 1,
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
            {UploadSectionStaticData.title}
          </Typography>
        </Box>

        <Stack
          // rowGap={theme.spacing(1)}
          // pt={theme.spacing(1)}
          // pr={theme.spacing(3)}
          // sx={{ paddingTop: theme.spacing(2) }}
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
              flexGrow: 1,
              minHeight: theme.spacing(5),
              ...(isAdminBulkUpload
                ? {
                    [theme.breakpoints.down('xl')]: {
                      minHeight: theme.spacing(3.75),
                      fontSize: theme.spacing(1.5),
                    },
                  }
                : {
                    [theme.breakpoints.down('lg')]: {
                      minHeight: theme.spacing(3.75),
                      fontSize: theme.spacing(1.5),
                    },
                  }),
            }}
          >
            <Typography
              sx={{
                ...theme.newTypography.title.h5,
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
              {UploadSectionStaticData.instructionsTitle}
            </Typography>
          </Box>

          {topicName === 'USER' ? (
            <List
              sx={{
                listStyleType: 'disc',
                p: 0,
                pl: { xl: 3, lg: isAdminBulkUpload ? 2.25 : 3, md: 2.25, xs: 2.25 },
                minHeight: {
                  xl: isAdminBulkUpload ? theme.spacing(12.5) : theme.spacing(10),
                  lg: isAdminBulkUpload ? theme.spacing(9.375) : theme.spacing(10),
                  md: theme.spacing(11.25),
                },
              }}
            >
              {UploadSectionStaticData.instructionsForUserInfo.map((instruction) => (
                <InstructionListItem
                  key={`instruction-${crypto.randomUUID()}`}
                  text={instruction}
                  isAdminBulkUpload={isAdminBulkUpload}
                />
              ))}
            </List>
          ) : topicName === 'LANGUAGE' ||
            topicName === 'ORGANIZATION' ||
            topicName === 'LOCATION' ||
            topicName === 'BUSINESSPROCESSHIERARCHY' ? (
            <List
              sx={{
                listStyleType: 'disc',
                p: 0,
                pl: { xl: 3, lg: isAdminBulkUpload ? 2.25 : 3, md: 2.25, xs: 2.25 },
                minHeight: {
                  xl: isAdminBulkUpload ? theme.spacing(12.5) : theme.spacing(10),
                  lg: isAdminBulkUpload ? theme.spacing(9.375) : theme.spacing(10),
                  md: theme.spacing(11.25),
                  xs: theme.spacing(11.25),
                },
              }}
            >
              {UploadSectionStaticData.instructionsForAdminUserInfo.map((instruction) => (
                <InstructionListItem
                  key={`instruction-${crypto.randomUUID()}`}
                  text={instruction}
                  isAdminBulkUpload={isAdminBulkUpload}
                />
              ))}
            </List>
          ) : (
            <List
              sx={{
                listStyleType: 'disc',
                p: 0,
                pl: { xl: 3, lg: isAdminBulkUpload ? 2.25 : 3, md: 2.25, xs: 2.25 },
                minHeight: {
                  xl: isAdminBulkUpload ? theme.spacing(12.5) : theme.spacing(10),
                  lg: isAdminBulkUpload ? theme.spacing(9.375) : theme.spacing(10),
                  md: theme.spacing(7.5),
                  xs: theme.spacing(7.5),
                },
              }}
            >
              {UploadSectionStaticData.instructions.map((instruction) => (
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

      <Grid container>
        <Grid item xs={12} sx={{ gridAutoRows: '1fr' }}>
          {(selectedTopic === TopicsEnum.CHANGEIMPACT && !ciStatusLoading) ||
          (selectedTopic === TopicsEnum.STAKEHOLDER && !sgStatusLoading) ||
          (selectedTopic === TopicsEnum.COMMUNICATION && !commStatusLoading) ? (
            <Stack sx={{ 'min-height': '144px' }} style={style}>
              Loading...
            </Stack>
          ) : (
            <div key={selectedTopic}>
              <Stack direction="column" rowGap={2}>
                {/* Dropzone */}
                {dropzoneState !== DropzoneStates.FAILED &&
                  dropzoneState !== DropzoneStates.FAILED_SIZE &&
                  dropzoneState !== DropzoneStates.SUCCESSFUL &&
                  !hasUploadError && (
                    <Dropzone
                      onDrop={handleDrop}
                      onDragLeave={setInitialDropzoneState}
                      onDropRejected={handleDropRejection}
                      onDropAccepted={() => setDropzoneState(DropzoneStates.ACCEPTED)}
                      onDragEnter={handleDragEnter}
                      maxFiles={1}
                      maxSize={UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE}
                      accept={{
                        'text/csv': ['.csv'],
                        'text/plain': ['.txt'],
                      }}
                      disabled={
                        dropzoneState === DropzoneStates.UPLOADING ||
                        dropzoneState === DropzoneStates.PROCESSING ||
                        dropzoneState === DropzoneStates.VALIDATING
                      }
                      multiple={false}
                    >
                      {({ getRootProps, getInputProps }) => (
                        <section>
                          <div {...getRootProps()} style={style}>
                            <input {...getInputProps()} />
                            <DropzoneState
                              state={dropzoneState}
                              setDropzoneState={setDropzoneState}
                              file={files[0]}
                              removeFile={handleRemoveFile}
                              errNo={errNo}
                              topic={bulkUploadTopic || ''}
                              dropzoneSx={bulkUploadSx}
                              progressBar={isAdminBulkUpload ? adminProgress : progress}
                              timeDuration={isAdminBulkUpload ? adminDuration : duration}
                              message={bulkUploadMessage}
                            />
                          </div>
                        </section>
                      )}
                    </Dropzone>
                  )}

                {/* loading and validating state */}
                {/* {(dropzoneState === DropzoneStates.UPLOADING ||
                  dropzoneState === DropzoneStates.VALIDATING ||
                  dropzoneState === DropzoneStates.PROCESSING) && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{
                      borderRadius: 1,
                      background: theme.newPalette.blue[90],
                      padding: theme.spacing(1, 1.5),
                      flexWrap: 'wrap',
                    }}
                  >
                    <Stack direction="row" spacing={1} sx={{ flex: 1 }} alignItems={'center'}>
                      <Iconify
                        icon={'mdi:information-outline'}
                        sx={{ color: theme.newPalette.blue[30] }}
                        height={20}
                        width={20}
                      />
                      <Typography
                        sx={{
                          ...theme.newTypography.label.medium.s,
                          color: theme.newPalette.blue[30],
                        }}
                      >
                        {UploadSectionStaticData.loadingTitle}
                      </Typography>
                    </Stack>
                  </Stack>
                )} */}

                {/* Error State */}
                {(dropzoneState === DropzoneStates.FAILED ||
                  dropzoneState === DropzoneStates.FAILED_SIZE ||
                  hasUploadError) && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                      borderRadius: 1,
                      background: '#F8CCC9',
                      padding: theme.spacing(1, 1.5),
                      flexWrap: 'wrap',

                      width: 551,
                      [theme.breakpoints.down('xl')]: {
                        width: 431,
                      },
                      [theme.breakpoints.down('lg')]: {
                        width: 322,
                      },
                    }}
                  >
                    <Stack direction="row" columnGap={theme.spacing(1)} sx={{ flex: 1 }}>
                      <Iconify
                        icon={'material-symbols:error-outline'}
                        sx={{ color: theme.newPalette.alert[100], flexShrink: 0 }}
                        height={20}
                        width={20}
                      />
                      <Stack direction={'column'} rowGap={theme.spacing(1.75)}>
                        <Stack direction={'column'} rowGap={theme.spacing(0.5)}>
                          <Typography
                            variant="dropzoneStatesTextLarge"
                            sx={{
                              fontWeight: theme.newTypography.label.medium.m,
                              lineHeight: theme.spacing(2.45),
                              color: theme.newPalette.alert[100],
                              whiteSpace: 'pre-wrap',
                              fontFamily: 'Graphik',
                            }}
                          >
                            {errorFileName
                              ? isAdminBulkUpload
                                ? UploadSectionStaticData.adminValidationErrorTitle
                                : UploadSectionStaticData.validationErrorTitle
                              : dataProcessingError
                                ? UploadSectionStaticData.processingErrorTitle
                                : UploadSectionStaticData.uploadErrorTitle}
                          </Typography>
                          <List sx={{ listStyleType: 'disc', p: 0, pl: 3 }}>
                            {Array.isArray(bulkUploadError)
                              ? bulkUploadError?.length > 0 &&
                                bulkUploadError.map((error, index) => (
                                  // eslint-disable-next-line react/no-array-index-key
                                  <ErrorListItem key={`error-${index}`} text={error} />
                                ))
                              : typeof bulkUploadError === 'string' &&
                                bulkUploadError?.length > 0 && (
                                  <ErrorListItem text={bulkUploadError} />
                                )}
                          </List>

                          {dropError && dropError?.length > 0 && (
                            <List sx={{ listStyleType: 'disc', p: 0, pl: 3 }}>
                              {dropError.map((error, index) => (
                                // eslint-disable-next-line react/no-array-index-key
                                <ErrorListItem key={`error-${index}`} text={error.message} />
                              ))}
                            </List>
                          )}

                          {(!dropError || dropError?.length === 0) &&
                            (!bulkUploadError || bulkUploadError?.length === 0) &&
                            !dataProcessingError &&
                            (uploadErrorMsg &&
                            Array.isArray(uploadErrorMsg) &&
                            uploadErrorMsg?.length > 0 ? (
                              uploadErrorMsg?.map((error, index) => (
                                <ErrorListItem key={`error-${index}`} text={error} />
                              ))
                            ) : (
                              <List sx={{ listStyleType: 'disc', p: 0, pl: 3 }}>
                                <ErrorListItem text={genericErrorMessage} />
                              </List>
                            ))}
                        </Stack>

                        <Stack direction={'row'} columnGap={theme.spacing(2)}>
                          <OutlinedButton
                            sx={{
                              color: theme.newPalette.alert[100],
                              textTransform: 'none',
                              ...theme.newTypography.button.s,
                              lineHeight: theme.spacing(2.45),
                              borderColor: theme.newPalette.alert[100],
                              ':hover': {
                                background: theme.newPalette.alert[100],
                                borderColor: theme.newPalette.alert[100],
                              },
                              minWidth: 77,
                              height: 34,
                              padding: theme.spacing(0.875, 1.5),
                            }}
                            size="small"
                            onClick={handleClickRetry}
                          >
                            {UploadSectionStaticData.retryButtonTitle}
                          </OutlinedButton>

                          {errorFileName !== null && (
                            <OutlinedButton
                              sx={{
                                color: theme.newPalette.alert[100],
                                textTransform: 'none',
                                ...theme.newTypography.button.s,
                                lineHeight: theme.spacing(2.45),
                                borderColor: theme.newPalette.alert[100],
                                ':hover': {
                                  background: theme.newPalette.alert[100],
                                  borderColor: theme.newPalette.alert[100],
                                },
                                '.MuiButton-endIcon>*:nth-of-type(1)': {
                                  fontSize: 16,
                                },
                                minWidth: 150,
                                height: 34,
                                padding: theme.spacing(0.875, 1.5),
                                ...(isAdminBulkUpload
                                  ? {
                                      [theme.breakpoints.up('xl')]: {
                                        height: 38,
                                        minWidth: 158,
                                      },
                                    }
                                  : {}),
                              }}
                              size="small"
                              endIcon={'mdi:tray-download'}
                              onClick={async () => {
                                dispatch(setHasUploadError(false));
                                try {
                                  await handleClickErroFile();
                                } catch (error) {
                                  console.error('Error downloading the report', error);
                                }
                              }}
                            >
                              Download file
                            </OutlinedButton>
                          )}
                        </Stack>
                      </Stack>
                    </Stack>
                  </Stack>
                )}

                {/* Success State */}
                {dropzoneState === DropzoneStates.SUCCESSFUL &&
                  dispatch(setBulkUploadSuccess(true)) && (
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{
                        borderRadius: 1,
                        background: theme.newPalette.success[90],
                        padding: theme.spacing(1, 1.5),
                        flexWrap: 'wrap',
                      }}
                    >
                      <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
                        <Iconify
                          icon={'material-symbols:check-circle-outline'}
                          sx={{ color: theme.newPalette.success[30], flexShrink: 0 }}
                          height={20}
                          width={20}
                        />
                        <Stack direction={'column'} columnGap={theme.spacing(1.75)}>
                          <Stack direction={'column'} columnGap={theme.spacing(0.5)}>
                            <Typography
                              variant="dropzoneStatesTextLarge"
                              sx={{
                                fontWeight: theme.newTypography.label.medium.m,
                                color: theme.newPalette.success[30],
                                whiteSpace: 'pre-wrap',
                              }}
                            >
                              {UploadSectionStaticData.processSuccessTitle}
                            </Typography>
                            <Typography
                              variant="dropzoneStatesTextLarge"
                              sx={{
                                fontWeight: theme.newTypography.label.regular.s,
                                color: theme.newPalette.success[30],
                                whiteSpace: 'pre-wrap',
                              }}
                            >
                              {selectedTopic && selectedTopic?.length > 0
                                ? UploadSectionStaticData.uploadSuccessDescription
                                : selectedAdminTemplate === 'USER'
                                  ? UploadSectionStaticData.userInfoDescription
                                  : UploadSectionStaticData.adminUploadSuccessDescription}
                            </Typography>
                          </Stack>
                          {selectedTopic && selectedTopic?.length > 0 && (
                            <OutlinedButton
                              sx={{
                                color: theme.newPalette.success[30],
                                textTransform: 'none',
                                ...theme.newTypography.button.s,
                                lineHeight: theme.spacing(2.45),
                                marginTop: theme.spacing(1),
                                borderColor: theme.newPalette.success[30],
                                backgroundColor: 'inherit',
                                ':hover': {
                                  background: theme.newPalette.success[30],
                                  borderColor: theme.newPalette.common.white,
                                },
                                width: '116px',
                              }}
                              size="small"
                              aria-label={manageDataDropzone.seeResultsAtText}
                              onClick={() => {
                                dispatch(setBulkUploadSuccess(true));
                                setSeeResults(true);
                                setTimeout(() => {
                                  handleCloseModal();
                                }, 5000);
                              }}
                            >
                              {UploadSectionStaticData.seeResultsButtonTitle}
                            </OutlinedButton>
                          )}
                        </Stack>
                      </Stack>
                    </Stack>
                  )}
              </Stack>
            </div>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};
