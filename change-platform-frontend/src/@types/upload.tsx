import { TDateISO } from 'src/@types/ISOstring';

export enum UploadTypes {
  Stakeholder = 'stakeholder',
  ChangeImpact = 'change-impact',
}

export interface PreviousUploadsColumnNames {
  id: string;
  fileName: string;
  uploadedOn: string;
  uploadedBy: string;
  recordsCount: string;
  status: string;
}

export interface UploadTableRow {
  id: string;
  fileName?: string;
  uploadedOn?: TDateISO | string;
  uploadedBy?: string;
  recordsCount?: string;
  status?: string;
}

export type PreviousUploadsState = {
  activeColumns: string[];
  allCleanColumnNamesMapping: PreviousUploadsColumnNames;
  selectableColumns: string[];
};

export enum UploadStatus {
  Failed = 'Upload Failed',
  Success = 'Uploaded Successfully',
}
