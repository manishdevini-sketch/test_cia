export enum ProjectStatusRisk {
  LOW = 'Low risk',
  MEDIUM = 'Medium risk',
  HIGH = 'High risk',
}

export enum ProjectStatus {
  DELAYED = 'Delayed',
  ON_TRACK = 'On Track',
}

export interface IProjectStatus {
  title: string;
  description: string;
  status: ProjectStatus;
  risk: ProjectStatusRisk;
  projectId: string;
  programId: string;
}
