/* eslint-disable no-console */

'use client';

// react
import { useCallback, useState } from 'react';

// packages
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TemplatesMap } from 'src/contexts/BulkUploadModalContext';
import { TRootState } from 'src/redux/rootReducer';
import {
  setBulkUploadSummary,
  setErrorPostBulkUpload,
  setErrorUploadData,
  setErrorUploadDownloadData,
  setIsExportError,
  setUploadDownloadData,
  setUploadErrorMsg,
} from 'src/redux/slices/bulkUpload';

// utils
import fetcher from 'src/utils/fetcher';
import postRequest, { DurationCallback, ProgressCallback } from 'src/utils/postRequest';
import fileUploadPostRequest from 'src/utils/fileUploadPostRequest';
import { safelyDestructureBulkUploadResponse } from 'src/utils/safelyDestructure';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// validator
import {
  BusinessProcessHierarchyTemplate,
  ClientConsentTemplate,
  LanguageTemplate,
  LocationsTemplate,
  OrganizationTemplate,
  UploadDownloadArray,
  UploadDownloadData,
  UserInfoTemplate,
} from 'src/validator/bulk-upload';

// hooks
import useAuth from 'src/hooks/useAuth';
import { postFetcher } from 'src/utils/postFetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { uploadDownloadFallback } from 'src/fallback/cmp/bulkUpload';
import useSWR from 'swr';

