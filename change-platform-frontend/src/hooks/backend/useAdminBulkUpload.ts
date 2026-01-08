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
} from 'src/redux/slices/bulkUpload';

// utils
import fetcher from 'src/utils/fetcher';
import { DurationCallback, ProgressCallback } from 'src/utils/postRequest';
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
  UserInfoTemplate,
} from 'src/validator/bulk-upload';

// hooks
import useAuth from 'src/hooks/useAuth';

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

  const templatePath = TemplatesMap?.[selectedAdminTemplate]?.path || '';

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
    } catch (error) {
      console.error(error);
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
      if (selectedAdminTemplate === '') {
        return;
      }
      const url = URL.createObjectURL(new Blob([data], { type: xlsmType }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${selectedAdminTemplate}_${clientInfo?.name}.xlsm`);
      document.body.appendChild(link);
      link.click();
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

  /** User Info Bulk Upload */
  const bulkUploadUserInfoUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/user/bulk-upload`;
  const { trigger: bulkUploadUserInfo, isMutating: _isLoadingBulkUploadUserInfo } = useSWRMutation(
    bulkUploadUserInfoUrl,
    fileUploadPostRequest,
    {
      onSuccess: async (res) => {
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        const errorToDispatch =
          !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(errorToDispatch));
      },
    }
  );

  /** Language Bulk Upload */
  const bulkUploadLanguageUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/languages/bulk-upload`;
  const { trigger: bulkUploadLanguage, isMutating: _isLoadingBulkUploadLanguage } = useSWRMutation(
    bulkUploadLanguageUrl,
    fileUploadPostRequest,
    {
      onSuccess: async (res) => {
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        const errorToDispatch =
          !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(errorToDispatch));
      },
    }
  );

  /** Locations Bulk Upload */
  const bulkUploadLocationsUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v2/locations/bulk-upload`;
  const { trigger: bulkUploadLocations, isMutating: _isLoadingBulkUploadLocations } =
    useSWRMutation(bulkUploadLocationsUrl, fileUploadPostRequest, {
      onSuccess: async (res) => {
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        const errorToDispatch =
          !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(errorToDispatch));
      },
    });

  /** Organization Bulk Upload */
  const bulkUploadOrganizationUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/organization/bulk-upload`;
  const { trigger: bulkUploadOrganization, isMutating: _isLoadingBulkUploadOrganization } =
    useSWRMutation(bulkUploadOrganizationUrl, fileUploadPostRequest, {
      onSuccess: async (res) => {
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        const errorToDispatch =
          !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(errorToDispatch));
      },
    });

  /** Business Process Hierarchy Bulk Upload */
  const bulkUploadBusinessHierarchyUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/business-process-hierarchy/bulk-upload`;
  const {
    trigger: bulkUploadBusinessHierarchy,
    isMutating: _isLoadingBulkUploadBusinessHierarchy,
  } = useSWRMutation(bulkUploadBusinessHierarchyUrl, fileUploadPostRequest, {
    onSuccess: async (res) => {
      if (res?.success) {
        const bulkSummary = safelyDestructureBulkUploadResponse(res);
        dispatch(setBulkUploadSummary(bulkSummary));
      }
      dispatch(setErrorPostBulkUpload(null));
    },
    onError: (res) => {
      const errorToDispatch =
        !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
      if (!res?.success) {
        const bulkSummary = safelyDestructureBulkUploadResponse(res);
        dispatch(setBulkUploadSummary(bulkSummary));
      }
      dispatch(setErrorPostBulkUpload(errorToDispatch));
    },
  });

  /** Client Consent Bulk Upload */
  const bulkUploadClientConsentUrl = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/client-consent/bulk-upload`;
  const { trigger: bulkUploadClientConsent, isMutating: _isLoadingBulkUploadClientConsent } =
    useSWRMutation(bulkUploadClientConsentUrl, fileUploadPostRequest, {
      onSuccess: async (res) => {
        if (res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(null));
      },
      onError: (res) => {
        const errorToDispatch =
          !res?.success && res?.error?.endsWith('.xlsm') ? null : res?.error || null;
        if (!res?.success) {
          const bulkSummary = safelyDestructureBulkUploadResponse(res);
          dispatch(setBulkUploadSummary(bulkSummary));
        }
        dispatch(setErrorPostBulkUpload(errorToDispatch));
      },
    });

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

    // template fetchers
    fetchTemplates,

    // Response data
    uploadDownloadData,
    adminProgress,
    adminDuration,

    // Event handlers
    handleExcelDownload,
  };
};

export default useAdminBulkUpload;
