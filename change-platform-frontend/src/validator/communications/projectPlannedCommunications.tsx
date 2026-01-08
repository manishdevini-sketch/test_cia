import { z } from 'zod';

export const ProjectPlannedCommunicationSchema = z.object({
  plannedComms: z.number(),
  month: z.number(),
  actualComms: z.number(),
});

export const ProjectPlannedCommunicationsSchema = z.preprocess((plannedComms) => {
  if (Array.isArray(plannedComms)) {
    return plannedComms.filter((comms) => {
      try {
        ProjectPlannedCommunicationSchema.parse(comms);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ProjectPlannedCommunicationSchema));

export type ProjectPlannedCommunication = z.infer<typeof ProjectPlannedCommunicationSchema>;
export type ProjectPlannedCommunications = z.infer<typeof ProjectPlannedCommunicationsSchema>;
