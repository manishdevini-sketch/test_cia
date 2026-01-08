// zod
import { z } from 'zod';

export const feedbackSchema = z.array(
  z.object({
    userFeedbackUId: z.string(),
    userFeedbackId: z.number(),
    userInfoUId: z.string(),
    clientUId: z.string(),
    review: z.number(),
    feedback: z.string().nullable(),
    rowStatusUId: z.string(),
    createdBy: z.string(),
    createdOn: z.string(),
    modifiedBy: z.string().nullable(),
    modifiedOn: z.string(),
  })
);

export const feedbackSchemaArray = z.array(feedbackSchema).nullable();

export type FeedBackData = z.infer<typeof feedbackSchemaArray>;
