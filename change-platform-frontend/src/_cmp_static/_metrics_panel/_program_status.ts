import {
  IProjectStatus,
  ProjectStatus,
  ProjectStatusRisk,
} from 'src/@types/metricsPanel/programStatus';

export const projectStatus: Array<IProjectStatus> = [
  {
    title: 'Data Migration',
    description: 'Mixed stakeholder perceptions',
    status: ProjectStatus.ON_TRACK,
    risk: ProjectStatusRisk.MEDIUM,
    projectId: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2788',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
  },
  {
    title: 'Cost Optimization',
    description: 'Medium business impact risk',
    status: ProjectStatus.ON_TRACK,
    risk: ProjectStatusRisk.MEDIUM,
    projectId: '1E9A6B04-31BB-4EA4-8941-2958FE6B8C30',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
  },
  {
    title: 'Cloud Infrastructure and Migration',
    description: 'Positive stakeholder perceptions',
    status: ProjectStatus.ON_TRACK,
    risk: ProjectStatusRisk.LOW,
    projectId: '92DBDB72-FB83-47E4-A61E-DB3E3B194D9B',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
  },
  {
    title: 'Operational Transformation',
    description: '100% change impacts mitigated',
    status: ProjectStatus.ON_TRACK,
    risk: ProjectStatusRisk.LOW,
    projectId: '0D640685-8498-4704-A1C0-021E2693A705',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
  },
];
