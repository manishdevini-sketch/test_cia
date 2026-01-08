/* eslint-disable no-console */
'use client';

// react
import { useCallback, useEffect, useRef, useState } from 'react';

// packages
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TopicsEnum } from 'src/contexts/BulkUploadModalContext';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorPostBulkUpload,
  setErrorPreviousDownloadData,
  setErrorUploadData,
  setErrorUploadDownloadData,
  setPreviousDownloadData,
  setUploadDownloadData,
  setIsDownloadError,
  setIsExportError,
} from 'src/redux/slices/bulkUpload';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import postRequest, { DurationCallback, ProgressCallback } from 'src/utils/postRequest';
import fileUploadPostRequest from 'src/utils/fileUploadPostRequest';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// fallback
import { uploadDownloadFallback } from 'src/fallback/cmp/bulkUpload';

// validator
import {
  ChangeImpactsTemplate,
  CommunicationTemplate,
  PreviousUploadListArray,
  PreviousUploadListData,
  StakeholderTemplate,
  UploadDownloadArray,
  UploadDownloadData,
} from 'src/validator/bulk-upload';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import useAuth from 'src/hooks/useAuth';
import { getAccountName } from 'src/auth/msal';
import { dateString } from 'src/utils/formatTime';
import { previousDownloadFallback } from 'src/fallback/cmp/previousDownload';
import useSWR from 'swr';
import { postFetcher } from 'src/utils/postFetcher';

