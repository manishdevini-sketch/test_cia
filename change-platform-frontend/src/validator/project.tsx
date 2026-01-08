// zod
import { z } from 'zod';

// schema
import { Status } from 'src/constants/projects';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';

export const ProgramProjectInsightLabelSchema = z
  .object({
    id: z.string().optional().nullable(),
    name: z.string(),
  })
  .nullable();

export const ProjectInsightSchema = z.object({
  mostImpactedShgData: ProgramProjectInsightLabelSchema,
  highestCICurrMonth: ProgramProjectInsightLabelSchema,
  level04NeedsAttention: ProgramProjectInsightLabelSchema,
});

const PhaseSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  startDate: z.string().transform(formatDateWithMilliseconds),
  endDate: z.string().transform(formatDateWithMilliseconds),
  milestones: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string(),
        eventDate: z.string().transform(formatDateWithMilliseconds),
      })
    )
    .optional()
    .nullable(),
});

const WorkstreamSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  identityLead: z.string().optional().nullable(),
});

export const ProjectOverviewSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  modifiedOn: z.string(),
  status: z.nativeEnum(Status),
  percentCompleted: z.number().optional().nullable(),
  riskLevel: z.enum(['Low', 'Medium', 'High', '']).optional().nullable(),
});

export const MegaMenuProjectSchema = ProjectOverviewSchema.extend({
  createdOn: z.string(),
  ciCount: z.number().int(),
  commsCount: z.number().int(),
  sgCount: z.number().int(),
  description: z.string().nullish(),
});

export const ProjectSchema = z.object({
  title: z.string(),
  programId: z.string(),
  projectId: z.string(),
  description: z.string().nullable(),
  leads: z.string().nullable(),
  workstreams: z.array(WorkstreamSchema).nullable(),
  phases: z.array(PhaseSchema).nullable(),
  status: z.nativeEnum(Status).optional().nullable(),
});

export type ProjectInsight = z.infer<typeof ProjectInsightSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectOverview = z.infer<typeof ProjectOverviewSchema>;

// Filter out the Projects that are invalid and keep those that are valid
export const ProjectOverviewArraySchema = z.preprocess((projects) => {
  // Ensure input is an array
  if (Array.isArray(projects)) {
    // Filter out invalid projects
    return projects.filter((project) => {
      try {
        ProjectOverviewSchema.parse(project);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ProjectOverviewSchema));

export const MegaMenuProjectArraySchema = z.preprocess((megaMenuProjects) => {
  // Ensure input is an array
  if (Array.isArray(megaMenuProjects)) {
    // Filter out invalid projects
    return megaMenuProjects.filter((megaMenuProject) => {
      try {
        MegaMenuProjectSchema.parse(megaMenuProject);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(MegaMenuProjectSchema));

export type ProjectOverviewArray = z.infer<typeof ProjectOverviewArraySchema>;
export type MegaMenuProjectArray = z.infer<typeof MegaMenuProjectArraySchema>;
