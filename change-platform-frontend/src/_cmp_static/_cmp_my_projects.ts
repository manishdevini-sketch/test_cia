import { RiskLevel, Status } from 'src/constants/projects';

export const myProjectsLabels = {
  noProjectsInStatus: 'There are currently no _projectStatus_ projects here.',
  createProject: 'Create new project',
  createProjectLabel: 'Click button to add project.',
  contactSupport: 'Contact Support',
  description: 'Currently there are no projects that have been assigned to you.',
};

export const noProjectsLabels = {
  header: 'No projects available.',
  setUpFirstProject: 'There are currently no projects in this program.',
  createProject: 'Create new project',
  createNewProject: 'Create new project',
  createProjectNoAccess:
    'There are no projects created yet or currently assigned to you. Contact your Accenture point of contact.',
  createProjectEditorAccess:
    'Currently there are no projects that have been created yet or assigned to you.',
  contactSupport: 'Contact support',
  contactSupportLabel: 'Click button to contact support.',
  imageLabel: 'Illustration conveying that no project is available.',
  draftTitle: 'Projects are currently in draft.',
  draftOnlySubtitle:
    'You have projects in draft. Click the draft tab to review them, or you can create a new one.',
  completedTitle: 'Projects are completed.',
  completedOnlySubtitle: 'You have completed all projects. If you want, you can create a new one.',
  draftAndCompletedSubtitle:
    'You have projects in draft. Click the draft tab to review them, or you can create a new one.',
};

export const projectErrorMessage = {
  duplicateTitleError:
    'There is already a project with that title. Please provide an alternative one.',
  requiredError: 'This field is required',
  existingDataError: 'Project already present in DB',
};

export const mockProjects = [
  {
    programId: 'id_1',
    id: '18E615AD-5595-4DCD-8063-5E79CA24DF85',
    title: 'test project',
    description: 'desc',
    modifiedOn: '2024-06-03',
    riskLevel: RiskLevel.Low,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_1',
    id: '8A1CAEFC-D526-4E80-A47D-706B957DCB5F',
    title: 'snp test draft project ',
    description: null,
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.Low,
    percentCompleted: 0,
    status: Status.Complete,
  },
  {
    programId: 'id_1',
    id: '2EE54AF2-745C-48A5-9FFB-D78F121673CA',
    title: 'test project 1550',
    description: 'desc',
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.High,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_1',
    id: '0AE6EDE8-BA76-4F7C-BE76-DF5ECA2ADBAD',
    title: 'test draft project',
    description: 'test draft project',
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.Medium,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_2',
    id: '18E615AD-5595-4DCD-8063-5E79CA24DF85F',
    title: 'test project 1234',
    description: 'desc',
    modifiedOn: '2024-06-03',
    riskLevel: RiskLevel.Low,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_2',
    id: '8A1CAEFC-D526-4E80-A47D-706B957DCB5FF',
    title: 'snp test draft project 1234 ',
    description: null,
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.Low,
    percentCompleted: 0,
    status: Status.Complete,
  },
  {
    programId: 'id_2',
    id: '2EE54AF2-745C-48A5-9FFB-D78F121673CAF',
    title: 'test project 1550 1234',
    description: 'test project 1550 1234',
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.High,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_2',
    id: '0AE6EDE8-BA76-4F7C-BE76-DF5ECA2ADBADF',
    title: 'test draft project 1234',
    description: 'test draft project 1234',
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.Medium,
    percentCompleted: 0,
    status: Status.InProgress,
  },
  {
    programId: 'id_2',
    id: '0AE6EDE8-BA76-4F7C-BE76-DF5ECA2ADBADG',
    title: 'another test project 1234',
    description: 'another test project 1234',
    modifiedOn: '2024-05-17',
    riskLevel: RiskLevel.Medium,
    percentCompleted: 0,
    status: Status.InProgress,
  },
];

export const createProjectButton = {
  buttonTitle: 'Create new project',
  buttonIcon: 'ic:outline-add',
};
