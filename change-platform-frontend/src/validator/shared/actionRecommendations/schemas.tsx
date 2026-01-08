import { z } from 'zod';

export const ActionRecommendations = z.object({
  title: z.string(),
  cardsData: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      date: z.string(),
      description: z.string(),
      buttonText: z.string(),
      icon: z.string(),
      route: z.string(),
    })
  ),
});

export type TActionRecommendations = z.infer<typeof ActionRecommendations>;
