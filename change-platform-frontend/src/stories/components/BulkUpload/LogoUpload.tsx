/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

// package
import { useDropzone } from 'react-dropzone';
// mui
import { Box, Grid, Stack, SxProps, Typography, alpha, useTheme, Alert } from '@mui/material';

// react
import { useEffect, useState } from 'react';

// components
import { DropzoneFile } from 'src/stories/components/BulkUpload/DropzoneFile';
import { FilledButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';
import { DropzoneStates, UploadConstants } from 'src/stories/components/BulkUpload';

// next
import { useRouter } from 'next/navigation';

// static data
import { manageDataDropzone } from 'src/_cmp_static';

// hooks
import useAuth from 'src/hooks/useAuth';

// Hook UpdateClientLogo
import useUpdateClientLogo from 'src/hooks/backend/useUpdateClientLogo';

export interface ILogoUpload {
  state?: DropzoneStates;
  file?: File[];
  loading: boolean;
  uploadCallback: (data: any[]) => void;
  bulkUploadSx?: SxProps;
  setUploadOverride?: (boolean) => void;
  projectId?: string;
}

export const LogoUpload = ({
  state: initialState,
  loading,
  bulkUploadSx,
  projectId,
}: ILogoUpload) => {
  const theme = useTheme();
  const router = useRouter();
  const { clientInfo } = useAuth();

  const [isUploadLoading, setIsUploadLoading] = useState(false);

  const [isDragFocused, setIsDragFocused] = useState(false);
  const [isDisable, setIsDisable] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [successMessageDrop, setSuccessMessageDrop] = useState<string>('');

  // Custom hooks
  const { updateClientLogo, uploadLogo, loadingProgress, setUploadIconSuccess, uploadIconSuccess } =
    useUpdateClientLogo();

  const handleLogoUpload = async () => {
    setIsDisable(true);
    setIsUploadLoading(true);
    if (!selectedFile) return; // Ensure there's a selected file

    try {
      const clientId = clientInfo?.clientId;
      const fileName = selectedFile.name; // Get the file name from the selected file

      if (clientId && fileName) {
        // Step 1: Call the uploadAndUpdateLogo function from useUpdateClientLogo hook
        const success = await updateClientLogo(clientId, fileName);

        if (success) {
          setSuccessMessage('Logo updated successfully');
          setSelectedFile(null); // Reset the selected file
          setIsUploadLoading(false);
          setSuccessMessageDrop('');
          setUploadIconSuccess(false);
        } else {
          setErrorMessage('Failed to update client logo');
          setIsDisable(false);
          setSelectedFile(null);
          setUploadIconSuccess(false);
        }
      } else {
        setErrorMessage('Client ID or file name not found.');
        setIsDisable(true);
        setSelectedFile(null);
        setIsUploadLoading(false);
        setUploadIconSuccess(false);
      }
    } catch (error) {
      setErrorMessage('An error occurred while uploading and updating the logo');
      setIsDisable(false);
      setIsUploadLoading(false);
    }
    setSelectedFile(null);
    setIsUploadLoading(false);
  };

  useEffect(() => {
    setIsUploadLoading(loading);
  }, [loading]);

  // Convert file to base64
  const convertFileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const onDrop = async (acceptedFiles: File[]) => {
    // Reset previous states
    setErrorMessage('');
    setSuccessMessage('');
    setSuccessMessageDrop('');
    setSelectedFile(null);
    setIsDisable(true);
    setUploadIconSuccess(false);

    const file = acceptedFiles[0];

    // Validate file size
    if (file.size > UploadConstants.CLIENT_LOGO_MAX_FILE_SIZE) {
      setErrorMessage(
        `File size exceeds the limit of ${
          UploadConstants.CLIENT_LOGO_MAX_FILE_SIZE / (1024 * 1024)
        } MB.`
      );
      setUploadIconSuccess(false);
      return;
    }

    // Validate file type
    const fileType = file.type.split('/');
    if (!UploadConstants.CLIENT_LOGO_ALLOWED_FILE_TYPES.includes(fileType[1])) {
      setErrorMessage(
        `Invalid file type. Allowed file types are: ${UploadConstants.CLIENT_LOGO_ALLOWED_FILE_TYPES.join(
          ', '
        )}`
      );
      setUploadIconSuccess(false);
      return;
    }

    setSelectedFile(file);

    try {
      // Convert file to base64
      const base64Data = await convertFileToBase64(file);
      const base64Content = base64Data.split(',')[1];

      const uploadResult = await uploadLogo(file, base64Content);

      if (uploadResult) {
        setSuccessMessageDrop(UploadConstants.CLIENT_LOGO_VALIDATION_SUCCESS);
        setIsDisable(false);
      } else {
        setErrorMessage('Failed to upload logo');
        setIsDisable(true); // Keep button disabled
      }
    } catch (error) {
      setErrorMessage('An error occurred during file upload');
      setIsDisable(true); // Keep button disabled
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
  });
  return (
    <Box sx={{ flexGrow: 2 }}>
      <Grid container rowSpacing={4}>
        <Grid item xs={12} sx={{ gridAutoRows: '1fr' }}>
          <Stack direction="column" rowGap={2}>
            {errorMessage && (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent="flex-start"
                sx={{
                  borderRadius: 1,
                  background: alpha(theme.palette.chart.red[8], 0.9),
                  padding: theme.spacing(1, 1.5),
                }}
              >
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
                  }}
                >
                  {errorMessage}
                </Typography>
              </Stack>
            )}
            {successMessage && (
              <Stack sx={{ width: '100%' }} spacing={2}>
                <Alert severity="success">{successMessage}</Alert>
              </Stack>
            )}
            <>
              <section>
                <div
                  {...getRootProps()}
                  style={{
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
                  }}
                >
                  <input {...getInputProps()} />
                  <DropzoneFile
                    file={selectedFile}
                    errorMessage={errorMessage}
                    successMessage={successMessageDrop}
                    dropzoneSx={bulkUploadSx}
                    loadingProgress={loadingProgress}
                    uploadIconSuccess={uploadIconSuccess}
                  />
                </div>
              </section>
            </>
          </Stack>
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
            <FilledButton
              onClick={handleLogoUpload}
              aria-label={manageDataDropzone.seeResultsAtText}
              size="small"
              disabled={isDisable === true}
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
              {isUploadLoading
                ? `${UploadConstants.ADMIN_UPLOADING_BTN}`
                : `${UploadConstants.ADMIN_UPLOAD_BTN}`}
            </FilledButton>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
