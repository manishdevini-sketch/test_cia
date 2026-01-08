import { z } from 'zod';

export const ChangeIntensity = z.object({
  title: z.string(),
  description: z.string(),
});

const ChangeMetricsCardData = z.object({
  id: z.string(),
  project: z.string(),
  title: z.string(),
  goal: z.string(),
  value: z.string(),
  status: z.string(),
  externallink: z.string(),
});

export const ChangeMetrics = z.object({
  title: z.string(),
  subtitle: z.string(),
  activeCardsData: z.array(ChangeMetricsCardData),
  allCardsData: z.array(ChangeMetricsCardData),
});

export const ExecutiveSummaryCard = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  icon: z.string().optional(),
  actionButtonTitle: z.string(),
});

export const ExecutiveSummary = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string(),
  progress: z.number().min(0).max(100),
  icon: z.string(),
  cardData: z.array(ExecutiveSummaryCard),
});

export type TChangeIntensity = z.infer<typeof ChangeIntensity>;
export type TChangeMetrics = z.infer<typeof ChangeMetrics>;
export type TExecutiveSummaryCard = z.infer<typeof ExecutiveSummaryCard>;
export type TExecutiveSummary = z.infer<typeof ExecutiveSummary>;
