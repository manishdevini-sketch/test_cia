// hooks/useUploadLogo.ts
import { useState } from 'react';
import { BlobServiceClient } from '@azure/storage-blob';
import appConfig from '@/config'; // Import your config file for blob URL

export const useUploadLogo = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const uploadLogoToBlob = async (
    file: File,
    containerName: string = 'client-logo' // Default to 'client-logo' container
  ): Promise<{ fileUrl?: string; error?: string }> => {
    if (!file) {
      throw new Error('No file provided');
    }

    const fileName = file.name;
    const blobServiceClient = new BlobServiceClient(
      `${appConfig.logoURL}?${process.env.SASTOKEN}` // URL with SAS token
    );
    const containerClient = blobServiceClient.getContainerClient(containerName);

    try {
      setIsUploading(true);
      setErrorMessage('');
      setSuccessMessage('');

      // Ensure the container exists
      const containerExists = await containerClient.exists();
      if (!containerExists) {
        await containerClient.create();
      }

      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      // Upload the file to the blob
      const uploadBlobResponse = await blockBlobClient.uploadData(file, {
        blobHTTPHeaders: { blobContentType: file.type },
      });

      // Return the URL of the uploaded file
      const uploadedFileUrl = blockBlobClient.url;
      setSuccessMessage('File uploaded successfully');
      return { fileUrl: uploadedFileUrl };
    } catch (error) {
      setErrorMessage('File upload failed');
      return { error: error.message };
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadLogoToBlob, isUploading, successMessage, errorMessage };
};
