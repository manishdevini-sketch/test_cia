// @types
import { ITopFiveProgramsProjects } from '@/stories/components/SearchField/ChatResponseSearchField';

export const programProjectDropdownOptions = [
  {
    programId: 'programId 1',
    programName: 'Program 1',
    projectId: 'projectId 1',
    projectName: 'Project 1',
  },
  {
    programId: 'programId 2',
    programName: 'Program 2',
    projectId: 'projectId 2',
    projectName: 'Project 2',
  },
  {
    programId: 'programId 3',
    programName: 'Program 3 with long programName that should be truncated',
    projectId: 'projectId 3',
    projectName: 'Project 3  with long projectName that should be truncated',
  },
  {
    programId: 'programId 4',
    programName: 'Program 4',
    projectId: 'projectId 4',
    projectName: 'Project 4',
  },
  {
    programId: 'programId 5',
    programName: 'Program 5',
    projectId: 'projectId 5',
    projectName: 'Project 5',
  },
  {
    programId: 'programId 6',
    programName: 'Program 6',
    projectId: 'projectId 6',
    projectName: 'Project 6',
  },
];

export const dropdownOptions = [
  {
    id: '1',
    name: 'Option 1',
    value: 'Option 1',
    subtitle: 'Option 1 desc',
  },
  {
    id: '2',
    name: 'Charlie Option 2',
    value: 'Option 2',
    subtitle: 'Option 2 desc',
  },
  {
    id: '3',
    name: 'This project with an extra long title that should force the megamenu to display elipsis and clamp it down to a specific number of lines so that the text does not overflow',
    value:
      'This project with an extra long title that should force the megamenu to display elipsis and clamp it down to a specific number of lines so that the text does not overflow',
    subtitle: 'Option 3 desc',
  },
  {
    id: '4',
    name: 'Alpha Option 4',
    value: 'Option 4',
    subtitle: 'Option 4 desc',
  },
  {
    id: '5',
    name: 'Beta Option 5',
    value: 'Option 5',
    subtitle: 'Option 5 desc',
  },
  {
    id: '6',
    name: 'Option 6',
    value: 'Option 6',
    subtitle: 'Option 6 desc',
  },
  {
    id: '7',
    name: 'test 1',
    value: 'Test 1',
    subtitle: 'test 1 desc',
  },
  {
    id: '8',
    name: 'test 2',
    value: 'test 2',
    subtitle: 'test 2 desc',
  },
  {
    id: '9',
    name: 'test 3',
    value: 'test 3',
    subtitle: 'test 3 desc',
  },
  {
    id: '10',
    name: 'mock data 1',
    value: 'mock data 1',
    subtitle: 'mock data 1 desc',
  },
  {
    id: '11',
    name: 'mock data 2',
    value: 'mock data 2',
    subtitle: 'mock data 2 desc',
  },
  {
    id: '12',
    name: 'mock data 3',
    value: 'mock data 3',
    subtitle: 'mock data 3 desc',
  },
  {
    id: '13',
    name: 'mock data 4',
    value: 'mock data 4',
    subtitle: 'mock data 1 desc',
  },
];

export const options = [
  {
    id: '1',
    name: 'Organization',
    value: 'Organization',
  },
  {
    id: '2',
    name: 'Business areas',
    value: 'Business area',
  },
  {
    id: '3',
    name: 'Sub-business areas',
    value: 'Sub-business area',
  },
  {
    id: '4',
    name: 'Stakeholder groups',
    value: 'Stakeholder group',
  },
];

export const programMockData: ITopFiveProgramsProjects[] = [
  {
    id: '1',
    name: 'Program Name 1',
  },
  {
    id: '2',
    name: 'Program Name 2',
  },
  {
    id: '3',
    name: 'Program Name 3 with long name',
  },
  {
    id: '4',
    name: 'Program Name 4',
  },
  {
    id: '5',
    name: 'Program Name 5',
  },
  {
    id: '6',
    name: 'Program Name with long title',
  },
];

export const projectMockData: ITopFiveProgramsProjects[] = [
  {
    id: '1',
    name: 'Project Name 1',
    programId: 'programId 1',
    programName: 'Program 1',
  },
  {
    id: '2',
    name: 'Project Name 2',
    programId: 'programId 2',
    programName: 'Program 2',
  },
  {
    id: '3',
    name: 'Project Name 3 with long name',
    programId: 'programId 3',
    programName: 'Program 3  with long name',
  },
  {
    id: '4',
    name: 'Project Name 4',
    programId: 'programId 4',
    programName: 'Program 4',
  },
  {
    id: '5',
    name: 'Project Name 5',
    programId: 'programId 5',
    programName: 'Program 5',
  },
  {
    id: '6',
    name: 'Project Name with long title',
    programId: 'programId 6',
    programName: 'Program 6',
  },
];
