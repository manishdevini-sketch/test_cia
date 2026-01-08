// validator

import { Project } from 'src/validator/project';

export const projectFormInitial: Project = {
  title: '',
  leads: '',
  description: '',
  programId: '',
  projectId: '',
  phases: [
    {
      name: '',
      startDate: '',
      endDate: '',
      milestones: [],
    },
  ],
  workstreams: [
    {
      name: '',
      identityLead: '',
    },
  ],
};

export const pageTitle = {
  create: 'Create New Project',
  edit: 'Edit Project',
};

export const actionButtonTitle = {
  create: 'Create project',
  save: 'Save Changes',
  edit: 'Publish',
};

export const levels = ['high', 'medium', 'low'];

export const projectLeadField = {
  name: 'leads',
  displayName: 'Project leads',
  placeholder: 'Enter one or more project lead names',
  isRequired: true,
  characterLimit: 50,
  type: 'textField',
};

export const projectFormFields = {
  textFields: [
    {
      name: 'title',
      displayName: '',
      placeholder: 'Enter your project title here*',
      isRequired: true,
      type: 'freeTextField',
      width: 796,
      height: 60,
      fontSize: 36,
      characterLimit: 240,
    },
  ],
  textArea: {
    name: 'description',
    displayName: '',
    placeholder: 'Enter your project description here*',
    isRequired: true,
    type: 'freeTextField',
    width: 796,
    height: 130,
    fontSize: 24,
    characterLimit: 2000,
  },
};

export const requiredProjectKeys = ['title', 'description', 'leads'];
export const phasesRequiredKeys = ['name', 'startDate', 'endDate'];
export const milestonesRequiredKeys = ['name', 'eventDate'];

export const workstreamData = {
  workstream: {
    id: 'workstream',
    keyName: 'workstreams',
    name: 'name',
    label: 'Workstreams',
    placeholder: 'Enter workstream',
    characterLimit: 240,
    isRequired: false,
    type: 'textField',
  },
  identityLead: {
    name: 'identityLead',
    displayName: 'Workstream lead',
    placeholder: 'Enter workstream lead name',
    isRequired: false,
    characterLimit: 50,
    type: 'textField',
  },
};
export const projectBreadCrumbsTitle = {
  myPrograms: 'Programs overview',
  myProjects: 'All projects',
  add: 'Add project',
  edit: 'Edit project',
};
