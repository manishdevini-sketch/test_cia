// zod
import { z } from 'zod';

export const clientLabelSchema = z.object({
  location1: z.string(),
  location2: z.string(),
  location3: z.string(),
  level01: z.string(),
  level02: z.string(),
  level03: z.string(),
  level04: z.string(),
  processLevel1: z.string(),
  processLevel2: z.string(),
  processLevel3: z.string(),
});

export type ClientLabelData = z.infer<typeof clientLabelSchema>;
