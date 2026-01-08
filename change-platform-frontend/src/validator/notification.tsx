import { z } from 'zod';

export const NotificationStatusSchema = z
  .object({
    name: z.string(),
    emailId: z.string(),
    fileProcessingDetailId: z.string(),
    projectId: z.string(),
    topic: z.string(),
    status: z.string(),
    createdBy: z.string(),
    modifiedOn: z.string().nullable(),
  })
  .nullable();

export const NotificationUpdateSchema = z.object({
  message: z.string(),
});

export type NotificationStatus = z.infer<typeof NotificationStatusSchema>;
export type NotificationUpdate = z.infer<typeof NotificationUpdateSchema>;
