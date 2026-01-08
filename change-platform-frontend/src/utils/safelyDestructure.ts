export interface BulkUploadResponseData {
  totalRecords?: number;
  totalRecordToBeInserted?: number;
  totalRecordInserted?: number;
  totalFailedInserted?: number;
  totalRecordToBeDeactivated?: number;
  totalRecordDeactivated?: number;
  totalRecordFailedToDeactivate?: number;
  errorFileName?: string | null;
  error?: string[];
}

export interface BulkUploadResponse {
  success: boolean;
  data?: BulkUploadResponseData;
  error?: string | null;
}

export const safelyDestructureBulkUploadResponse = (
  response: BulkUploadResponse
): BulkUploadResponseData => {
  const data = response.data || {};
  return {
    totalRecords: (data.totalRecordToBeInserted ?? 0) + (data.totalRecordToBeDeactivated ?? 0),
    totalRecordToBeInserted: data.totalRecordToBeInserted ?? 0,
    totalRecordInserted: data.totalRecordInserted ?? 0,
    totalFailedInserted: data.totalFailedInserted ?? 0,
    totalRecordToBeDeactivated: data.totalRecordToBeDeactivated ?? 0,
    totalRecordDeactivated: data.totalRecordDeactivated ?? 0,
    totalRecordFailedToDeactivate: data.totalRecordFailedToDeactivate ?? 0,
    errorFileName: data.errorFileName ?? null,
    error: data.error ?? [],
  };
};
