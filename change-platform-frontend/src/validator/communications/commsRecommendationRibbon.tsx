import { z } from 'zod';

export const CommsRecommendationRibbonScheme = z.object({
  communicationRecommendationRibbonId: z.string(),
  title: z.string(),
  description: z.string(),
  whyUseIt: z.string(),
  link: z.string().nullable().optional(),
});

export const CommsRecommendationRibbonArraySchema = z.array(CommsRecommendationRibbonScheme);

export type CommsRecommendationRibbon = z.infer<typeof CommsRecommendationRibbonScheme>;
export type CommsRecommendationRibbonArray = z.infer<typeof CommsRecommendationRibbonArraySchema>;
