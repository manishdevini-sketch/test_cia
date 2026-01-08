import configuration from '@/config';

export const UploadConstants = {
  ADMIN_UPLOAD_DROP_NOTE: 'Drop Files Here',
  DONTCLOSE: "Don't close this window",
  ADMIN_UPLOAD_BTN: 'Upload',
  ADMIN_UPLOADING_BTN: 'Uploading...',
  ADMIN_UPLOAD_SUCCESS: (fileName?: string) =>
    fileName ? (
      // eslint-disable-next-line react/no-unescaped-entities
      <>File "{<strong style={{ fontWeight: 500 }}>{fileName}</strong>}" uploaded successfully</>
    ) : (
      'File uploaded successfully'
    ),
  ADMIN_UPLOAD_FILENAME: (fileName?: string) => (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>{<strong style={{ fontWeight: 500 }}>{fileName}</strong>}</>
  ),
  ADMIN_PROCESSING: () => (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>
      {
        <strong style={{ fontWeight: 500 }}>
          {
            'Your file is being processed in the background. Feel free to navigate away; you’ll be notified when the upload is complete.'
          }
        </strong>
      }
    </>
  ),
  ADMIN_UPLOAD_ERROR: (errNo: number, total: number) =>
    `Could not upload ${errNo} of ${total} rows`,
  ADMIN_UPLOAD_ERROR_DESC: 'to correct the fail uploads ',
  ADMIN_NO_FILE_UPLOAD_ERROR_MESSAGE: 'Please select the file to Upload',
  ADMIN_UPLOAD_FOUND_ERRORS: (errNo: number, fileName: string) => (
    <>
      We found {errNo} {errNo === 1 ? 'error' : 'errors'} in &quot;{fileName}&quot; file,
      <br />
      to fix the {errNo === 1 ? 'error' : 'errors'} <strong>Click here</strong> or{' '}
      <strong>Upload new file.</strong>
    </>
  ),
  ADMIN_UPLOAD_VIEW_ITEMS: 'View items',
  ADMIN_UPLOAD_UPLOAD_NEW_FILE: 'Upload new file',
  ADMIN_DOWNLOAD_ERROR_LOG: 'Download Error Log',
  ADMIN_UPLOAD_MAX_FILE_SIZE: Number(configuration.fileSizeLimit), // 10 MB
  ADMIN_UPLOAD_MAX_FILE_SIZE_ERROR_MSG:
    'File size is too large. Please select one 10 MB or smaller.',
  UPLOAD_SUMMARY_SIZE_ERROR_MSG:
    'Maximum file size exceeded \n Please select the file within 100MB',
  UPLOAD_SUMMARY_GENERIC_ERROR_MSG:
    'File upload failed \n Please check your internet connection or try uploading the file again',
  ADMIN_UPLOAD_SUMMARY_ERROR: (recordsNo: number, errNo: number) => (
    <>
      Out of {Math.max(0, recordsNo)} {recordsNo === 1 ? 'record' : 'records'}, {errNo}{' '}
      {errNo === 1 ? 'Error' : 'Errors'} and {Math.max(0, recordsNo - errNo)}{' '}
      {Math.max(0, recordsNo - errNo) === 1 ? 'record' : 'records'} are uploaded successfully.
    </>
  ),
  ADMIN_UPLOAD_SEE_RESULTS: 'See results',
  ADMIN_UPLOADED_BTN: 'Uploaded',
  ADMIN_CONFIRM_UPLOAD_AND_SEE_RESULTS: 'Confirm upload and see results',
  CLIENT_LOGO_MAX_FILE_SIZE: 1 * 1024 * 1024, // 1 MB
  CLIENT_LOGO_ALLOWED_FILE_TYPES: ['png', 'jpeg', 'svg'],
  CLIENT_LOGO_VALIDATION_SUCCESS: 'File is valid. Please start upload.',
  ADMIN_UPLOAD_INVALID_FILE_ERROR_MSG: 'Invalid file type. Please upload a CSV file.',
};
