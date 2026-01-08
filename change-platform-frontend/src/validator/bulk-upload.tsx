import { z } from 'zod';

export const UploadDownloadSchema = z.object({
  type: z.string(),
  fileName: z.string().nullable(),
  lastModifiedBy: z.string(),
  lastModifiedOn: z.string(),
  status: z.string(),
  transactionType: z.string(),
  emailId: z.string().nullable(),
});

export const PreviousUploadListSchema = z.object({
  type: z.string(),
  fileName: z.string().nullable(),
  userName: z.string(),
  lastModifiedOn: z.string(),
  status: z.string(),
  transactionType: z.string(),
  emailId: z.string().nullable(),
});

export const PreviousUploadListArray = z.preprocess((download) => {
  if (Array.isArray(download)) {
    return download.filter((download) => {
      try {
        PreviousUploadListSchema.parse(download);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(PreviousUploadListSchema));

export const UploadDownloadArray = z.preprocess((download) => {
  if (Array.isArray(download)) {
    return download.filter((download) => {
      try {
        UploadDownloadSchema.parse(download);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(UploadDownloadSchema));

export type UploadDownloadData = z.infer<typeof UploadDownloadArray>;

export type PreviousUploadListData = z.infer<typeof PreviousUploadListArray>;

export const ChangeImpactsTemplateBlob = z.instanceof(Blob);

export type ChangeImpactsTemplate = z.infer<typeof ChangeImpactsTemplateBlob>;

export const StakeholderTemplateBlob = z.instanceof(Blob);

export type StakeholderTemplate = z.infer<typeof StakeholderTemplateBlob>;

export const CommunicationTemplateBlob = z.instanceof(Blob);

export type CommunicationTemplate = z.infer<typeof CommunicationTemplateBlob>;

export const UserInfoTemplateBlob = z.instanceof(Blob);

export type UserInfoTemplate = z.infer<typeof UserInfoTemplateBlob>;

export const LanguageTemplateBlob = z.instanceof(Blob);

export type LanguageTemplate = z.infer<typeof LanguageTemplateBlob>;

export const LocationsTemplateBlob = z.instanceof(Blob);

export type LocationsTemplate = z.infer<typeof LocationsTemplateBlob>;

export const OrganizationTemplateBlob = z.instanceof(Blob);

export type OrganizationTemplate = z.infer<typeof OrganizationTemplateBlob>;

export const ClientConsentTemplateBlob = z.instanceof(Blob);

export type ClientConsentTemplate = z.infer<typeof ClientConsentTemplateBlob>;

export const BusinessProcessHierarchyTemplateBlob = z.instanceof(Blob);

export type BusinessProcessHierarchyTemplate = z.infer<typeof BusinessProcessHierarchyTemplateBlob>;
