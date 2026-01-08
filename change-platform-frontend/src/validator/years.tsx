// zod
import { z } from 'zod';

export const YearsData = z.object({
  associatedCommunicationYears: z.array(z.number()).nullable(),
});

export type YearDataSchema = z.infer<typeof YearsData>;
