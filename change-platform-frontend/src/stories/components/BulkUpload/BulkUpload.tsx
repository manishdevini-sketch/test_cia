/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

// package
import Dropzone, { ErrorCode, FileError, FileRejection } from 'react-dropzone';

// mui
import { Box, Grid, Stack, SxProps, Typography, alpha, useTheme } from '@mui/material';

// react
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';

// components utils
import validateFiles, { ValidationError } from 'src/stories/components/BulkUpload/utils';

// components
import { DropzoneState, DropzoneStates, UploadConstants } from 'src/stories/components/BulkUpload';
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';

// path
import { PATH_PAGE } from 'src/routes/paths';

// next
import { useRouter } from 'next/navigation';

// static data
import { bulkUploadMessage, getErrorMessage, manageDataDropzone } from 'src/_cmp_static';

// hooks
import useBulkUpload from 'src/hooks/backend/useBulkUpload';
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useProjectStakeholders from 'src/hooks/backend/useProjectStakeholders';
import useProjectPlannedCommunications from 'src/hooks/backend/useProjectPlannedCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useAuth from 'src/hooks/useAuth';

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
} from 'src/redux/slices/bulkUpload';
import { setIsBulkUploadOpen, setIsBulkUploadOpenProject } from 'src/redux/slices/common';

// csv
import csv from 'csvtojson';
import { blobToString } from 'src/utils/blobToString';
import {
  errorMessage as adminGenericErrorMessage,
  fileFormatError,
  fileUploadError,
  fileSizeError,
  fileSizeErrorMessage,
} from 'src/_cmp_static/_cmp_bulk_upload';
import useAdminBulkUpload from 'src/hooks/backend/useAdminBulkUpload';
import useProjectChangeImpactSummary from 'src/hooks/backend/useProjectChangeImpactSummary';

export interface IBulkUpload {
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
}

