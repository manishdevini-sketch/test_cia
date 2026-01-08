// validator
import { ProgramData } from 'src/validator/program';

// constants
import { ProgramType } from 'src/constants/programs';

export const programFormInitial: ProgramData = {
  title: '',
  leads: '',
  description: '',
  sponsor: '',
  clientId: '',
  programType: '',
  phases: [
    {
      id: '',
      name: '',
      startDate: '',
      endDate: '',
      milestones: [],
    },
  ],
};

export const programLeadField = {
  name: 'leads',
  displayName: 'Program lead(s)',
  placeholder: 'Enter one or more program lead names',
  isRequired: true,
  characterLimit: 240,
  type: 'textField',
};

export const programFormFields = {
  textFields: [
    {
      name: 'title',
      displayName: '',
      placeholder: 'Enter your program title here*',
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
    placeholder: 'Enter a short program description here*',
    isRequired: true,
    type: 'freeTextField',
    width: 796,
    height: 130,
    fontSize: 24,
    characterLimit: 2000,
  },
};

export const phaseFieldsData = {
  phase: {
    name: 'name',
    keyName: 'phases',
    displayName: 'Phase',
    placeholder: 'Enter phase name',
    requiredInfo: '* Required information',
    isRequired: true,
    type: 'textField',
    characterLimit: 240,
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
    name: 'name',
    keyName: 'milestones',
    displayName: 'Milestone',
    placeholder: 'Enter milestone name',
    isRequired: true,
    characterLimit: 240,
    type: 'textField',
  },
  milestoneDate: {
    name: 'eventDate',
    keyName: 'milestones',
    displayName: 'Milestone date',
    placeholder: 'MM/DD/YYYY',
    minDateRestriction: 'startDate',
    isRequired: true,
    type: 'date',
  },
};

export const programTypeField = {
  name: 'programType',
  displayName: 'Program type',
  placeholder: 'Select',
  isRequired: true,
  type: 'select',
};

export const sponsorField = {
  name: 'sponsor',
  displayName: 'Sponsor',
  placeholder: 'Enter sponsor name',
  isRequired: true,
  characterLimit: 240,
  type: 'textField',
};

export const createProgramTitle = 'Create program';

export const programType = [
  {
    value: ProgramType['Platform Based Implementation - SAP'],
    label: 'Platform Based Implementation - SAP',
  },
  {
    value: ProgramType['Platform Based Implementation - Workday'],
    label: 'Platform Based Implementation - Workday',
  },
  {
    value: ProgramType['Platform Based Implementation - Oracle'],
    label: 'Platform Based Implementation - Oracle',
  },
  {
    value: ProgramType['Platform Based Implementation - Salesforce'],
    label: 'Platform Based Implementation - Salesforce',
  },
  {
    value: ProgramType['Platform Based Implementation - Microsoft'],
    label: 'Platform Based Implementation - Microsoft',
  },
  {
    value: ProgramType['Platform Based Implementation - Adobe'],
    label: 'Platform Based Implementation - Adobe',
  },
  {
    value: ProgramType['Platform Based Implementation - Others'],
    label: 'Platform Based Implementation - Others',
  },
  {
    value: ProgramType['Merger & Acquisition'],
    label: 'Merger & Acquisition',
  },
  {
    value: ProgramType['Managed Services Setup'],
    label: 'Managed Services Setup',
  },
  {
    value: ProgramType['Business Transformation'],
    label: 'Business Transformation',
  },
  {
    value: ProgramType['Talent Transformation'],
    label: 'Talent Transformation',
  },
  {
    value: ProgramType['ERP Implementation'],
    label: 'ERP Implementation',
  },
  {
    value: ProgramType['Cloud Migration'],
    label: 'Cloud Migration',
  },
  {
    value: ProgramType['ESG Transformation'],
    label: 'ESG Transformation',
  },
  {
    value: ProgramType.Other,
    label: 'Other',
  },
];

export const requiredProgramKeys = ['title', 'leads'];
export const phasesRequiredProgamKeys = ['name', 'startDate', 'endDate'];
export const milestonesRequiredProgramKeys = ['name', 'eventDate'];
