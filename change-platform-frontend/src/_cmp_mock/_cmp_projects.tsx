// routes
import { PATH_PAGE } from 'src/routes/paths';

// mui
import { Theme } from '@mui/material';

// constants
import { Status } from 'src/constants/projects';

export const mockProjects = [
  {
    id: '1E9A6B04-31BB-4EA4-8941-2958FE6B8C30',
    projectName: 'Cost_Optimization',
    name: 'Cost Optimization',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
    status: Status.InProgress,
    lastEdited: '11/9/2023',
    progress: 40,
    projectLeads: 'ProjectLeads3',
    description:
      'Enhance operational efficiency, reduce unnecessary expenditures, and optimize resource utilization across the organization.',
    level: 'medium',
    insights: [],
  },
  {
    id: '1E9A6B04-31BB-4EA4-8941-2958FE6B8C30',
    projectName: 'Cost_Optimization',
    name: 'Cost Optimization',
    programId: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
    status: Status.InProgress,
    lastEdited: '11/9/2023',
    progress: 40,
    projectLeads: 'ProjectLeads3',
    description:
      'Enhance operational efficiency, reduce unnecessary expenditures, and optimize resource utilization across the organization.',
    level: 'medium',
    insights: [],
  },
];

export const noInsightContent = (
  activeProgram: string,
  activeProject: string,
  page: string,
  titleDescription: string,
  buttonTitle: string,
  theme: Theme
) => ({
  title: `There are no ${titleDescription} insights here yet.`,
  description:
    buttonTitle === 'communications data'
      ? `To see ${page} insights, please upload change interventions data.`
      : `To see ${page} insights, please upload ${buttonTitle}${buttonTitle === 'stakeholder groups' ? ' in bulk' : ''}.`,
  descriptionRestricted: `To see ${page} insights, additional data is required. Please contact support.`,
  descriptionRestrictedDraft: `Data entry is restricted for draft projects`,
  uploadButton: {
    buttonTitle: `Upload ${buttonTitle}`,
    buttonIcon: 'ic:outline-cloud-upload',
    color: theme.newPalette.surface[97],
    backgroundColor: theme.newPalette.neutrals[20],
    border: theme.newPalette.neutrals[20],
    buttonType: 'upload',
  },
  createButton: {
    addCommLink: `${PATH_PAGE.cmpMyPrograms}/${activeProgram}${PATH_PAGE.cmpMyProjects}/${activeProject}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}?isAddCommunication=true`,
    addImpactLink: `${PATH_PAGE.cmpMyPrograms}/${activeProgram}${PATH_PAGE.cmpMyProjects}/${activeProject}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}?isAddImpact=true`,
    buttonTitle: `Create ${buttonTitle}`,
    buttonIcon: 'ic:outline-add',
    color: theme.newPalette.texts[20],
    backgroundColor: theme.newPalette.surface[97],
    border: theme.newPalette.neutrals[60],
    buttonType: 'create',
  },
});

export const noTimelineContent = {
  image: '/assets/icons/projects/no-project-timeline.svg',
  title: 'There is no data to display here.',
  description:
    'Work together with the change team to define a project timeline or create a new Project.',
};

export const projectFormFields = {
  textFields: [
    {
      name: 'name',
      displayName: '',
      placeholder: 'Enter project title here*',
      isRequired: true,
      type: 'freeTextField',
      width: 796,
      height: 60,
      fontSize: 36,
    },
  ],
  textArea: {
    name: 'description',
    displayName: '',
    placeholder: 'Enter project subtitle description here*',
    isRequired: true,
    type: 'freeTextField',
    width: 796,
    height: 120,
    fontSize: 24,
  },
};

export const projectLeadField = {
  name: 'projectLeads',
  displayName: 'Project Lead(s)',
  placeholder: 'Enter one or more Project Lead Names',
  isRequired: true,
  characterLimit: 50,
  type: 'textField',
};

export const requiredProjectKeys = ['name', 'projectLeads', 'description', 'stakeholderGroup'];

export const workstreamsRequiredKeys = ['workstream', 'identityLead'];
export const phasesRequiredKeys = ['phase', 'startDate', 'endDate'];
export const milestonesRequiredKeys = ['milestone', 'milestoneDate'];

export const workstreamData = {
  workstream: {
    id: 'workstream',
    keyName: 'workstreams',
    name: 'workstream',
    label: 'Workstream',
    placeholder: 'Enter Workstream',
    characterLimit: 240,
    isRequired: true,
    type: 'textField',
  },
  identityLead: {
    name: 'identityLead',
    displayName: 'Workstream Lead',
    placeholder: 'Enter workstream lead',
    isRequired: true,
    characterLimit: 50,
    type: 'textField',
  },
};

export const projectMenuActions = [
  {
    value: 1,
    name: 'Delete',
  },
  {
    value: 2,
    name: 'Duplicate',
  },
];

export const phaseFieldsData = {
  phase: {
    name: 'phase',
    keyName: 'phases',
    displayName: 'Phase',
    placeholder: 'Enter phase name',
    isRequired: true,
    type: 'textField',
    characterLimit: 50,
  },
  startDate: {
    name: 'startDate',
    displayName: 'Start date',
    placeholder: 'MM/DD/YYYY',
    maxDateRestriction: 'endDate',
    isRequired: true,
    type: 'date',
  },
  endDate: {
    name: 'endDate',
    displayName: 'End date',
    placeholder: 'MM/DD/YYYY',
    minDateRestriction: 'startDate',
    isRequired: true,
    type: 'date',
  },
  milestone: {
    name: 'milestone',
    keyName: 'milestones',
    displayName: 'Milestone',
    placeholder: 'Enter milestone name',
    isRequired: true,
    characterLimit: 50,
    type: 'textField',
  },
  milestoneDate: {
    name: 'milestoneDate',
    keyName: 'milestones',
    displayName: 'Milestone date',
    placeholder: 'MM/DD/YYYY',
    minDateRestriction: 'startDate',
    isRequired: true,
    type: 'date',
  },
};
