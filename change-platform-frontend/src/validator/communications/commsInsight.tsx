import { z } from 'zod';

const CommunicationDataScheme = z.object({
  communicationId: z.string(),
  commsId: z.string(),
  title: z.string(),
  ciCount: z.number().optional().nullable(),
  contentType: z.string().optional().nullable(),
  days: z.number(),
  empRange: z.string(),
  endDate: z.string().nullable(),
  projectId: z.string(),
  projectName: z.string(),
  stakeholderCount: z.number(),
  startDate: z.string(), // ISO date string
});

const CommunicationSchema = z.object({
  communicationCount: z.number().int(),
  data: z.array(CommunicationDataScheme),
});

export const CommsInsightSchema = z.object({
  delayedCommunication: CommunicationSchema.nullable().optional(),
  upcomingCommunication: CommunicationSchema.nullable().optional(),
  completedCommunication: CommunicationSchema.nullable().optional(),
});

export type CommsInsight = z.infer<typeof CommsInsightSchema>;
