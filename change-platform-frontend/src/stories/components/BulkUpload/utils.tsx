import { Dispatch, SetStateAction } from 'react';
import csv from 'csvtojson';

export type ValidationError = {
  filename: string;
  error: string;
  column: string;
  row: number;
};

export const formatBytes = (bytes: number, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`;
};

export const formatDuration = (seconds: number): string => {
  if (seconds <= 0) {
    return '0 seconds left';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds - hours * 3600) / 60);
  const remainingSeconds = seconds - hours * 3600 - minutes * 60;

  let result = '';

  if (hours > 0) {
    result += `${hours} hour${hours === 1 ? '' : 's'}`;
  }

  if (minutes > 0) {
    if (result) result += ', ';
    result += `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }

  if (remainingSeconds > 0) {
    if (result) result += ' and ';
    result += `${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'}`;
  }

  result += ' left';

  return result;
};

const validateFiles = async (
  files: File[],
  handleIsUpload: Dispatch<SetStateAction<boolean>>,
  handleValidationError: Dispatch<SetStateAction<ValidationError[] | null>>,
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
  >,
  handleIsUploadLoading: Dispatch<SetStateAction<boolean>>,
  handleUploadProgress?: Dispatch<SetStateAction<number>>
) => {
  try {
    handleIsUpload(true);
    handleIsUploadLoading(true);
    const validationPromises: Promise<
      | {
          validationError: ([] | ValidationError)[];
          jsonArray: any[];
        }
      | undefined
    >[] = [];
    const validationErrors: Array<ValidationError> | null = [];

    let completedFiles = 0;
    files.forEach((file) => {
      if (handleUploadProgress) {
        validationPromises.push(
          new Promise((resolve) => {
            const result = readAndValidate(
              file,
              handleIsUpload,
              handleValidationError,
              validationErrors
            );
            completedFiles += 1;
            const progress = (completedFiles / files.length) * 100;
            handleUploadProgress(progress);
            resolve(result);
          })
        );
      } else {
        validationPromises.push(
          readAndValidate(file, handleIsUpload, handleValidationError, validationErrors)
        );
      }
    });
    const data = await Promise.all(validationPromises);

    handleIsUploadLoading(false);
    return data;
  } catch (e) {
    console.log('error:', e);
  }
  return Promise.resolve([]);
};

// [Browsers only] A helper method used to convert a browser Blob into string.
async function blobToString(blob: Blob) {
  const fileReader = new FileReader();
  return new Promise((resolve, reject) => {
    fileReader.onloadend = (ev) => {
      resolve(ev?.target?.result);
    };
    fileReader.onerror = reject;
    fileReader.readAsText(blob);
  });
}

export const readAndValidateStakeholder = async (
  csvFile: File,
  handleIsUpload: Dispatch<SetStateAction<boolean>>,
  handleValidationError: Dispatch<SetStateAction<ValidationError[] | null>>,
  validationError: Array<ValidationError | []>
) => {
  // Note, this function has been reduced to a minimum. There is no sort of schema validation happening
  console.log('skipping validation');
  const csvString = await blobToString(csvFile);
  const jsonArray = (await csv().fromString(csvString as string)) ?? [];
  return { validationError, jsonArray };
};

export const validateImageResolution = (file: File): Promise<boolean> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event: ProgressEvent<FileReader>) => {
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        // Check if resolution is within allowed range
        if (width >= 250 && height >= 80 && width <= 500 && height <= 200) {
          resolve(true);
        } else {
          resolve(false);
        }
      };
      img.onerror = () => resolve(false);
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.onerror = () => resolve(false);
    reader.readAsDataURL(file);
  });
// reuse function from above to avoid boilerplate duplication
export const readAndValidateChangeImpact = readAndValidateStakeholder;

export default validateFiles;
