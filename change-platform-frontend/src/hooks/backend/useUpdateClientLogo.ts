/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-console */
// src/hooks/useUpdateClientLogo.ts
import { useState } from 'react';
import config from '@/config';
import { PATH_API } from 'src/routes/paths';
import useSWRMutation from 'swr/mutation';
import postRequest from 'src/utils/postRequest';
import fetcher from 'src/utils/fetcher';

// hooks
import useAuth from 'src/hooks/useAuth';
import { useDispatch } from 'react-redux';
import { setLogoUrl } from 'src/redux/slices/common';

const useUpdateClientLogo = () => {
  const [error, setError] = useState<string | null>(null);
  const { enterpriseUserAccount } = useAuth();
  const [loadingProgress, setLoadingProgress] = useState<boolean>(false);
  const [uploadIconSuccess, setUploadIconSuccess] = useState<boolean>(false);
  const dispatch = useDispatch();
  // SWR mutation for file upload
  const { trigger: uploadLogoTrigger, isMutating: isUploadingLogo } = useSWRMutation(
    `${config.ssoBaseUrl}/api/logo-upload`, // API for file upload
    postRequest, // Custom POST request handler for file upload
    {
      onError: (res) => {
        setError(res.error?.toString() || 'Error uploading logo');
        console.error('Error uploading logo:', res.error?.toString());
      },
    }
  );

  // Use useSWRMutation to handle the POST request
  const { trigger: updateClientLogoTrigger, isMutating: isLoadingUpdateClientLogo } =
    useSWRMutation(
      `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/update-client`, // API endpoint
      postRequest, // Custom POST request handler
      {
        onError: (res) => {
          setError(res.error?.toString() || 'Error updating client logo');
        },
      }
    );

  const uploadLogo = async (file: File, fileData) => {
    setError(null);
    setLoadingProgress(true);
    setUploadIconSuccess(false);

    try {
      const fileName = file.name; // Get file name

      const uploadResult = await uploadLogoTrigger({
        file: fileName,
        containerName: 'client-logo',
        author: enterpriseUserAccount?.enterpriseId,
        fileData, // User ID
      });

      if (uploadResult) {
        setLoadingProgress(false);
        setUploadIconSuccess(true);
        return uploadResult; // Return the result if upload is successful
      }
      setError('Failed to upload logo');
      setLoadingProgress(false);
      setUploadIconSuccess(false);
      return null;
    } catch (error) {
      setError('An error occurred while uploading the logo');
      setLoadingProgress(false);
      setUploadIconSuccess(false);
      return null;
    }
  };

  const updateClientLogo = async (clientId: string, logo: string) => {
    setError(null);
    // const fileName = file.name;
    try {
      const updateResult = await updateClientLogoTrigger({
        logo,
        clientId,
      });

      if (updateResult) {
        return updateResult; // Return the result if update is successful
      }
      setError('Failed to update client logo');
      return null;
    } catch (error) {
      setError('An error occurred while updating the client logo');
      return null;
    }
  };

  const fetchLogo = async (fileName: string): Promise<void> => {
    setError(null); // Reset error before fetching the logo
    try {
      // Make the GET request to the '/api/logo-fetch' endpoint
      const response = await fetcher(`${config.ssoBaseUrl}/api/logo-fetch?logo=${fileName}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response && response.logoUrl) {
        dispatch(setLogoUrl(response.logoUrl)); // store logo in redux
      } else {
        throw new Error('Logo URL not found');
      }
    } catch (error: any) {
      console.error('Error fetching logo:', error.message);
      setError(error.message || 'Failed to fetch logo');
    }
  };

  return {
    isUploadingLogo,
    error,
    fetchLogo,
    uploadLogo,
    updateClientLogo,
    loadingProgress,
    uploadIconSuccess,
    setUploadIconSuccess,
  };
};

export default useUpdateClientLogo;