const useAdminBulkUpload = (selectedAdminTemplate: string) => {
  const { uploadDownloadData, fileName, fileData } = useSelector(
    (state: TRootState) => state.bulkUpload
  );
  const dispatch = useDispatch();
  const { enterpriseUserAccount, clientInfo } = useAuth();

  const [adminProgress, setAdminProgress] = useState<number>(0);
  const [adminDuration, setAdminDuration] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const clientUId = clientInfo?.clientId;
  const xlsmType = 'application/vnd.ms-excel.sheet.macroEnabled.12';

  const [isTemplateFetched, setIsTemplateFetched] = useState<boolean>(false);

  const templatePath = TemplatesMap[selectedAdminTemplate]?.path || '';

  const fetchTemplates = async () => {
    if (!(selectedAdminTemplate && clientUId)) {
      return null;
    }
    const templateApi = `${config.apiBaseUrl}${PATH_API.backendAdmin}/${templatePath}?clientId=${clientUId}&queryType=excel`;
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
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Bulk Upload Template Download
  const handleExcelDownload = useCallback(
    async (
      data:
        | UserInfoTemplate
        | LanguageTemplate
        | LocationsTemplate
        | OrganizationTemplate
        | BusinessProcessHierarchyTemplate
        | ClientConsentTemplate
    ) => {
      try {
        if (selectedAdminTemplate === '' || !data) {
          dispatch(setIsExportError(true));
          return;
        }
        const url = URL.createObjectURL(new Blob([data], { type: xlsmType }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${selectedAdminTemplate}_${clientInfo?.name}.xlsm`);
        document.body.appendChild(link);
        link.click();
      } catch {
        dispatch(setIsExportError(true));
      }
    },
    [selectedAdminTemplate]
  );

  /** Bulk Upload API */
  const handleProgress: ProgressCallback = (progressValue) => {
    setAdminProgress(progressValue);
  };
  const handleDuration: DurationCallback = (durationValue) => {
    setAdminDuration(durationValue);
  };
  const fileUploadApi = `${config.ssoBaseUrl}/api/file-upload`;
  const { trigger: uploadToStorageAccountAdmin } = useSWRMutation(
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

  const fileUploadURL = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/file-upload`;
  const { trigger: fileUploadAPI, isMutating: _isLoadingFileUpload } = useSWRMutation(
    fileUploadURL,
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

  const updateFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/file-status-update`;
  const { trigger: updateFileStatusAdmin, isMutating: _isLoadingUpdateFileStatus } = useSWRMutation(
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

  const adminFileStatusURL = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/file-upload-status?clientId=${clientUId}&topic=${selectedAdminTemplate}`;

  const { trigger: adminFileStatus, isMutating: _isLoadingAdminFileStatus } = useSWRMutation(
    adminFileStatusURL,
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

  /** User Info Bulk Upload */
  let userPayload: { clientId?: string; fileName: string; fileProcessingDetailId: string } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadUserInfoUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/user/bulk-upload`;
  const { trigger: bulkUploadUserInfo, isMutating: _isLoadingBulkUploadUserInfo } = useSWRMutation(
    bulkUploadUserInfoUrl,
    (url, { arg }: { arg: typeof userPayload }) => {
      userPayload = arg;
      return fileUploadPostRequest(url, { arg });
    },
    {
      onSuccess: async (res) => {
        if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || userPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || userPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'USER',
          });
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        } else {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || userPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || userPayload?.clientId || clientUId,
            status: 'Completed',
            topic: 'USER',
          });
          dispatch(setUploadErrorMsg([]));
        }
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        await fileUploadAPI({
          adminFileProcessingDetailId:
            res?.data?.fileProcessingDetailId || userPayload?.fileProcessingDetailId,
          clientId: res?.data?.clientId || userPayload?.clientId || clientUId,
          status: 'Failed',
          errorFileName: res?.data?.errorFileName,
          topic: 'USER',
        });
        dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
      },
    }
  );

  /** Language Bulk Upload */
  let languagePayload: { clientId?: string; fileName: string; fileProcessingDetailId: string } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadLanguageUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/languages/bulk-upload`;
  const { trigger: bulkUploadLanguage, isMutating: _isLoadingBulkUploadLanguage } = useSWRMutation(
    bulkUploadLanguageUrl,
    (url, { arg }: { arg: typeof languagePayload }) => {
      languagePayload = arg;
      return fileUploadPostRequest(url, { arg });
    },
    {
      onSuccess: async (res) => {
        if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || languagePayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || languagePayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'LANGUAGE',
          });
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        } else {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || languagePayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || languagePayload?.clientId || clientUId,
            status: 'Completed',
            topic: 'LANGUAGE',
          });
          dispatch(setUploadErrorMsg([]));
        }
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        // const errorToDispatch =
        //   !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        await fileUploadAPI({
          adminFileProcessingDetailId:
            res?.data?.fileProcessingDetailId || languagePayload?.fileProcessingDetailId,
          clientId: res?.data?.clientId || languagePayload?.clientId || clientUId,
          status: 'Failed',
          errorFileName: res?.data?.errorFileName,
          topic: 'LANGUAGE',
        });
        dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
      },
    }
  );

  /** Locations Bulk Upload */
  let locPayload: { clientId?: string; fileName: string; fileProcessingDetailId: string } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadLocationsUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v2/locations/bulk-upload`;
  const { trigger: bulkUploadLocations, isMutating: _isLoadingBulkUploadLocations } =
    useSWRMutation(
      bulkUploadLocationsUrl,
      (url, { arg }: { arg: typeof locPayload }) => {
        locPayload = arg;
        return fileUploadPostRequest(url, { arg });
      },
      {
        onSuccess: async (res) => {
          if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || locPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || locPayload?.clientId || clientUId,
              status: 'Failed',
              errorFileName: res?.data?.errorFileName,
              topic: 'LOCATION',
            });
            dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
          } else {
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || locPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || locPayload?.clientId || clientUId,
              status: 'Completed',
              topic: 'LOCATION',
            });
            dispatch(setUploadErrorMsg([]));
          }
          if (res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          dispatch(setErrorPostBulkUpload(null));
        },
        onError: async (res) => {
          // const errorToDispatch =
          //   !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
          if (!res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || locPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || locPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'LOCATION',
          });
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
          dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
        },
      }
    );

  /** Organization Bulk Upload */
  let orgPayload: { clientId?: string; fileName: string; fileProcessingDetailId: string } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadOrganizationUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/organization/bulk-upload`;
  const { trigger: bulkUploadOrganization, isMutating: _isLoadingBulkUploadOrganization } =
    useSWRMutation(
      bulkUploadOrganizationUrl,
      (url, { arg }: { arg: typeof orgPayload }) => {
        orgPayload = arg;
        return fileUploadPostRequest(url, { arg });
      },
      {
        onSuccess: async (res) => {
          if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || orgPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || orgPayload?.clientId || clientUId,
              status: 'Failed',
              errorFileName: res?.data?.errorFileName,
              topic: 'ORGANIZATION',
            });
            dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
          } else {
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || orgPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || orgPayload?.clientId || clientUId,
              status: 'Completed',
              topic: 'ORGANIZATION',
            });
            dispatch(setUploadErrorMsg([]));
          }
          if (res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          dispatch(setErrorPostBulkUpload(null));
        },
        onError: async (res) => {
          if (!res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || orgPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || orgPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'ORGANIZATION',
          });
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
          dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
        },
      }
    );

  /** Business Process Hierarchy Bulk Upload */
  let bphPayload: { clientId?: string; fileName: string; fileProcessingDetailId: string } = {
    clientId: '',
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadBusinessHierarchyUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/business-process-hierarchy/bulk-upload`;
  const {
    trigger: bulkUploadBusinessHierarchy,
    isMutating: _isLoadingBulkUploadBusinessHierarchy,
  } = useSWRMutation(
    bulkUploadBusinessHierarchyUrl,
    (url, { arg }: { arg: typeof bphPayload }) => {
      bphPayload = arg;
      return fileUploadPostRequest(url, { arg });
    },
    {
      onSuccess: async (res) => {
        if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || bphPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || bphPayload?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'BUSINESSPROCESSHIERARCHY',
          });
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        } else {
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || bphPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || bphPayload?.clientId || clientUId,
            status: 'Completed',
            topic: 'BUSINESSPROCESSHIERARCHY',
          });
          dispatch(setUploadErrorMsg([]));
        }
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: async (res) => {
        // const errorToDispatch =
        //   !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        await fileUploadAPI({
          adminFileProcessingDetailId:
            res?.data?.fileProcessingDetailId || bphPayload?.fileProcessingDetailId,
          clientId: res?.data?.clientId || bphPayload?.clientId || clientUId,
          status: 'Failed',
          errorFileName: res?.data?.errorFileName,
          topic: 'BUSINESSPROCESSHIERARCHY',
        });
        dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
        dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
      },
    }
  );

  /** Client Consent Bulk Upload */
  let clientConcentPayload: { fileName: string; fileProcessingDetailId: string } = {
    fileName: '',
    fileProcessingDetailId: '',
  };
  const bulkUploadClientConsentUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/client-consent/bulk-upload`;
  const { trigger: bulkUploadClientConsent, isMutating: _isLoadingBulkUploadClientConsent } =
    useSWRMutation(
      bulkUploadClientConsentUrl,
      (url, { arg }: { arg: typeof clientConcentPayload }) => {
        clientConcentPayload = arg;
        return fileUploadPostRequest(url, { arg });
      },
      {
        onSuccess: async (res) => {
          if (res?.data?.errorFileName && res?.data?.errorFileName !== null) {
            dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || clientConcentPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || clientUId,
              status: 'Failed',
              errorFileName: res?.data?.errorFileName,
              topic: 'CLIENTCONSENT',
            });
          } else {
            dispatch(setUploadErrorMsg([]));
            await fileUploadAPI({
              adminFileProcessingDetailId:
                res?.data?.fileProcessingDetailId || clientConcentPayload?.fileProcessingDetailId,
              clientId: res?.data?.clientId || clientUId,
              status: 'Completed',
              topic: 'CLIENTCONSENT',
            });
          }
          if (res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          dispatch(setErrorPostBulkUpload(null));
        },
        onError: async (res) => {
          // const errorToDispatch =
          //   !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
          if (!res?.success) {
            const bulkSummary = safelyDestructureBulkUploadResponse(res);
            dispatch(setBulkUploadSummary(bulkSummary));
          }
          dispatch(setUploadErrorMsg(res?.data?.error || res?.error || []));
          await fileUploadAPI({
            adminFileProcessingDetailId:
              res?.data?.fileProcessingDetailId || clientConcentPayload?.fileProcessingDetailId,
            clientId: res?.data?.clientId || clientUId,
            status: 'Failed',
            errorFileName: res?.data?.errorFileName,
            topic: 'CLIENTCONSENT',
          });
          dispatch(setErrorPostBulkUpload(res?.data?.error || res?.error || res?.data));
        },
      }
    );

  /** Client Logo Upload */
  const clientLogoUploadApi = `${config.ssoBaseUrl}/api/file-upload`;
  const { trigger: clientLogoUpload } = useSWRMutation(
    clientLogoUploadApi,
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

  const downloadFile = async (file: string): Promise<void> => {
    setError(null); // Reset error before downloading the file
    try {
      // Make the GET request to the '/api/file-download' endpoint
      const response = await fetch(`${config.ssoBaseUrl}/api/file-download?file=${file}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/octet-stream',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error downloading file:', err.message);
      setError(err.message || 'Failed to download file');
    }
  };

  const handleUploadDownloadError = (err) => {
    dispatch(
      setErrorUploadDownloadData(err?.message?.toString() || err?.toString() || 'Validation failed')
    );
    dispatch(setUploadDownloadData(uploadDownloadFallback));
  };

  const { mutate: bulkUploadDownloadData, isLoading: isLoadingUploadDownload } = useSWR(
    (selectedAdminTemplate &&
      selectedAdminTemplate?.length > 0 &&
      selectedAdminTemplate !== 'CLIENTLABEL') ||
      isTemplateFetched
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/upload-download-details`
      : null,
    () =>
      postFetcher(`${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/upload-download-details`, {
        type: selectedAdminTemplate,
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

  return {
    // Response data
    bulkUploadUserInfo,
    bulkUploadClientConsent,
    clientLogoUpload,
    bulkUploadLanguage,
    bulkUploadLocations,
    bulkUploadOrganization,
    bulkUploadBusinessHierarchy,
    uploadToStorageAccountAdmin,
    downloadFile,
    fileUploadAPI,
    updateFileStatusAdmin,
    adminFileStatus,

    // template fetchers
    fetchTemplates,
    bulkUploadDownloadData,
    isLoadingUploadDownload,

    // Response data
    uploadDownloadData,
    adminProgress,
    adminDuration,

    // Event handlers
    handleExcelDownload,
  };
};

export default useAdminBulkUpload;