export const BulkUpload = ({
  state: initialState,
  loading,
  readAndValidate,
  uploadCallback,
  bulkUploadTopic,
  bulkUploadSx,
  setUploadOverride,
  projectId,
  downloadClicked,
}: IBulkUpload) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const router = useRouter();
  const { files, fileName, errorPostBulkUpload } = useSelector(
    (state: TRootState) => state.bulkUpload
  );
  const { isAdminBulkUpload } = useSelector((state: TRootState) => state.common);

  const { bulkUploadSummary } = useSelector((state: TRootState) => state.bulkUpload);

  const { clientInfo } = useAuth();

  const [isUpload, setIsUpload] = useState<boolean>(false);
  const [isCIUpload, setIsCIUpload] = useState<boolean>(false);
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
  const [bulkUploadSuccess, setBulkUploadSuccess] = useState(false);
  const [isDisable, setIsDisable] = useState(false);

  const { selectedProgram, selectedProject, selectedTopic, selectedAdminTemplate } =
    useBulkUploadModal();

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
  } = useAdminBulkUpload(selectedAdminTemplate);

  const {
    uploadToStorageAccount,
    bulkUploadComms,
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
  } = useBulkUpload(selectedProgram, selectedProject, selectedTopic);
  const markSeenFileStatus = (result, topic) => {
    if (result?.data?.status === 'Completed' || result?.data?.status === 'Failed') {
      updateFileStatus({
        fileStatus: 'Seen',
        fileProcessingDetailId: result?.data?.fileProcessingDetailId,
        selectedTopic: topic,
      });
    }
  };

  const fetchData = useCallback(async () => {
    if (
      selectedTopic === TopicsEnum.CHANGEIMPACT &&
      dropzoneState !== DropzoneStates.UPLOADING &&
      dropzoneState !== DropzoneStates.ACCEPTED
    ) {
      try {
        const result = (await fileStatus()) ?? errorPostBulkUpload;
        markSeenFileStatus(result, TopicsEnum.CHANGEIMPACT);
        switch (result?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            setBulkUploadSuccess(true);
            setTimeout(() => {
              if (bulkUploadSuccess) {
                handleCloseModal();
              } else {
                // show default status
                setDropzoneState(DropzoneStates.DEFAULT);
              }
            }, 5000);
            break;
          case 'Failed':
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(result?.data.fileName);
            setErrorMessage(getErrorMessage(result?.data));
            setFileProcessingDetailUId(result?.data.fileProcessingDetailId);
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          // default:
          //   setDropzoneState(DropzoneStates.DEFAULT);
          //   break;
        }
      } catch (error) {
        if (error?.error?.includes('No files')) {
          await setDropzoneState(DropzoneStates.DEFAULT);
        }
        markSeenFileStatus(error, TopicsEnum.CHANGEIMPACT);
        switch (error?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.fileName);
            setErrorMessage(getErrorMessage(error?.data));
            setFileProcessingDetailUId(error?.data.fileProcessingDetailId);
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          default:
            setDropzoneState(DropzoneStates.DEFAULT);
            setErrorMessage(getErrorMessage(error));
            break;
        }
      }
      setCiStatusLoading(true);
    }
    if (
      selectedTopic === TopicsEnum.STAKEHOLDER &&
      dropzoneState !== DropzoneStates.UPLOADING &&
      dropzoneState !== DropzoneStates.ACCEPTED
    ) {
      try {
        const result = (await stakeholderFileStatus()) ?? errorPostBulkUpload;
        if (result?.data === null) {
          await setDropzoneState(DropzoneStates.DEFAULT);
        }
        markSeenFileStatus(result, TopicsEnum.STAKEHOLDER);
        switch (result?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            setBulkUploadSuccess(true);
            setTimeout(() => {
              if (bulkUploadSuccess) {
                handleCloseModal();
              } else {
                // show default status
                setDropzoneState(DropzoneStates.DEFAULT);
              }
            }, 5000);
            break;
          case 'Failed':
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
        switch (error?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            await setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.errorFileName);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          // default:
          //   setDropzoneState(DropzoneStates.DEFAULT);
          //   break;
        }
      }
      setSgStatusLoading(true);
    }

    if (
      selectedTopic === TopicsEnum.COMMUNICATION &&
      dropzoneState !== DropzoneStates.UPLOADING &&
      dropzoneState !== DropzoneStates.ACCEPTED
    ) {
      try {
        const result = (await communicationFileStatus()) ?? errorPostBulkUpload;
        if (result?.data === null) {
          await setDropzoneState(DropzoneStates.DEFAULT);
        }
        markSeenFileStatus(result, TopicsEnum.COMMUNICATION);
        switch (result?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            setBulkUploadSuccess(true);
            setTimeout(() => {
              if (bulkUploadSuccess) {
                handleCloseModal();
              } else {
                // show default status
                setDropzoneState(DropzoneStates.DEFAULT);
              }
            }, 5000);
            break;
          case 'Failed':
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
        switch (error?.data?.status) {
          case 'InProgress':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Draft':
            setDropzoneState(DropzoneStates.PROCESSING);
            break;
          case 'Completed':
            setDropzoneState(DropzoneStates.SUCCESSFUL);
            break;
          case 'Failed':
            await setDropzoneState(DropzoneStates.FAILED);
            setErrorFileName(error?.data.errorFileName);
            setErrorMessage(getErrorMessage(error?.data));
            break;
          case 'Seen':
            setDropzoneState(DropzoneStates.DEFAULT);
            break;
          default:
            setDropzoneState(DropzoneStates.DEFAULT);
            setErrorMessage(getErrorMessage(error));
        }
      }
      setCommStatusLoading(true);
    }
  }, [
    setDropzoneState,
    selectedTopic,
    fileStatus,
    stakeholderFileStatus,
    communicationFileStatus,
    errorPostBulkUpload,
    dropzoneState,
  ]);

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
    } else {
      setErrorOccurred(false);
      setSgStatusLoading(false);
      setCiStatusLoading(false);
      setCommStatusLoading(false);
    }
    dispatch(resetBulkUploadData());
  }, [selectedTopic]);

  useEffect(() => {
    if (dropzoneState !== DropzoneStates.UPLOADING && dropzoneState !== DropzoneStates.ACCEPTED) {
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
    return () => {};
  }, [selectedTopic, errorPostBulkUpload, dropzoneState]);
  const {
    mutateProjectCITable,

    mutateProjectCIStakeholderPerc,
    mutateProjectCIInsights,
  } = useProjectChangeImpacts(
    bulkUploadSuccess && selectedTopic === TopicsEnum.CHANGEIMPACT && projectId ? projectId : ''
  );
  const { mutateProjectCISummary } = useProjectChangeImpactSummary(
    bulkUploadSuccess && selectedTopic === TopicsEnum.CHANGEIMPACT && projectId ? projectId : ''
  );
  const {
    mutateProjectStakeholderTable,
    mutateProjectStakeholderInsights,
    mutateProjectStakeholderPrioritization,
  } = useProjectStakeholders(
    bulkUploadSuccess && selectedTopic === TopicsEnum.STAKEHOLDER && projectId ? projectId : ''
  );
  const { mutateCommunicationsTable } = useProjectCommunications(
    bulkUploadSuccess && selectedTopic === TopicsEnum.COMMUNICATION && projectId ? projectId : ''
  );
  const { mutateCEPlannedComms } = useProjectPlannedCommunications(
    bulkUploadSuccess && selectedTopic === TopicsEnum.COMMUNICATION && projectId ? projectId : ''
  );
  const { mutateReferenceData } = useReferenceData({
    projectId: bulkUploadSuccess && projectId ? projectId : '',
  });

  const handleCloseModal = () => {
    setBulkUploadSuccess(false);
    // Closing the modal if it's accessed through Main Navbar
    dispatch(setIsBulkUploadOpen(false));
    // Closing the modal if it's accessed through a project's no data state (Stakeholder, CI, or Comms)
    dispatch(setIsBulkUploadOpenProject(false));
  };

  const refetchData = async () => {
    await mutateReferenceData();

    if (selectedTopic === TopicsEnum.CHANGEIMPACT) {
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.changeImpactsAnalysis}`
      );
      try {
        handleCloseModal();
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
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.cmpStakeholderAnalysis}`
      );
      try {
        handleCloseModal();
        await Promise.all([
          mutateProjectStakeholderInsights(),
          mutateProjectStakeholderPrioritization(),
          mutateProjectStakeholderTable(),
        ]);
      } catch (error) {
        console.error(error);
      }
    } else if (selectedTopic === TopicsEnum.COMMUNICATION) {
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${selectedProgram}${PATH_PAGE.cmpMyProjects}/${selectedProject}${PATH_PAGE.cmpCommunications}`
      );
      try {
        handleCloseModal();
        await Promise.all([mutateCEPlannedComms(), mutateCommunicationsTable()]);
      } catch (error) {
        console.error(error);
      }
    }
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

  const handleValidate = useCallback(
    async (
      filesToValidate: File[],
      handleValidationError: Dispatch<SetStateAction<ValidationError[] | null>>
    ) => {
      setDropzoneState(DropzoneStates.UPLOADING);
      const validate = await validateFiles(
        filesToValidate,
        setIsUpload,
        handleValidationError,
        readAndValidate,
        setIsUploadLoading
      );

      if (validate && validate.length > 0) {
        setJsonData(validate[0]?.jsonArray ?? []);
        uploadCallback(validate[0]?.jsonArray ?? []);
        setDropzoneState(DropzoneStates.SUCCESSFUL);
      } else {
        setDropzoneState(DropzoneStates.FAILED);
      }
    },
    [jsonData, validationError]
  );

  const setInitialDropzoneState = () => {
    setErrorOccurred(false);
    setIsUpload(false);
    setValidationError(null);
    setDropzoneState(DropzoneStates.DEFAULT);
    setIsDragFocused(false);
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

  const handleDropRejection = (fileRejections: FileRejection[]) => {
    const errors: FileError[] = [];

    fileRejections.forEach((rejection) => {
      rejection.errors.forEach((error) => {
        errors.push(error);
      });
    });

    const sizeExceeded = errors.some((error) => error.code === 'file-too-large');

    if (sizeExceeded) {
      setDropzoneState(DropzoneStates.FAILED_SIZE);
      setDropError([
        {
          message: UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG,
          code: ErrorCode.FileTooLarge,
        },
      ]);
      setErrorMessage(UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG);
    } else {
      setDropzoneState(DropzoneStates.FAILED);
      const rejectedFiles = fileRejections.map((rejection: FileRejection) => rejection.file);
      dispatch(setFiles(rejectedFiles));
      dispatch(setFileName(''));
      dispatch(setFileData([]));
      setDropError(fileRejections[0].errors);
    }
  };

  const isSpecialTopic = (topic: string) =>
    topic === TopicsEnum.CHANGEIMPACT ||
    topic === TopicsEnum.COMMUNICATION ||
    topic === TopicsEnum.STAKEHOLDER;

  const handleBulkUpload = async () => {
    try {
      setErrorFileName(null);
      setDropzoneState(DropzoneStates.PROCESSING);
      let result;
      setIsDisable(true);

      if (isAdminBulkUpload) {
        // Switch case for admin bulk upload
        switch (selectedAdminTemplate) {
          case 'USERINFO':
            result = await bulkUploadUserInfo({
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
          case 'LANGUAGE':
            result = await bulkUploadLanguage({
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
          case 'LOCATIONS':
            result = await bulkUploadLocations({
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
          case 'ORGANIZATION':
            result = await bulkUploadOrganization({
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
          case 'BUSINESSPROCESSHIERARCHY':
            result = await bulkUploadBusinessHierarchy({
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
          case 'CLIENTCONSENT':
            result = await bulkUploadClientConsent({
              fileName,
            });
            break;
          default:
            break;
        }
      } else {
        // Switch case for regular bulk upload
        switch (selectedTopic) {
          case TopicsEnum.STAKEHOLDER:
            const results = await stakeholderbulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName,
            });
            await dispatch(
              setbulkUploadStakeholderData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: results?.data?.fileProcessingDetailId,
                fileName,
              })
            );
            result = await bulkUploadStakeholderV2({
              clientId: clientInfo?.clientId,
              projectId: selectedProject,
              fileProcessingDetailId: results?.data?.fileProcessingDetailId,
              fileName,
            });
            break;
          case TopicsEnum.COMMUNICATION:
            const resultComms = await communicationbulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              status: 'Draft',
              fileName,
            });
            await dispatch(
              setbulkUploadCommData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: resultComms?.data?.fileProcessingDetailId,
                fileName,
              })
            );
            result = await bulkUploadCommunicationV2({
              clientId: clientInfo?.clientId,
              projectId: selectedProject,
              fileProcessingDetailId: resultComms?.data?.fileProcessingDetailId,
              fileName,
            });
            break;
          case TopicsEnum.CHANGEIMPACT:
          default:
            await dispatch(
              setbulkUploadCIData({
                clientId: clientInfo?.clientId,
                projectId: selectedProject,
                fileProcessingDetailId: '',
                fileName,
              })
            );
            setIsCIUpload(true);
            result = await bulkUploadFileProcessing({
              projectId: selectedProject,
              clientId: clientInfo?.clientId,
              fileName,
            });
            break;
        }
      }

      if (result && result.success) {
        if (
          selectedTopic === TopicsEnum.CHANGEIMPACT ||
          selectedTopic === TopicsEnum.STAKEHOLDER ||
          selectedTopic === TopicsEnum.COMMUNICATION
        ) {
          await setDropzoneState(DropzoneStates.PROCESSING);
        } else if (isSpecialTopic(selectedTopic) && result?.data?.errorFileName) {
          await setDropzoneState(DropzoneStates.PROCESSING);
        } else {
          await setDropzoneState(DropzoneStates.SUCCESSFUL);
          setBulkUploadSuccess(true);
        }
      } else {
        setIsDisable(false);
        await setDropzoneState(DropzoneStates.FAILED);
      }
    } catch (error) {
      setIsDisable(false);
      if (error?.error?.includes('CSV') || error?.error === fileSizeError) {
        await setDropzoneState(DropzoneStates.FAILED);
        const fileMessage = error?.error === fileSizeError ? fileSizeErrorMessage : fileFormatError;
        setErrorMessage(fileMessage);
      } else if (isSpecialTopic(selectedTopic) && (error?.data?.errorFileName || error)) {
        await setDropzoneState(DropzoneStates.PROCESSING);
      } else {
        await setDropzoneState(DropzoneStates.FAILED);
      }

      // eslint-disable-next-line no-console
      console.error('Error', error?.error || error?.data);
    }
  };

  const handleDrop = async (droppedFiles: File[]) => {
    setErrorOccurred(false);
    if (droppedFiles.length == 0) {
      setDropzoneState(DropzoneStates.FAILED);
      setErrorMessage(fileFormatError);
      return;
    }

    const maxFileSize = UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE;

    // Ensure ADMIN_UPLOAD_MAX_FILE_SIZE is defined in bytes
    if (!maxFileSize) {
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
    setIsDisable(false);
    try {
      let result;
      if (isAdminBulkUpload) {
        result = await uploadToStorageAccountAdmin();
      } else {
        result = await uploadToStorageAccount();
      }
      if (result?.status === 200 && !isUploadLoading) {
        await setDropzoneState(DropzoneStates.ACCEPTED);
        if (setUploadOverride) {
          setUploadOverride(true);
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('ERROR UPLOADING FILE', error);
      await setDropzoneState(DropzoneStates.FAILED);
      setErrorMessage(fileUploadError);
    }
  };

  const getButtonText = () => {
    if (isUploadLoading) return UploadConstants.ADMIN_UPLOADING_BTN;

    return UploadConstants.ADMIN_UPLOAD_SEE_RESULTS;
  };

  useEffect(() => {
    setIsUploadLoading(loading);
  }, [loading]);

  useEffect(() => {
    handleRemoveFile();
    setBulkUploadSuccess(false);
    setErrorFileName(null);
  }, [selectedAdminTemplate]);

  useEffect(() => {
    if (bulkUploadSuccess) {
      refetchData();
    }
  }, [bulkUploadSuccess]);

  useEffect(() => {
    handleRemoveFile();
    setBulkUploadSuccess(false);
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
    if (bulkUploadSummary?.errorFileName) {
      await downloadFile(bulkUploadSummary?.errorFileName);
    } else if (selectedTopic === TopicsEnum.STAKEHOLDER) {
      downloadStakeholderErrorFile(errorFileName).then((data) => {
        handleExcelDownload(data, true);
      });
    } else if (selectedTopic === TopicsEnum.COMMUNICATION) {
      downloadCommunicationErrorFile(errorFileName).then((data) => {
        handleExcelDownload(data, true);
      });
    } else {
      downloadErrorFile(fileProcessingDetailUId).then((data) => {
        handleExcelDownload(data, true);
      });
    }
  };

  useEffect(() => {
    if (bulkUploadSummary?.errorFileName) {
      setErrorFileName(bulkUploadSummary.errorFileName);
    }
  }, [bulkUploadSummary]);

  const [errorOccurred, setErrorOccurred] = useState(false);

  useEffect(() => {
    const hasError =
      (dropzoneState === DropzoneStates.FAILED ||
        dropzoneState === DropzoneStates.FAILED_SIZE ||
        bulkUploadSummary?.errorFileName !== null) &&
      (errorMessage?.length > 0 || isAdminBulkUpload);

    if (hasError) setErrorOccurred(hasError);
  }, [dropzoneState, errorMessage, bulkUploadSummary?.errorFileName, isAdminBulkUpload]);

  return (
    <Box sx={{ flexGrow: 2 }}>
      <Grid container rowSpacing={4}>
        <Grid item xs={12} sx={{ gridAutoRows: '1fr' }}>
          {(selectedTopic === TopicsEnum.CHANGEIMPACT && !ciStatusLoading) ||
          (selectedTopic === TopicsEnum.STAKEHOLDER && !sgStatusLoading) ||
          (selectedTopic === TopicsEnum.COMMUNICATION && !commStatusLoading) ? (
            <Stack>Loading...</Stack>
          ) : (
            <div key={selectedTopic}>
              <Stack direction="column" rowGap={2}>
                {errorOccurred && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                      borderRadius: 1,
                      background: alpha(theme.palette.chart.red[8], 0.9),
                      padding: theme.spacing(1, 1.5),
                      flexWrap: 'wrap',
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1 }}>
                      <Iconify
                        icon={'material-symbols:error-outline'}
                        sx={{ color: theme.palette.chart.red[9] }}
                        height={20}
                        width={20}
                      />
                      <Typography
                        variant="dropzoneStatesTextLarge"
                        sx={{
                          fontWeight: theme.typography.fontWeightNormal,
                          color: theme.palette.chart.red[7],
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {isAdminBulkUpload
                          ? errorPostBulkUpload || adminGenericErrorMessage
                          : errorMessage}
                      </Typography>
                    </Stack>
                    {errorFileName !== null && (
                      <OutlinedButton
                        sx={{
                          color: theme.palette.grey[450],
                          textTransform: 'none',
                          ...theme.typography.outlineButtonText,
                          marginTop: theme.spacing(1),
                        }}
                        size="small"
                        onClick={async () => {
                          setErrorOccurred(false);
                          try {
                            await handleClickErroFile();
                          } catch (error) {
                            console.error('Error downloading the report', error);
                          }
                        }}
                      >
                        Download the report
                      </OutlinedButton>
                    )}
                  </Stack>
                )}
                <Dropzone
                  onDrop={handleDrop}
                  onDragLeave={setInitialDropzoneState}
                  onDropRejected={handleDropRejection}
                  onDropAccepted={() => {
                    setErrorOccurred(false);
                    setDropzoneState(DropzoneStates.ACCEPTED);
                  }}
                  onDragEnter={() => {
                    setErrorOccurred(false);
                    setIsDragFocused(true);
                  }}
                  maxFiles={1}
                  maxSize={UploadConstants.ADMIN_UPLOAD_MAX_FILE_SIZE}
                  accept={{
                    'text/csv': ['.csv'],
                    'text/plain': ['.txt'],
                  }}
                  disabled={
                    dropzoneState === DropzoneStates.SUCCESSFUL ||
                    dropzoneState === DropzoneStates.UPLOADING ||
                    dropzoneState === DropzoneStates.PROCESSING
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
              </Stack>
              {(dropzoneState !== DropzoneStates.FAILED &&
                dropzoneState !== DropzoneStates.SUCCESSFUL) ||
              (isSpecialTopic(selectedTopic) &&
                (dropzoneState === DropzoneStates.SUCCESSFUL ||
                  dropzoneState === DropzoneStates.FAILED)) ? (
                <Box
                  className="lowerbox"
                  sx={{
                    mt: 2,
                    display: 'flex',
                    gap: 2,
                    alignItems: 'right',
                    justifyContent: 'right',
                    marginTop: theme.spacing(3),
                  }}
                >
                  {dropzoneState !== DropzoneStates.FAILED_SIZE ? (
                    <FilledButton
                      onClick={handleBulkUpload}
                      aria-label={manageDataDropzone.seeResultsAtText}
                      size="small"
                      disabled={
                        files.length === 0 ||
                        dropzoneState === DropzoneStates.UPLOADING ||
                        dropzoneState === DropzoneStates.DEFAULT ||
                        dropzoneState === DropzoneStates.PROCESSING ||
                        dropzoneState === DropzoneStates.FAILED ||
                        isDisable === true
                      }
                      sx={{
                        textTransform: 'none',
                        ...theme.typography.outlineButtonText,
                        ':disabled': {
                          color: theme.newPalette.texts[35],
                          background: theme.palette.grey[475_1],
                          border: 'none',
                        },
                      }}
                    >
                      {getButtonText()}
                    </FilledButton>
                  ) : (
                    <Box
                      className="lowerbox"
                      sx={{
                        mt: 2,
                        display: 'flex',
                        gap: 2,
                        alignItems: 'right',
                        justifyContent: 'right',
                        marginTop: theme.spacing(3),
                      }}
                    >
                      <OutlinedButton
                        sx={{
                          color: theme.palette.grey[450],
                          textTransform: 'none',
                          ...theme.typography.outlineButtonText,
                        }}
                        size="small"
                        onClick={setInitialDropzoneState}
                      >
                        Upload new file
                      </OutlinedButton>
                      {!isAdminBulkUpload && (
                        <FilledButton
                          onClick={() => handleValidate(files, setValidationError)}
                          size="small"
                          endIcon="ic:outline-cloud-upload"
                          disabled={dropzoneState === DropzoneStates.FAILED_SIZE}
                          sx={{
                            textTransform: 'none',
                            ...theme.typography.outlineButtonText,
                            ':disabled': {
                              color: theme.palette.grey[1800],
                              background: theme.palette.grey[475_1],
                              border: 'none',
                            },
                          }}
                        >
                          {isUploadLoading
                            ? `${UploadConstants.ADMIN_UPLOAD_BTN}`
                            : `${UploadConstants.ADMIN_UPLOAD_BTN} file`}
                        </FilledButton>
                      )}
                    </Box>
                  )}
                </Box>
              ) : (
                <Box
                  className="lowerbox"
                  sx={{
                    mt: 2,
                    display: 'flex',
                    gap: 2,
                    alignItems: 'right',
                    justifyContent: 'right',
                    marginTop: theme.spacing(3),
                  }}
                >
                  <OutlinedButton
                    sx={{
                      color: theme.palette.grey[450],
                      textTransform: 'none',
                      ...theme.typography.outlineButtonText,
                    }}
                    size="small"
                    onClick={setInitialDropzoneState}
                  >
                    {UploadConstants.ADMIN_UPLOAD_UPLOAD_NEW_FILE}
                  </OutlinedButton>
                  {!isAdminBulkUpload && (
                    <FilledButton
                      onClick={() => handleValidate(files, setValidationError)}
                      size="small"
                      endIcon="ic:outline-cloud-upload"
                      disabled={dropzoneState === DropzoneStates.FAILED}
                      sx={{
                        textTransform: 'none',
                        ...theme.typography.outlineButtonText,
                        ':disabled': {
                          color: theme.palette.grey[1800],
                          background: theme.palette.grey[475_1],
                          border: 'none',
                        },
                      }}
                    >
                      {isUploadLoading
                        ? `${UploadConstants.ADMIN_UPLOAD_BTN}`
                        : `${UploadConstants.ADMIN_UPLOAD_BTN} file`}
                    </FilledButton>
                  )}
                </Box>
              )}
            </div>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};
