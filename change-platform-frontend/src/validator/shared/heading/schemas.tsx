import { z } from 'zod';

export const Heading = z.object({
  title: z.string(),
  logo: z.string(),
  description: z.string(),
});

export type THeading = z.infer<typeof Heading>;
