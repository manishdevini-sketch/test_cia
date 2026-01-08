import { z } from 'zod';

export const ProgramPlannedCommunicationSchema = z.object({
  plannedComms: z.number(),
  month: z.number(),
  actualComms: z.number(),
});

export const ProgramPlannedCommunicationsSchema = z.preprocess((plannedComms) => {
  if (Array.isArray(plannedComms)) {
    return plannedComms.filter((comms) => {
      try {
        ProgramPlannedCommunicationSchema.parse(comms);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ProgramPlannedCommunicationSchema));

export type ProgramPlannedCommunication = z.infer<typeof ProgramPlannedCommunicationSchema>;
export type ProgramPlannedCommunications = z.infer<typeof ProgramPlannedCommunicationsSchema>;
