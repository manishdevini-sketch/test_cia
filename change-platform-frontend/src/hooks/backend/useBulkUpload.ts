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
  setErrorUploadData,
  setErrorUploadDownloadData,
  setUploadDownloadData,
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
  StakeholderTemplate,
  UploadDownloadArray,
  UploadDownloadData,
} from 'src/validator/bulk-upload';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import useAuth from 'src/hooks/useAuth';
import { getAccountName } from 'src/auth/msal';
import { dateString } from 'src/utils/formatTime';

const useBulkUpload = (selectedProgram: string, selectedProject: string, selectedTopic: string) => {
  const {
    uploadDownloadData,
    errorUploadDownloadData,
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
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setUploadDownloadData(uploadDownloadFallback));
  };

  const { trigger: bulkUploadDownloadData, isMutating: isLoadingUploadDownload } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v2/upload-download-details`,
    postRequest
  );

  useEffect(() => {
    (async () => {
      if (selectedTopic || isTemplateFetched) {
        try {
          const response = await bulkUploadDownloadData({
            type: selectedTopic,
            projectId: selectedProject,
          });
          if (response.success) {
            const uploadAndDownloadData: UploadDownloadData = response.data;
            handleSuccessfulApiResponse(
              uploadAndDownloadData,
              setUploadDownloadData,
              UploadDownloadArray,
              handleUploadDownloadError,
              dispatch
            );
          } else {
            dispatch(setUploadDownloadData(uploadDownloadFallback));
            setErrorUploadDownloadData('Validation failed');
          }
        } catch (error) {
          handleUploadDownloadError(error);
        } finally {
          setIsTemplateFetched(false);
        }
      }
    })();
  }, [selectedTopic, isTemplateFetched]);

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
      // eslint-disable-next-line no-console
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
      const projectName = getProjectName();
      if (projectName === '' || selectedTopic === '') {
        return;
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

      document.body.appendChild(link);
      link.click();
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
  const bulkUploadChangeImpactUrl = `${config.apiBaseUrl}${PATH_API.backendCI}/v1/file-upload`;
  const { trigger: bulkUploadFileProcessing, isMutating: _isLoadingBulkUploadChangeImpact } =
    useSWRMutation(bulkUploadChangeImpactUrl, postRequest, {
      onSuccess: async () => {
        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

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
  const bulkUploadStakeholdernewUrl = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v3/bulk-upload`;
  const { trigger: bulkUploadStakeholderV2, isMutating: _isLoadingBulkUploadNewStakeholder } =
    useSWRMutation(bulkUploadStakeholdernewUrl, fileUploadPostRequest, {
      onSuccess: async (data) => {
        if (data?.data?.errorFileName !== null) {
          await stakeholderbulkUploadFileProcessing({
            fileProcessingDetailId: data?.data?.fileProcessingDetailId,
            projectId: data?.data?.projectId,
            clientId: data?.data?.clientId,
            status: 'Failed',
            errorFileName: data?.data?.errorFileName,
          });
        } else {
          await stakeholderbulkUploadFileProcessing({
            fileProcessingDetailId: data?.data?.fileProcessingDetailId,
            projectId: data?.data?.projectId,
            clientId: data?.data?.clientId,
            status: 'Completed',
          });
        }

        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await stakeholderbulkUploadFileProcessing({
          fileProcessingDetailId:
            res?.data?.fileProcessingDetailId ||
            res?.error?.fileProcessingDetailId ||
            bulkUploadStakeholderData.fileProcessingDetailId,
          projectId:
            res?.data?.projectId || res?.error?.projectId || bulkUploadStakeholderData.projectId,
          clientId:
            res?.data?.clientId || res?.error?.clientId || bulkUploadStakeholderData.clientId,
          status: 'Failed',
          errorFileName: res?.data?.errorFileName,
        });
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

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
    const errorFileDownloadURL = `${config.apiBaseUrl}${PATH_API.backendCI}/v1/error-download/template?fileProcessingDetailUId=${fileProcessingDetailUId}`;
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

  const bulkUploadCommunicationnewUrl = `${config.apiBaseUrl}${PATH_API.backendComms}/v3/bulk-upload`;
  const { trigger: bulkUploadCommunicationV2, isMutating: _isLoadingBulkUploadNewCommunication } =
    useSWRMutation(bulkUploadCommunicationnewUrl, fileUploadPostRequest, {
      onSuccess: async (data) => {
        if (data?.data?.errorFileName !== null) {
          await communicationbulkUploadFileProcessing({
            fileProcessingDetailId: data?.data?.fileProcessingDetailId,
            projectId: data?.data?.projectId,
            clientId: data?.data?.clientId,
            status: 'Failed',
            errorFileName: data?.data?.errorFileName,
          });
        } else {
          await communicationbulkUploadFileProcessing({
            fileProcessingDetailId: data?.data?.fileProcessingDetailId,
            projectId: data?.data?.projectId,
            clientId: data?.data?.clientId,
            status: 'Completed',
          });
        }

        await dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        await communicationbulkUploadFileProcessing({
          fileProcessingDetailId:
            res?.data?.fileProcessingDetailId ||
            res?.error?.fileProcessingDetailId ||
            bulkUploadCommData.fileProcessingDetailId,
          projectId: res?.data?.projectId || res?.error?.projectId || bulkUploadCommData.projectId,
          clientId: res?.data?.clientId || res?.error?.clientId || bulkUploadCommData.clientId,
          status: 'Failed',
          errorFileName: res?.data?.errorFileName,
        });
        dispatch(setErrorPostBulkUpload(res?.error || res?.data));
      },
    });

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

    // template fetchers
    fetchTemplates,

    // Loading states
    isLoadingUploadDownload,

    // Error states
    errorUploadDownloadData,
    errorStakeholderTemplate,
    errorCommunicationTemplate,
    errorChangeImpactsTemplate,
    errorPostBulkUpload,

    // Response data
    uploadDownloadData,
    progress,
    duration,

    // Event handlers
    handleExcelDownload,
  };
};

export default useBulkUpload;
