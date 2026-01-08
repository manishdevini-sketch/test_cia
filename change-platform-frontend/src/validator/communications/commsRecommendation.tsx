import { z } from 'zod';

export const CommsRecommendationSchema = z.object({
  projectId: z.string(),
  level04Id: z.string(),
  level04Groups: z.string(),
  averageCIScore: z.number(),
  locationIds: z.string(),
});

export const CommsRecommendationArraySchema = z.array(CommsRecommendationSchema).nullable();

export type CommsRecommendation = z.infer<typeof CommsRecommendationSchema>;
export type CommsRecommendationArray = z.infer<typeof CommsRecommendationArraySchema>;
