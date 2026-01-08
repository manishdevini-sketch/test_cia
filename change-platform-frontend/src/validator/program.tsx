// zod
import { z } from 'zod';

// constants
import { Status } from 'src/constants/projects';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';
import { MegaMenuProjectArraySchema } from 'src/validator/project';

export const ProgramInsightLabelSchema = z
  .object({
    id: z.string().optional().nullable(),
    name: z.string(),
    projectId: z.string().optional().nullable(),
  })
  .nullable();

export const ProgramInsightSchema = z.object({
  mostImpactedShgData: ProgramInsightLabelSchema,
  highestCICurrMonth: ProgramInsightLabelSchema,
  level03NeedsAttention: ProgramInsightLabelSchema,
});

const MilestoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  eventDate: z.string().transform(formatDateWithMilliseconds),
});

const PhaseSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  startDate: z.string().transform(formatDateWithMilliseconds),
  endDate: z.string().transform(formatDateWithMilliseconds),
  milestones: z.array(MilestoneSchema).nullable(),
});

export const ProgramDetailSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  sponsor: z.string().nullable(),
  leads: z.string().nullable(),
  programType: z.string().nullable(),
  clientId: z.string(),
  phases: z.array(PhaseSchema).nullable(),
});

// Filter out the programs that are invalid and keep those that are valid
export const ProgramArraySchema = z.preprocess((programs) => {
  // Ensure input is an array
  if (Array.isArray(programs)) {
    // Filter out invalid programs
    return programs.filter((program) => {
      try {
        ProgramDetailSchema.parse(program);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ProgramDetailSchema));

export const ProgramOverviewSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  modifiedOn: z.string(),
  status: z.nativeEnum(Status),
  percentCompleted: z.number().int(),
  riskLevel: z.enum(['Low', 'Medium', 'High', '']).optional().nullable(),
  ciCount: z.number().int(),
  commsCount: z.number().int(),
  sgCount: z.number().int(),
});

export const ProgramOverviewArraySchema = z.preprocess((programsOverview) => {
  // Ensure input is an array
  if (Array.isArray(programsOverview)) {
    // Filter out invalid programs
    return programsOverview.filter((programOverview) => {
      try {
        ProgramOverviewSchema.parse(programOverview);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ProgramOverviewSchema));

export const MegaMenuProgramSchema = ProgramOverviewSchema.extend({
  createdOn: z.string(),
  totalProject: z.number(),
  projects: MegaMenuProjectArraySchema.nullable(),
  description: z.string().nullish(),
});

export const MegaMenuProgramArraySchema = z.preprocess((megaMenuPrograms) => {
  // Ensure input is an array
  if (Array.isArray(megaMenuPrograms)) {
    // Filter out invalid programs
    return megaMenuPrograms.filter((megaMenuProgram) => {
      try {
        MegaMenuProgramSchema.parse(megaMenuProgram);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(MegaMenuProgramSchema));

const Milestones = z.object({
  id: z.string(),
  name: z.string(),
  eventDate: z.string(),
});

const Phases = z.object({
  id: z.string(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  milestones: z.array(Milestones).optional().nullable(),
});

export const ProgramSchema = z.object({
  title: z.string(),
  description: z.string(),
  sponsor: z.string(),
  leads: z.string(),
  programType: z.string(),
  clientId: z.string(),
  phases: z.array(Phases),
});

export type ProgramData = z.infer<typeof ProgramSchema>;
export type ProgramDetailData = z.infer<typeof ProgramDetailSchema>;
export type ProgramOverview = z.infer<typeof ProgramOverviewSchema>;
export type ProgramOverviewArray = z.infer<typeof ProgramOverviewArraySchema>;
export type ProgramInsight = z.infer<typeof ProgramInsightSchema>;
export type MegaMenuProgramArray = z.infer<typeof MegaMenuProgramArraySchema>;
export type MegaMenuProgram = z.infer<typeof MegaMenuProgramSchema>;