const useBulkUpload = (selectedProgram: string, selectedProject: string, selectedTopic: string) => {
  const {
    uploadDownloadData,
    previousDownloadData,
    errorUploadDownloadData,
    errorPreviousDownloadData,
    errorStakeholderTemplate,
    errorCommunicationTemplate,
    errorChangeImpactsTemplate,
    fileName,
    fileData,
    errorPostBulkUpload,
    bulkUploadStakeholderData,
    bulkUploadCommData,
  } = useSelector((state: TRootState) => state.bulkUpload);
  const dispatch = useDispatch();
  const { enterpriseUserAccount, clientInfo } = useAuth();
  const { projects } = useProjects(selectedProgram);
  const projectsRef = useRef(projects);

  // this is to get the latest projects in our reference
  // exported functions (like fetchTemplates) were referring to the first value of projects,
  // rather than the latest
  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  const [progress, setProgress] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const clientUId = clientInfo?.clientId;
  const clientName = clientInfo?.name;
  const username = getAccountName();
  const xlsmType = 'application/vnd.ms-excel.sheet.macroEnabled.12';

  const [isTemplateFetched, setIsTemplateFetched] = useState<boolean>(false);

  const getProjectName = () => {
    const projectData = projectsRef.current?.find((item) => item.id === selectedProject);
    const projectName = projectData ? projectData.title : '';
    return projectName;
  };

  // Bulk Upload Template Download
  const handleUploadDownloadError = (error) => {
    dispatch(
      setErrorUploadDownloadData(
        error?.message?.toString() || error?.toString() || 'Validation failed'
      )
    );
    dispatch(setUploadDownloadData(uploadDownloadFallback));
  };

  // Previous Versions Download
  const handlePreviousDownloadError = (err) => {
    dispatch(
      setErrorPreviousDownloadData(
        err?.message?.toString() || err?.toString() || 'Validation failed'
      )
    );
    dispatch(setPreviousDownloadData(previousDownloadFallback));
  };

  const { mutate: previousUploadList, isLoading: isLoadingPreviousUploadList } = useSWR(
    selectedTopic && selectedTopic?.length > 0 && selectedProject && selectedProject?.length > 0
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/previous-upload-list`
      : null,
    () =>
      postFetcher(`${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/previous-upload-list`, {
        type: selectedTopic,
        projectId: selectedProject,
      }),
    {
      revalidateOnFocus: false,
      onSuccess: async (res: { success: boolean; data: PreviousUploadListData }) => {
        if (res?.data)
          handleSuccessfulApiResponse(
            res?.data,
            setPreviousDownloadData,
            PreviousUploadListArray,
            handlePreviousDownloadError,
            dispatch
          );
        else {
          dispatch(setPreviousDownloadData(previousDownloadFallback));
          setErrorPreviousDownloadData('Validation failed');
        }
      },
      onError: (res: { success: boolean; error: string }) => {
        handlePreviousDownloadError(res?.error);
      },
    }
  );

  const { mutate: bulkUploadDownloadData, isLoading: isLoadingUploadDownload } = useSWR(
    (selectedTopic &&
      selectedTopic?.length > 0 &&
      selectedProject &&
      selectedProject?.length > 0) ||
      isTemplateFetched
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/upload-download-details`
      : null,
    () =>
      postFetcher(`${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/upload-download-details`, {
        type: selectedTopic,
        projectId: selectedProject,
      }),
    {
      revalidateOnFocus: false,
      onSuccess: async (res: { success: boolean; data: UploadDownloadData }) => {
        if (res?.data)
          handleSuccessfulApiResponse(
            res?.data,
            setUploadDownloadData,
            UploadDownloadArray,
            handleUploadDownloadError,
            dispatch
          );
        else {
          dispatch(setUploadDownloadData(uploadDownloadFallback));
          setErrorUploadDownloadData('Validation failed');
        }
        setIsTemplateFetched(false);
      },
      onError: (res: { success: boolean; error: string }) => {
        handleUploadDownloadError(res?.error);
        setIsTemplateFetched(false);
      },
    }
  );

  const fetchTemplates = async () => {
    const projectName = getProjectName();

    if (!(selectedProject && clientUId && projectName)) {
      return null;
    }
    let templateApi;
    switch (selectedTopic) {
      case TopicsEnum.STAKEHOLDER:
        templateApi = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v2/templates?projectId=${selectedProject}&clientId=${clientUId}`;
        break;
      case TopicsEnum.COMMUNICATION:
        templateApi = `${config.apiBaseUrl}${PATH_API.backendComms}/v2/templates?projectId=${selectedProject}&clientId=${clientUId}`;
        break;
      case TopicsEnum.CHANGEIMPACT:
      default:
        templateApi = `${config.apiBaseUrl}${PATH_API.backendCI}/v2/template?projectId=${selectedProject}&clientId=${clientUId}`;
        break;
    }

    try {
      return await fetcher(templateApi, {
        responseType: 'blob',
        headers: {
          'Content-Type': xlsmType,
        },
      }).then((data) => {
        setIsTemplateFetched(true);
        return data;
      });
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  // Bulk Upload Template Download
  const handleExcelDownload = useCallback(
    async (
      data: StakeholderTemplate | CommunicationTemplate | ChangeImpactsTemplate,
      isErrorFile
    ) => {
      try {
        const projectName = getProjectName();
        if (projectName === '' || selectedTopic === '' || !data) {
          dispatch(setIsExportError(true));
          return;
        }
        const downloadLink = document.getElementById('bulkuploadV2DownloadLink');
        if (downloadLink) {
          downloadLink.remove();
        }
        const url = URL.createObjectURL(new Blob([data], { type: xlsmType }));
        const link = document.createElement('a');
        link.href = url;
        if (isErrorFile) {
          link.setAttribute(
            'download',
            `${clientName}_${projectName}_${username}_${selectedTopic}_BulkUpload_Error_${dateString(new Date())}.xlsm`
          );
        } else {
          link.setAttribute('download', `${selectedTopic}_${projectName}.xlsm`);
        }
        link.setAttribute('id', 'bulkuploadV2DownloadLink');
        document.body.appendChild(link);
        link.click();
      } catch (error) {
        dispatch(setIsExportError(true));
        console.error(error);
      }
    },
    [selectedTopic]
  );

  /** Bulk Upload API */
  const handleProgress: ProgressCallback = (progressValue) => {
    setProgress(progressValue);
  };
  const handleDuration: DurationCallback = (durationValue) => {
    setDuration(durationValue);
  };
  const fileUploadApi = `${config.ssoBaseUrl}/api/file-upload`;
  const { trigger: uploadToStorageAccount } = useSWRMutation(
    fileUploadApi,
    () =>
      fileUploadPostRequest(
        fileUploadApi,
        {
          arg: {
            author: enterpriseUserAccount?.enterpriseId,
            fileName,
            containerName: '',
            fileData,
          },
        },
        undefined, // args
        handleProgress,
        handleDuration
      ),
    {
      onSuccess: () => {
        dispatch(setErrorUploadData(null));
      },
      onError: (res) => {
        dispatch(setErrorUploadData(res?.error || res?.data));
      },
    }
  );

  /** Communications Bulk Upload */
  const bulkUploadCommsUrl = `${config.apiBaseUrl}${PATH_API.backendComms}/v1/bulk-upload`;
  const { trigger: bulkUploadComms, isMutating: _isLoadingBulkUploadComms } = useSWRMutation(
    bulkUploadCommsUrl,
    fileUploadPostRequest,
    {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    }
  );

  /** Stakeholder Bulk Upload */
  const bulkUploadStakeholderUrl = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v2/bulk-upload`;
  const { trigger: bulkUploadStakeholder, isMutating: _isLoadingBulkUploadStakeholder } =
    useSWRMutation(bulkUploadStakeholderUrl, fileUploadPostRequest, {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

  /** Change Impacts Bulk Upload */
  const bulkUploadChangeImpactsUrl = `${config.apiBaseUrl}${PATH_API.backendCI}/v2/bulk-upload`;
  const { trigger: bulkUploadChangeImpacts, isMutating: _isLoadingBulkUploadChangeImpacts } =
    useSWRMutation(bulkUploadChangeImpactsUrl, fileUploadPostRequest, {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

  /** Change Impacts Bulk Upload */
  const bulkUploadChangeImpactUrl = `${config.apiBaseUrl}${PATH_API.backendCI}/v2/file-upload`;
  const { trigger: bulkUploadFileProcessing, isMutating: _isLoadingBulkUploadChangeImpact } =
    useSWRMutation(bulkUploadChangeImpactUrl, postRequest, {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

  const ciValidatingURL = `${config.apiBaseUrl}${PATH_API.backendCI}/v1/datavalidation-error`;

  const { trigger: ciDataValidation, isMutating: _isLoadingCIDataValidation } = useSWRMutation(
    ciValidatingURL,
    (url, { arg: { fileProcessingUID } }: { arg: { fileProcessingUID: string } }) =>
      fetcher(`${url}?fileProcessingDetailUId=${fileProcessingUID}`)
  );

  /** stakeholder file processing */
  const stakeholderBulkUploadFileProcessing = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/file-upload`;
  const {
    trigger: stakeholderbulkUploadFileProcessing,
    isMutating: _isLoadingBulkUploadFileProcessingStakeholder,
  } = useSWRMutation(stakeholderBulkUploadFileProcessing, postRequest, {
    onSuccess: async () => {
      await dispatch(setErrorPostBulkUpload(null));
    },
    onError: (res) => {
      dispatch(setErrorPostBulkUpload(res?.error || res?.data));
    },
  });

  const stakeholderFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/file-status?projectId=${selectedProject}&topic=STAKEHOLDER`;

  const { trigger: stakeholderFileStatus, isMutating: _isLoadingStakeholderFileStatus } =
    useSWRMutation(stakeholderFileStatusURL, (url) => fetcher(url), {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await dispatch(setErrorPostBulkUpload(res));
      },
    });

  /** Stakeholder Bulk Upload */
  let sgPayload: {
    clientId?: string;
    fileName: string;
    fileProcessingDetailId: string;
    projectId: string;
  } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
    projectId: '',
  };
  const bulkUploadStakeholdernewUrl = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v4/bulk-upload`;
  const { trigger: bulkUploadStakeholderV2, isMutating: _isLoadingBulkUploadNewStakeholder } =
    useSWRMutation(
      bulkUploadStakeholdernewUrl,
      (url, { arg }: { arg: typeof sgPayload }) => {
        sgPayload = arg;
        return fileUploadPostRequest(url, { arg });
      },
      {
        onSuccess: async (data) => {
          if (data?.data?.errorFileName !== null) {
            await stakeholderbulkUploadFileProcessing({
              fileProcessingDetailId:
                data?.data?.fileProcessingDetailId || sgPayload?.fileProcessingDetailId,
              projectId: data?.data?.projectId || sgPayload?.projectId || selectedProject,
              clientId: data?.data?.clientId || sgPayload?.clientId || clientUId,
              status: 'Failed',
              errorFileName: data?.data?.errorFileName,
            });
          } else {
            await stakeholderbulkUploadFileProcessing({
              fileProcessingDetailId:
                data?.data?.fileProcessingDetailId || sgPayload?.fileProcessingDetailId,
              projectId: data?.data?.projectId || sgPayload?.projectId || selectedProject,
              clientId: data?.data?.clientId || sgPayload?.clientId || clientUId,
              status: 'Completed',
            });
          }

          await dispatch(setErrorPostBulkUpload(null));
        },
        onError: async (res) => {
          await stakeholderbulkUploadFileProcessing({
            fileProcessingDetailId:
              res?.data?.fileProcessingDetailId || sgPayload?.fileProcessingDetailId,
            projectId:
              res?.data?.projectId ||
              res?.error?.projectId ||
              bulkUploadStakeholderData.projectId ||
              sgPayload?.projectId ||
              selectedProject,
            clientId: res?.data?.clientId || sgPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
          });
          dispatch(setErrorPostBulkUpload(res?.error || res?.data));
        },
      }
    );

  const fileStatusURL = `${config.apiBaseUrl}${PATH_API.backendCI}/v1/file-status?projectId=${selectedProject}`;

  const { trigger: fileStatus, isMutating: _isLoadingFileStatus } = useSWRMutation(
    fileStatusURL,
    (url) => fetcher(url),
    {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await dispatch(setErrorPostBulkUpload(res));
      },
    }
  );

  const downloadErrorFile = async (fileProcessingDetailUId: string | null) => {
    const errorFileDownloadURL = `${config.apiBaseUrl}${PATH_API.backendCI}/v2/error-download/template?fileProcessingDetailUId=${fileProcessingDetailUId}`;
    try {
      return await fetcher(errorFileDownloadURL, {
        responseType: 'blob',
        headers: {
          'Content-Type': xlsmType,
        },
      }).then((data) => data);
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  const downloadStakeholderErrorFile = async (fileName: string | null) => {
    const stakeholderBulkUploadErrorFile = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/file-download?fileName=${fileName}`;
    try {
      return await fetcher(stakeholderBulkUploadErrorFile, {
        responseType: 'blob',
        headers: {
          'Content-Type': xlsmType,
        },
      }).then((data) => data);
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  /** communication file processing */
  const communicationBulkUploadFileProcessingURL = `${config.apiBaseUrl}${PATH_API.backendComms}/v1/file-upload`;
  const {
    trigger: communicationbulkUploadFileProcessing,
    isMutating: _isLoadingBulkUploadFileProcessingCommunication,
  } = useSWRMutation(communicationBulkUploadFileProcessingURL, postRequest, {
    onSuccess: async () => {
      await dispatch(setErrorPostBulkUpload(null));
    },
    onError: (res) => {
      dispatch(setErrorPostBulkUpload(res?.error || res?.data));
    },
  });

  let commsPayload: {
    clientId?: string;
    projectId: string;
    fileName: string;
    fileProcessingDetailId: string;
  } = {
    clientId: '',
    projectId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadCommunicationnewUrl = `${config.apiBaseUrl}${PATH_API.backendComms}/v4/bulk-upload`;
  const { trigger: bulkUploadCommunicationV2, isMutating: _isLoadingBulkUploadNewCommunication } =
    useSWRMutation(
      bulkUploadCommunicationnewUrl,
      (url, { arg }: { arg: typeof commsPayload }) => {
        commsPayload = arg;
        return fileUploadPostRequest(url, { arg });
      },
      {
        onError: async (res) => {
          await communicationbulkUploadFileProcessing({
            fileProcessingDetailId:
              res?.data?.fileProcessingDetailId || commsPayload?.fileProcessingDetailId,
            projectId:
              res?.data?.projectId ||
              res?.error?.projectId ||
              bulkUploadCommData.projectId ||
              commsPayload?.projectId ||
              selectedProject,
            clientId: res?.data?.clientId || commsPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
          });
          dispatch(setErrorPostBulkUpload(res?.error || res?.data));
        },
      }
    );

  const downloadCommunicationErrorFile = async (fileName: string | null) => {
    const communicationBulkUploadErrorFile = `${config.apiBaseUrl}${PATH_API.backendComms}/v1/file-download?fileName=${fileName}`;
    try {
      return await fetcher(communicationBulkUploadErrorFile, {
        responseType: 'blob',
        headers: {
          'Content-Type': xlsmType,
        },
      }).then((data) => data);
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  const communicationFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendComms}/v1/file-status?projectId=${selectedProject}&topic=COMMUNICATION`;

  const { trigger: communicationFileStatus, isMutating: _isLoadingCommunicationFileStatus } =
    useSWRMutation(communicationFileStatusURL, (url) => fetcher(url), {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await dispatch(setErrorPostBulkUpload(res));
      },
    });

  const updateFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendCI}/v1/file-status-update`;
  const { trigger: updateFileStatus, isMutating: _isLoadingUpdateFileStatus } = useSWRMutation(
    updateFileStatusURL,
    postRequest,
    {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    }
  );

  const downloadPreviousFile = async (file: string): Promise<boolean> => {
    try {
      const response = await fetch(`${config.ssoBaseUrl}/api/previous-file-download?file=${file}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/octet-stream',
        },
      });

      if (!response.ok) {
        dispatch(setIsDownloadError(true));
        console.error('Error downloading file:', file);
        return false;
      }
      const downloadLink = document.getElementById('bulkuploadV2DownloadLink');
      if (downloadLink) {
        downloadLink.remove();
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      a.setAttribute('id', 'bulkuploadV2DownloadLink');
      document.body.appendChild(a);
      a.click();
      return true;
    } catch (err: any) {
      console.error('Error downloading file:', err?.message);
      dispatch(setIsDownloadError(true));
      return false;
    }
  };
  const projectFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/file-status?projectId=${selectedProject}`;

  const { trigger: projectFileStatus, isMutating: _isLoadingProjectFileStatus } = useSWRMutation(
    projectFileStatusURL,
    (url) => fetcher(url),
    {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await dispatch(setErrorPostBulkUpload(res));
      },
    }
  );

  return {
    // Response data
    bulkUploadComms,
    bulkUploadStakeholder,
    bulkUploadChangeImpacts,
    uploadToStorageAccount,
    bulkUploadFileProcessing,
    stakeholderFileStatus,
    stakeholderbulkUploadFileProcessing,
    communicationbulkUploadFileProcessing,
    bulkUploadStakeholderV2,
    bulkUploadCommunicationV2,
    downloadCommunicationErrorFile,
    communicationFileStatus,
    fileStatus,
    downloadErrorFile,
    downloadStakeholderErrorFile,
    updateFileStatus,
    projectFileStatus,
    ciDataValidation,

    // template fetchers
    fetchTemplates,

    // Loading states
    isLoadingUploadDownload,
    isLoadingPreviousUploadList,

    // Error states
    errorUploadDownloadData,
    errorPreviousDownloadData,
    errorStakeholderTemplate,
    errorCommunicationTemplate,
    errorChangeImpactsTemplate,
    errorPostBulkUpload,

    // Response data
    uploadDownloadData,
    previousDownloadData,
    progress,
    duration,

    // Event handlers
    handleExcelDownload,
    downloadPreviousFile,
    // handleBulkUploadAndFetchPrevious,
    previousUploadList,
    bulkUploadDownloadData,
  };
};

export default useBulkUpload;
