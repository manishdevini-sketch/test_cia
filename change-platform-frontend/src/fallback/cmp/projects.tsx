import { Project, ProjectInsight, ProjectOverview } from 'src/validator/project';

export const fallbackProjects: Array<ProjectOverview> = [];

export const fallbackProject: Project = {} as Project;

export const fallbackProjectInsights: ProjectInsight = {
  mostImpactedShgData: {
    id: '',
    name: '',
  },
  highestCICurrMonth: {
    id: '',
    name: '',
  },
  level04NeedsAttention: {
    id: '',
    name: '',
  },
};
