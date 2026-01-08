import { fireEvent, render, screen } from '@testing-library/react';
import { CustomTable } from './CustomTable';
import { SortDirection, createTheme } from '@mui/material';
import { ThemeProvider } from '@mui/system';
import { ReactNode } from 'react';

const sortDir: SortDirection = 'asc';

const mockFunctionStr: (value: string) => ReactNode = (value) => {
  return <div>{value}</div>;
};
const mockFunctionStr2: (value: string[]) => ReactNode = (value) => {
  return <div>{value}</div>;
};
const mockFunctionNull: (value: null) => ReactNode = (value) => {
  return <div>{value}</div>;
};
const mockFunctionUndfined: (value: undefined) => ReactNode = (value) => {
  return <div>{value}</div>;
};

const prop = {
  count: 8,
  items: [
    {
      title: 'Comm11,Comm11,Comm11,Comm11,Comm11,Comm11,Comm11Comm11Comm11',
      communicationStatus: 'Under Review',
      channelMedium: 'Site Upload / Posting',
      contentEventType: [
        '1:1 Meeting',
        'Announcement',
        'Article',
        'Audio',
        'Newsletter',
        'Presentation',
        'Small Group Meeting',
        'Townhall',
        'Video',
      ],
      owner: 'asdasd,sdasdasd,ewfsadas,dwqea,jhasdga,kjbadsba,kjbahsddbajhks',
      frequency: '',
      date: '2024-11-12T00:00:00.000Z',
      stakeholderGroups: [
        'DeletionModal Delete all',
        'DeletionModal no Reassign',
        'DeletionModal Reassign',
        'SG3 BCD same loc',
        'SG4 BCD same loc',
      ],
      level03Ids: ['Accounting', 'C1', 'C10'],
      level02Ids: ['B1', 'B10', 'Finance Team'],
      level01Ids: ['A1', 'A10', 'Business Process Teams2'],
      senderOrganizer: 'test comms 4',
      locations: ['Africa', 'Asia'],
      location2Ids: ['India', 'Nigeria'],
      location3: ['Abuja', 'Bengaluru', 'Chennai'],
      internalExternal: null,
      legalPOC: '',
      contentSources: null,
      engagement: null,
      languages: [
        'Albanian',
        'Bangla',
        'Chinese',
        'Danish',
        'English',
        'Hawaiian',
        'Kazak',
        'Korean',
      ],
      id: '19EC57DD-8E3B-4E18-9AE1-0DAFABB91139',
      communicationId: 'CO-1609',
      endDate: null,
      priority: 'No',
      approver: 'dasdasdasd,sfadsd,asdasdasd,fasdsad',
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'test comms 3',
      communicationStatus: 'In Progress',
      channelMedium: 'Virtual Event',
      contentEventType: ['Presentation'],
      owner: null,
      date: '2024-11-05T16:00:00.000Z',
      stakeholderGroups: ['DeletionModal Reassign'],
      level03Ids: ['C10'],
      level02Ids: ['B10'],
      level01Ids: ['A10'],
      senderOrganizer: 'test comms 3',
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '72C99CD9-8A5E-4D31-9178-198F7AB4D363',
      communicationId: 'CO-1608',
      endDate: null,
      priority: 'No',
      approver: null,
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'test',
      communicationStatus: 'In Progress',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: null,
      date: '2025-01-31T00:00:00.000Z',
      stakeholderGroups: ['DeletionModal no Reassign'],
      level03Ids: ['Accounting'],
      level02Ids: ['Finance Team'],
      level01Ids: ['Business Process Teams2'],
      senderOrganizer: 'test',
      locations: ['Africa'],
      location2Ids: ['Nigeria'],
      location3: ['Abuja'],
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '817B047D-E830-41A6-9A16-2C8CAA811714',
      communicationId: 'CO-150623',
      endDate: null,
      priority: 'No',
      approver: null,
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title:
        '11test comms 4,test comms 4,test comms 4,test comms 4,test comms 4,test comms 4,test comms 4',
      communicationStatus: 'Under Review',
      channelMedium: 'Virtual Event',
      contentEventType: ['Video'],
      owner:
        'asdasd|sdasdasd|ewfsadas|dwqea|sdsdsdsdsaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|asdassssssssssssssssssssssssssssssssssss',
      frequency: '',
      date: '2024-11-12T00:00:00.000Z',
      stakeholderGroups: ['DeletionModal Reassign'],
      level03Ids: ['C10'],
      level02Ids: ['B10'],
      level01Ids: ['A10'],
      senderOrganizer: 'test comms 4',
      locations: ['Asia'],
      location2Ids: ['India'],
      location3: ['Bengaluru', 'Chennai'],
      internalExternal: '',
      legalPOC: '',
      contentSources: '',
      engagement: null,
      id: '7BD380A5-45CA-43F9-AD69-3F01535066AB',
      communicationId: 'CO-151788',
      endDate: null,
      priority: 'No',
      approver: 'dasdasdasd|sfadsd|asdasdasd|fasdsad',
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'test data made with ChatGPT used here',
      communicationStatus: 'Under Review',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: null,
      date: '2025-01-06T00:00:00.000Z',
      stakeholderGroups: ['SG3 BCD same loc'],
      level03Ids: ['C1'],
      level02Ids: ['B1'],
      level01Ids: ['A1'],
      senderOrganizer: 'dfkdnfdnfjdnfjd',
      locations: ['Africa'],
      location2Ids: ['Nigeria'],
      location3: ['Abuja'],
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '79ABC530-288F-4AB9-9A2B-5505920E18B91',
      communicationId: 'CO-151776',
      endDate: null,
      priority: 'Yes',
      approver: null,
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: '12',
      communicationStatus: 'In Progress',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: '',
      date: '2025-01-31T00:00:00.000Z',
      stakeholderGroups: ['DeletionModal no Reassign'],
      level03Ids: ['Accounting'],
      level02Ids: ['Finance Team'],
      level01Ids: ['Business Process Teams2'],
      senderOrganizer: 'test',
      locations: ['Africa'],
      location2Ids: ['Nigeria'],
      location3: ['Abuja'],
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '3EC8AF49-5A30-4F0C-BF74-4F9F923E7E5C',
      communicationId: 'CO-151774',
      endDate: null,
      priority: 'No',
      approver: '',
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'test comms 1',
      communicationStatus: 'In Progress',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: 'test comms 1',
      date: '2024-11-06T18:30:00.000Z',
      stakeholderGroups: ['DeletionModal Delete all'],
      level03Ids: ['C1'],
      level02Ids: ['B1'],
      level01Ids: ['A1'],
      senderOrganizer: 'test comms 1',
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: 'BE16366D-6602-45AB-969C-50588F21505C',
      communicationId: 'CO-1606',
      endDate: null,
      priority: 'Yes',
      approver: 'test comms 1',
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'test data made with ChatGPT used here',
      communicationStatus: 'Under Review',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: null,
      date: '2025-01-06T00:00:00.000Z',
      stakeholderGroups: ['SG3 BCD same loc'],
      level03Ids: ['C1'],
      level02Ids: ['B1'],
      level01Ids: ['A1'],
      senderOrganizer: 'dfkdnfdnfjdnfjd',
      locations: ['Africa'],
      location2Ids: ['Nigeria'],
      location3: ['Abuja'],
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '79ABC530-288F-4AB9-9A2B-5505920E18B9',
      communicationId: 'CO-151776',
      endDate: null,
      priority: 'Yes',
      approver: null,
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
    {
      title: 'testing --!!--,testing --!!--,testing --!!--,testing --!!--',
      communicationStatus: 'In Progress',
      channelMedium: 'Site Upload / Posting',
      contentEventType: ['Video'],
      owner: '',
      date: '2025-01-31T00:00:00.000Z',
      stakeholderGroups: ['DeletionModal no Reassign'],
      level03Ids: ['Accounting'],
      level02Ids: ['Finance Team'],
      level01Ids: ['Business Process Teams2'],
      senderOrganizer: 'test',
      locations: ['Africa'],
      location2Ids: ['Nigeria'],
      location3: ['Abuja'],
      internalExternal: null,
      legalPOC: null,
      contentSources: null,
      engagement: null,
      id: '74D44E64-51E0-4DE9-A0FF-B6ECF880F71F',
      communicationId: 'CO-151775',
      endDate: null,
      priority: 'No',
      approver: '',
      projectId: '3F9E7F23-0E37-44F5-B951-67AB5784AFA6',
      projectName: 'deletion modal',
    },
  ],

  setFilteredActiveColumns: jest.fn(),
  onSortChange: jest.fn(),
  handleOnRowClick: jest.fn(),
  commsItems: [],
  state: {
    defaultColumns: [
      'stakeholder',
      'location3',
      'ciPeople',
      'ciProcess',
      'ciTechnology',
      'noOfLinkedComms',
      'noOfLinkedCI',
    ],
    activeColumns: [
      'location3',
      'ciPeople',
      'ciProcess',
      'ciTechnology',
      'stakeholder',
      'noOfLinkedComms',
      'noOfLinkedCI',
      'influence',
      'personas',
      'LearningSkilling',
      'title',
    ],
    allCleanAttributeNamesMapping: {
      id: 'ID',
      title: 'Title',
      stakeholder: 'Name',
      noOfEmployees: 'Number of employees',
      influence: 'Influence',
      impact: 'Involvement',
      ciPeople: 'DOI People',
      ciProcess: 'DOI Process',
      ciTechnology: 'DOI Technology',
      orgLevel1: 'Organization',
      orgLevel2: 'Business area',
      orgLevel3: 'Sub-business area',
      personas: 'Persona',
      description: 'Description',
      motValueDrivers: 'Motivations and value drivers',
      barriers: 'Concerns and barriers',
      location1: 'Location 1',
      location2: 'Location 2',
      location3: 'Location 3',
      link: 'TGPS Link',
      zoneMap: 'Change readiness',
      noOfLinkedCI: 'Number of linked CIs',
      noOfLinkedComms: 'Number of linked comms',
      workstreams: 'Workstream',
      teamPerformance: 'Team performance',
      projectName: 'Projects',
      LearningSkilling: 'DOI SC: Learning and skilling',
    },
    allCleanColumnNamesMapping: {
      id: 'ID',
      stakeholder: 'Name',
      noOfEmployees: 'Number of employees',
      influence: 'Influence',
      impact: 'Involvement',
      ciPeople: 'DOI People',
      ciProcess: 'DOI Process',
      ciTechnology: 'DOI Technology',
      orgLevel1: 'Level 1',
      orgLevel2: 'Level 2',
      orgLevel3: 'Level 3',
      personas: 'Persona',
      description: 'Description',
      motValueDrivers: 'Motivations and value drivers',
      barriers: 'Concerns and barriers',
      location1: 'll1',
      location2: 'Locations Level 2',
      location3: 'Locations3',
      link: 'TGPS Link',
      zoneMap: 'Change readiness',
      noOfLinkedCI: 'Number of linked CIs',
      noOfLinkedComms: 'Number of linked comms',
      workstreams: 'Workstream',
      teamPerformance: 'Team performance',
      projectName: 'Projects',
      LearningSkilling: 'DOI SC: Learning and skilling',
    },
    selectableColumns: [
      'stakeholder',
      'noOfEmployees',
      'orgLevel1',
      'orgLevel2',
      'orgLevel3',
      'location1',
      'location2',
      'location3',
      'influence',
      'personas',
      'impact',
      'description',
      'motValueDrivers',
      'ciPeople',
      'ciProcess',
      'ciTechnology',
      'link',
      'barriers',
      'zoneMap',
      'workstreams',
      'noOfLinkedCI',
      'noOfLinkedComms',
      'teamPerformance',
    ],
    projectStakeholderInsights: {
      totalLevel04Groups: null,
      mostImpactedLevel04CurrMonth: null,
    },
    errorProjectStakeholderInsights: '',
    programStakeholderInsights: {
      totalLevel03Groups: {
        count: 0,
      },
      mostImpactedLevel03CurrMonth: {
        id: '',
        name: '',
      },
      level03NeedsAttention: {
        id: '',
        name: '',
      },
    },
    errorProgramStakeholderInsights: '',
    stakeholderTable: [],
    errorStakeholderTable: '',
    stakeholderPrioritization: {
      dataByLevel04: [],
      dataByPersona: [],
      dataByLevel01: null,
      dataByLevel02: null,
      dataByLevel03: null,
    },
    programStakeholderPrioritization: {
      dataByLevel04: null,
      dataByPersona: null,
      dataByLevel01: [],
      dataByLevel02: [],
      dataByLevel03: [],
    },
    errorStakeholderPrioritization: '',
    errorProgramStakeholderPrioritization: '',
    stakeholderDetails: {
      level04: {
        name: '',
        id: '',
      },
      noOfEmployees: 'TBD',
      influence: 'TBD',
      involvement: 'TBD',
      ciPeople: null,
      ciProcess: null,
      ciTechnology: null,
      description: '',
      motValueDrivers: '',
      barriers: '',
      level01: [],
      level02: [],
      level03: [],
      personas: [],
      location1: [],
      location2: [],
      location3: [],
      link: null,
      issLink: null,
      zoneMap: null,
      noOfLinkedCI: null,
      noOfLinkedComms: null,
      teamPerformance: '',
      workstreams: [],
    },
    errorStakeholderDetails: '',
    errorDeleteStakeholder: '',
    deleteValidationStakeholder: {
      hasUniqueAssociation: null,
      impactedChangeImpacts: [],
      impactedCommunications: [],
    },
    errorDeleteValidationStakeholder: '',
    deleteReassignStakeholder: {
      id: null,
      name: null,
    },
    errorDeleteReassignStakeholder: '',
    recommendations: {
      dataByLevel01: [],
      dataByLevel02: [],
      dataByLevel03: [],
      dataByLevel04: [],
    },
    errorRecommendations: '',
    insightStakeholder: '',
    stakeholderTableConfig: {
      activeColumns: [
        {
          name: 'stakeholder',
          isFreeze: false,
        },
        {
          name: 'location3',
          isFreeze: false,
        },
        {
          name: 'ciPeople',
          isFreeze: false,
        },
        {
          name: 'ciProcess',
          isFreeze: false,
        },
        {
          name: 'ciTechnology',
          isFreeze: false,
        },
        {
          name: 'noOfLinkedComms',
          isFreeze: false,
        },
        {
          name: 'noOfLinkedCI',
          isFreeze: false,
        },
        {
          name: 'influence',
          isFreeze: false,
        },
        {
          name: 'personas',
          isFreeze: false,
        },
      ],
      sortBy: 'stakeholder',
      sortDir: sortDir,
    },
  },
  showEditButtons: true,
  onSelectOne: jest.fn(),
  selected: [],
  sortBy: 'stakeholder',
  sortDir: sortDir,
  page: 0,
  rowsPerPage: 8,
  shouldBlur: false,
  cellStyles: {
    title: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },

      cellText: {
        maxWidth: '467px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: 'inline-block',
        whiteSpace: 'nowrap',
      },
      format: mockFunctionStr,
    },
    channelMedium: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    stakeholder: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr2,
    },
    stakeholderGroups: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr2,
    },
    date: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    communicationStatus: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    priority: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    owner: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    frequency: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionUndfined,
    },
    endDate: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionNull,
    },
    engagement: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionNull,
    },
    level01Ids: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr2,
    },
    level02Ids: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr2,
    },
    level03Ids: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr2,
    },
    persona: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    locations: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionUndfined,
    },
    location2Ids: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionUndfined,
    },
    location3: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionUndfined,
    },
    legalPOC: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionNull,
    },
    approver: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    senderOrganizer: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    internalExternal: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionNull,
    },
    languages: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionUndfined,
    },
    contentSources: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionNull,
    },
    changeImpacts: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
    workstreams: {
      cellStyle: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      format: mockFunctionStr,
    },
  },
  showResultPerPage: true,
  isDisabledDelete: true,
  filterColumn: [],
  filterData: [],
  isSortingEnable: true,
  isFilterEnable: true,
  type: undefined,
  clearColumnFilter: true,
  isShowCheckbox: true,
  isPreferredSet: true,
  isFreezeConfig: false,
  CIData: [],
  changeImpactState: {},
};

const theme = createTheme({
  newTypography: {
    body: {
      regular: {
        m: {
          lineHeight: '1.5',
          fontSize: '16px', // Set a default font size for 'm'
        },
        l: {
          lineHeight: '1.5',
          fontSize: '18px', // Set a default font size for 'l'
        },
        s: {
          lineHeight: '1.5',
          fontSize: '14px', // Set a default font size for 's'
        },
        xs: {
          lineHeight: '1.5',
          fontSize: '12px', // Set a default font size for 'xs'
        },
      },
    },
    fontFamily: 'Arial, sans-serif', // Default font family
    fontFamilySecondary: 'Helvetica, sans-serif', // Secondary font family
    fontWeightRegular: 400, // Regular font weight
    fontWeightMedium: 500, // Medium font weight
    fontWeightBold: 700, // Bold font weight
    title: {
      h1: {
        fontSize: '32px',
        fontWeight: 700,
        lineHeight: '1.2',
      },
      h2: {
        fontSize: '28px',
        fontWeight: 700,
        lineHeight: '1.3',
      },
      h3: {
        fontSize: '24px',
        fontWeight: 700,
        lineHeight: '1.4',
      },
      h4: {
        fontSize: '20px',
        fontWeight: 700,
        lineHeight: '1.5',
      },
      h5: {
        fontSize: '18px',
        fontWeight: 700,
        lineHeight: '1.6',
      },
    },
    label: {
      regular: {
        l: {
          fontSize: '18px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      medium: {
        l: {
          fontSize: '18px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        xl: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      semibold: {
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      divider: {
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
    },
    caption: {
      regular: {
        fontSize: '12px',
        fontWeight: 400,
        lineHeight: '1.5',
      },
      semibold: {
        fontSize: '12px',
        fontWeight: 600,
        lineHeight: '1.5',
      },
      medium: {
        fontSize: '12px',
        fontWeight: 500,
        lineHeight: '1.5',
      },
    },
    button: {
      l: {
        fontSize: '18px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
      m: {
        fontSize: '16px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
      s: {
        fontSize: '14px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
    },
    graph: {
      label: {
        bold: {
          fontSize: '14px',
          fontWeight: 700,
          lineHeight: '1.5',
        },
        regular: {
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        small: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        axis: {
          m: {
            fontSize: '16px',
            fontWeight: 500,
            lineHeight: '1.75',
          },
          s: {
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: '1.75',
          },
        },
      },
      chip: {
        header: {
          fontSize: '16px',
          fontWeight: 700,
          lineHeight: '1.5',
        },
        body: {
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        footer: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
      },
    },
    progress: {
      bold: {
        fontSize: '16px',
        fontWeight: 700,
        lineHeight: '1.5',
      },
    },
    faq: {
      answer: {
        fontSize: '16px',
        fontWeight: 400,
        lineHeight: '1.75',
      },
    },
  },
  newPalette: {
    common: {
      black: '#000000',
      white: '#FFFFFF',
    },
    primary: {
      main: '#0080FF',
      text: '#313034',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#7733FF',
      contrastText: '#FFFFFF',
    },
    surface: {
      '82': '#D1D1D1',
      '90': '#E6E6E6',
      '92': '#EBEBEB',
      '95': '#F2F2F2',
      '96': '#F5F5F5',
      '97': '#F7F7F7',
    },
    info: {
      '10': '#001A33',
      '20': '#003366',
      '30': '#004D99',
      '40': '#0066CC',
      '50': '#0080FF',
      '60': '#3399FF',
      '70': '#66B2FF',
      '80': '#99CCFF',
      '90': '#CCE5FF',
      '95': '#E5F2FF',
      '96': '#EBF5FF',
      contrastText: '#FFFFFF',
    },
    success: {
      '30': '#2B6432',
      '40': '#34A643',
      '50': '#38C74B',
      '70': '#88DD93',
      '90': '#CDF1D2',
    },
    warning: {
      yellow: {
        '30': '#7D5C1C',
        '40': '#E39D17',
        '50': '#FFB11A',
        '90': '#FEEBBE',
        '95': '#FFF6E5',
      },
      orange: {
        '30': '#995200',
        '40': '#CC6D00',
        '50': '#FF8800',
        '90': '#FFE7CC',
        '95': '#FFF3E5',
      },
    },
    alert: {
      '30': '#7F1710',
      '40': '#BC2318',
      '50': '#E3291C',
      '70': '#EE7E77',
      '90': '#F9CBC8',
      '100': '#6F2520',
    },
    error: {
      '30': '#7F1710',
      '40': '#BC2318',
      '50': '#E3291C',
      '70': '#EE7E77',
      '90': '#F9CBC8',
      '100': '#6F2520',
    },
    neutrals: {
      '10': '#19181B',
      '20': '#313034',
      '30': '#4B4950',
      '40': '#65626A',
      '50': '#7E7C83',
      '60': '#98959D',
      '70': '#B2B1B4',
      '80': '#CCCBCD',
      '90': '#E5E5E6',
      '95': '#98979B',
      '608': 'rgba(152, 149, 157, 0.08)',
      '6012': 'rgba(152, 149, 157, 0.12)',
      '6016': 'rgba(152, 149, 157, 0.16)',
      '6024': 'rgba(152, 149, 157, 0.24)',
      '6032': 'rgba(152, 149, 157, 0.32)',
      '6048': 'rgba(152, 149, 157, 0.48)',
      '6056': 'rgba(152, 149, 157, 0.56)',
      '6080': 'rgba(152, 149, 157, 0.8)',
    },
    texts: {
      '20': '#313034',
      '35': '#58565D',
      '44': '#707070',
      '60': '#98959D',
    },
    blue: {
      '10': '#001A33',
      '20': '#003366',
      '30': '#004D99',
      '40': '#0066CC',
      '50': '#0080FF',
      '60': '#3399FF',
      '70': '#66B2FF',
      '80': '#99CCFF',
      '90': '#CCE5FF',
      '95': '#E5F2FF',
      '96': '#EBF5FF',
    },
    grape: {
      '10': '#140033',
      '20': '#290066',
      '30': '#3D0099',
      '40': '#5200CC',
      '50': '#6600FF',
      '60': '#7733FF',
      '70': '#8F66FF',
      '80': '#AD99FF',
      '90': '#D3CCFF',
      '95': '#E7E5FF',
    },
    purple: {
      '10': '#1D0033',
      '20': '#3D0066',
      '30': '#570099',
      '40': '#7A00CC',
      '50': '#9000FF',
      '60': '#AD33FF',
      '70': '#C266FF',
      '80': '#D699FF',
      '90': '#EBCCFF',
      '95': '#F5E5FF',
    },
    teal: {
      '10': '#04252F',
      '20': '#074A5F',
      '30': '#0B6F8E',
      '35': '#126B87',
      '40': '#0E94BE',
      '50': '#12B8ED',
      '60': '#41C7F1',
      '70': '#71D5F4',
      '80': '#A0E3F8',
      '85': '#C0E6F1',
      '90': '#D0F1FB',
      '95': '#E7F8FD',
    },
    grey: {
      '10': '#19181B',
      '20': '#313034',
      '30': '#4B4950',
      '40': '#65626A',
      '50': '#7E7C83',
      '60': '#98959D',
      '70': '#B2B1B4',
      '80': '#CCCBCD',
      '90': '#E5E5E6',
      '95': '#98979B',
      '608': 'rgba(152, 149, 157, 0.08)',
      '6012': 'rgba(152, 149, 157, 0.12)',
      '6016': 'rgba(152, 149, 157, 0.16)',
      '6024': 'rgba(152, 149, 157, 0.24)',
      '6032': 'rgba(152, 149, 157, 0.32)',
      '6048': 'rgba(152, 149, 157, 0.48)',
      '6056': 'rgba(152, 149, 157, 0.56)',
      '6080': 'rgba(152, 149, 157, 0.8)',
    },
    chart: {
      green: '#38C74B',
      yellow: '#FFB11A',
      orange: '#FF8800',
      red: '#E3291C',
    },
    stakeholderChart: [
      '#460073',
      '#7500c0',
      '#a100ff',
      '#b455aa',
      '#a055f5',
      '#be82ff',
      '#000000',
      '#96968c',
    ],
    divider: '#98959D',
    borderRadius: {
      cardBorderRadius: '32px',
      cardSmallBorderRadius: '16px',
      cardMiddleBorderRadius: '28px',
    },
    blur: {
      blurEffect: 'blur(4px)',
    },
    cmp: {
      black: '#3B3944',
      darkFooter: '#03000F',
      blackText: '#4F4B53',
      brown: '#75561A',
      green: {
        '100': '#CDF1D2',
        '200': '#2B6432',
      },
      lightGrey: '#fafafa',
      darkGrey: '#4F4B53',
      grey: '#4F4B53',
      grey10: '#4B4950',
      blue: '#3280fc',
      blue10: '#126B87',
      teal: {
        '100': '#DAEFF6',
        '200': '#C0E6F1',
        '300': '#0B6F8E',
        '400': '#B8EAFA',
      },
      teal50: '#1FB2E0',
      redOrange: '#EB5757',
      divider: '#CCCBCE',
      lightDivider: '#CCCBCEA6',
      primaryNeutral90: '#DCDCDB',
      greyShades: {
        '200': '#F2F2F2',
        '300': '#bfbfbf',
        '400': '#d8d8d8',
        '500': '#65626A',
      },
      lightBlue: {
        '100': '#0080FF',
        '200': '#CCE5FF',
        '300': '#E5F2FF',
        '400': '#B1DEEC',
        '500': '#1A586B',
        '600': '#C0E6F1',
      },
      cardBorderRadius: '32px',
      cardSmallBorderRadius: '16px',
      cardMiddleBorderRadius: '28px',
      cardGrey: '#EFEEED',
      cardGrey100: '#F6F5F1',
      cardBlack: '#2E2E2E',
      pillBlue: '#004D99',
      iconRed: '#E3291C',
      primaryBlue: '#3280FC',
      primaryGreen: '#1F687F',
      primaryRed: '#B10B02',
      primaryGray: '#DCDBDD',
      primaryLightBlue: '#EBF5FF',
      secondaryGrape30: '#4320B0',
      secondaryGrape40: '#562CD9',
      secondaryGrape80: '#E0D8F8',
      secondaryGrape90: '#F1EEFC',
      secondaryBlue20: '#0044C0',
      secondaryBlue80: '#A8DBFF',
      secondaryGrape120: '#7857E0',
      strokeLow: '#B3B2B5',
      surfaceStrokeLow: '#B3B2B5',
      iconDarkGrey: '#505050',
      blurEffect: 'blur(4px)',
      bodyRegular: '#9F9BA3',
      statelayersoldSuccessDefault: '#2A7215',
      statelayersoldWarningDefault: '#AD5F00',
      corePurple: '#A100FF',
      hoverGrey: '#E5E5E5',
      hoverBlue: '#3280FC',
      borderBlue: '#EBF5FF',
      radioBlue: '#0041F0',
      grape30: '#3D0099',
      grape40: '#5200CC',
      grape50: '#6600FF',
      grape60: '#7733FF',
      grape70: '#8F66FF',
      grape90: '#D3CCFF',
      grape100: '#5C0099',
      axisFontColor: '#919eab',
      chartBackgroundColor: '#FAFAFA',
      chartScrollThumbColor: '#DCDCDB',
      surfaceSurfaceHighest: '#EEEDEB',
      gutter: '#303030',
      videoSliderGrey: '#D2D4CE',
      sliderLightBlue: '#478DF6',
      sliderOrange: '#FF7426',
      metricsTextGrey: '#313034',
      dividerColor: '#DBDBDB',
      text20Primary: '#313034',
      text35Medium: '#58565D',
      primary50: '#0080FF',
      stroke60Bright: '#98979B',
      surface97: '#F7F7F7',
      tooltipTitleColor: '#58565D',
      singleFilterDropdownCheckboxColor: '#98979B',
      itemHoverColor: '#d7d7d7',
      itemSelectedColor: '#EBEBEB',
      searchFieldFocusedColor: '#0080FF',
      secondary60: '#8533FF',
      notificationsGreen40: '#34A643',
      pink: '#EBCCFF',
      lightYellow: '#FEEBBE',
      primaryPurple: {
        '100': '#D3CCFF',
        '200': '#3D0099',
        '300': '#EBCCFF',
        '400': '#5C0099',
      },
    },
    action: {
      hover: '#EBEBEB',
      focus: '#3399FF',
      focusBackground: '#3399FF',
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
    recommendation: {
      purple: '#AD33FF',
      teal: '#41C7F1',
    },
    accessible: {
      green: '#2B6432',
      yellow: '#7D5C1C',
      orange: '#995200',
      red: '#7F1710',
    },
    icon: {
      green: '#34A643',
      yellow: '#E39D17',
      orange: '#CC6D00',
      red: '#BC2318',
    },
    chip: {
      green: '#CDF1D2',
      yellow: '#FEEBBE',
      orange: '#FFE7CC',
      red: '#F9CBC8',
    },
    stroke: {
      '28': '#313034',
      '40': '#65626A',
      '60': '#98959D',
      '70': '#B2B1B4',
      '90': '#E5E5E6',
    },
  },
  accessibility: {
    focusVisible: function (
      outline = '2px solid blue',
      outlineOffset = '2px',
      borderRadius = '4px'
    ) {
      // Implement logic for focusVisible here
      // You might want to apply these styles or behavior for a focused element
      return {
        outline: outline,
        outlineOffset: outlineOffset,
        borderRadius: borderRadius,
      };
    },
  },
  form: {
    input: {
      textarea: {
        width: '48.75rem',
        height: '6.9375rem',
      },
      freeTextField: {
        width: '18.75rem',
        height: '8.25rem',
      },
      customTextArea: {
        width: 'auto',
        height: '100%',
      },
      default: {
        width: '21.25rem',
        height: '3rem',
      },
    },
  },
  vaTypography: {
    fontFamily: 'Graphik, Verdana',
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 600,
    title: {
      h1: {
        regular: {
          fontSize: {
            xl: '48px',
            lg: '42px',
            xs: '42px',
          },
          lineHeight: {
            xl: '142%',
            lg: '142%',
            xs: '142%',
          },
        },
        medium: {
          fontSize: {
            xl: '48px',
            lg: '42px',
            xs: '42px',
          },
          lineHeight: {
            xl: '142%',
            lg: '142%',
            xs: '142%',
          },
          fontWeight: 500,
        },
      },
      h2: {
        regular: {
          fontSize: {
            xl: '28px',
            lg: '26px',
            xs: '26px',
          },
          lineHeight: {
            xl: '135%',
            lg: '140%',
            xs: '140%',
          },
        },
        medium: {
          fontSize: {
            xl: '28px',
            lg: '26px',
            xs: '26px',
          },
          lineHeight: {
            xl: '135%',
            lg: '140%',
            xs: '140%',
          },
          fontWeight: 500,
        },
      },
      h3: {
        regular: {
          fontSize: {
            xl: '20px',
            lg: '18px',
            xs: '18px',
          },
          lineHeight: {
            xl: '150%',
            lg: '155%',
            xs: '155%',
          },
        },
        medium: {
          fontSize: {
            xl: '20px',
            lg: '18px',
            xs: '18px',
          },
          lineHeight: {
            xl: '150%',
            lg: '155%',
            xs: '155%',
          },
          fontWeight: 500,
        },
      },
      h4: {
        regular: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '175%',
            xs: '175%',
          },
        },
        medium: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '175%',
            xs: '175%',
          },
          fontWeight: 500,
        },
      },
    },
    bodyM: {
      regular: {
        fontSize: {
          xl: '18px',
          lg: '16px',
          xs: '16px',
        },
        lineHeight: {
          xl: '165%',
          lg: '175%',
          xs: '175%',
        },
      },
    },
    bodyS: {
      regular: {
        fontSize: {
          xl: '16px',
          lg: '14px',
          xs: '14px',
        },
        lineHeight: {
          xl: '175%',
          lg: '185%',
          xs: '185%',
        },
      },
    },
    label: {
      l: {
        regular: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 400,
        },
        medium: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 500,
        },
        xlarge: {
          fontSize: {
            xl: '18px',
            lg: '18px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '145%',
            xs: '150%',
          },
          fontWeight: 500,
        },
      },
      m: {
        regular: {
          fontSize: {
            xl: '16px',
            lg: '14px',
            xs: '14px',
          },
          lineHeight: {
            xl: '150%',
            lg: '140%',
            xs: '140%',
          },
        },
      },
      s: {
        regular: {
          fontSize: {
            xl: '14px',
            lg: '12px',
            xs: '12px',
          },
          lineHeight: {
            xl: '140%',
            lg: '150%',
            xs: '150%',
          },
        },
        medium: {
          fontSize: {
            xl: '14px',
            lg: '12px',
            xs: '12px',
          },
          lineHeight: {
            xl: '140%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 500,
        },
      },
    },
    caption: {
      regular: {
        fontSize: '10px',
        lineHeight: '120%',
      },
      semibold: {
        fontSize: '10px',
        lineHeight: '120%',
        fontWeight: 600,
      },
      medium: {
        fontSize: '12px',
        lineHeight: '150%',
      },
    },
    progress: {
      bold: {
        fontSize: '12px',
        lineHeight: '150%',
        fontWeight: 600,
      },
    },
    button: {
      l: {
        fontSize: '18px',
        lineHeight: '120%',
        fontWeight: 500,
      },
      m: {
        fontSize: '16px',
        lineHeight: '124%',
        fontWeight: 500,
      },
      s: {
        fontSize: '14px',
        lineHeight: '128%',
        fontWeight: 500,
      },
    },
    graph: {
      label: {
        bold: {
          fontSize: '13px',
          fontWeight: 900,
        },
        small: {
          fontSize: '10px',
          lineHeight: '120%',
        },
        axis: {
          fontSize: '12px',
          fontWeight: 500,
        },
      },
      chip: {
        header: {
          fontSize: '12px',
          fontWeight: 600,
          lineHeight: '16px',
        },
        body: {
          fontSize: '18px',
          fontWeight: 400,
          lineHeight: '26px',
        },
        footer: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '18px',
        },
      },
    },
    chatUserMessage: {
      fontSize: {
        xl: '18px',
        lg: '16px',
        xs: '16px',
      },
      lineHeight: {
        xl: '30px',
        lg: '30px',
        xs: '30px',
      },
    },
  },
});

global.DataTransfer = class {
  data: { [key: string]: any };
  dropEffect: 'link' | 'none' | 'copy' | 'move';
  effectAllowed:
    | 'link'
    | 'none'
    | 'copy'
    | 'move'
    | 'copyLink'
    | 'copyMove'
    | 'linkMove'
    | 'all'
    | 'uninitialized';
  files: FileList;
  items: DataTransferItemList;
  types: string[];

  constructor() {
    this.data = {};
    this.dropEffect = 'link';
    this.effectAllowed = 'link';
    this.files = { length: 0 } as unknown as FileList; // Mocking FileList
    this.items = [] as unknown as DataTransferItemList; // Mocking DataTransferItemList
    this.types = [];
  }

  setData(type: string, value: string) {
    this.data[type] = value;
  }

  getData(type: string) {
    return this.data[type];
  }

  setDragImage(image: Element, x: number, y: number) {
    // No-op for testing
  }

  clearData(type?: string) {
    if (type) {
      delete this.data[type];
    } else {
      this.data = {};
    }
  }
};

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

describe('Custom table component', () => {
  it('should render correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const column = screen.getByText(/name/i);
    expect(column).toBeInTheDocument();
  });

  it('should call onToggle function', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const toggleBtn = screen.getByTestId(/toggle-button-stakeholder/i);
    expect(toggleBtn).toBeInTheDocument();
    fireEvent.click(toggleBtn);
  });

  it('should call onSortClick function for asc sortDir', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const sortBtn = screen.getByTestId(/sort-button-noOfLinkedCI/i);
    expect(sortBtn).toBeInTheDocument();
    fireEvent.click(sortBtn);
  });

  it('should call onSortClick function for desc sortDir', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} sortDir="desc" />
      </ThemeProvider>
    );
    const sortBtn = screen.getByTestId(/sort-button-noOfLinkedCI/i);
    expect(sortBtn).toBeInTheDocument();
    fireEvent.click(sortBtn);
  });

  it('should call onSortClick function for false sortDir', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} sortDir={false} />
      </ThemeProvider>
    );
    const sortBtn = screen.getByTestId(/sort-button-noOfLinkedCI/i);
    expect(sortBtn).toBeInTheDocument();
    fireEvent.click(sortBtn);
  });

  it('should change page', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const pageChangeBtn = screen.getByTestId(/next-page-button/i);
    expect(pageChangeBtn).toBeInTheDocument();
    fireEvent.click(pageChangeBtn);
  });

  it('should open details page', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const detailsBtn = screen.getByTestId(/details-btn-19EC57DD-8E3B-4E18-9AE1-0DAFABB91139/i);
    expect(detailsBtn).toBeInTheDocument();
    fireEvent.click(detailsBtn);
    fireEvent.focus(detailsBtn);
    fireEvent.keyDown(detailsBtn, { key: ' ', code: 'Space', charCode: 32 });
  });

  it('should drag and drop', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} />
      </ThemeProvider>
    );
    const cell1 = screen.getByText(/Influence/i);
    const cell2 = screen.getByText(/name/i);

    const dataTransfer = new DataTransfer();
    fireEvent.dragStart(cell2, {
      dataTransfer,
    });
    fireEvent.dragOver(cell1, {
      dataTransfer,
    });
    fireEvent.drop(cell1, {
      dataTransfer,
    });
    fireEvent.dragEnd(cell1, {
      dataTransfer,
    });

    expect(cell1).toBeInTheDocument();
    expect(cell2).toBeInTheDocument();
  });

  it('should trigger mouse events correctly on StyledCellDivider', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} sortBy="" />
      </ThemeProvider>
    );
    const divider = screen.getByTestId(/cell-divider-3/i);
    fireEvent.mouseDown(divider, { clientX: 100, clientY: 200 });
    fireEvent.mouseEnter(divider, { clientX: 150, clientY: 250 });
    fireEvent.mouseLeave(divider, { clientX: 150, clientY: 250 });
    fireEvent.mouseMove(divider, { clientX: 150, clientY: 250 });
    fireEvent.mouseUp(divider, { clientX: 150, clientY: 250 });
    expect(divider).toBeInTheDocument();
  });

  it('should call handleOnKeyDownCheckbox function', () => {
    render(
      <ThemeProvider theme={theme}>
        <CustomTable {...prop} sortBy="" />
      </ThemeProvider>
    );
    const checkbox = screen.getByTestId(/checkbox-19EC57DD-8E3B-4E18-9AE1-0DAFABB91139/i);
    fireEvent.focus(checkbox);
    fireEvent.keyDown(checkbox, { key: 'Enter', code: 'Enter', charCode: 13 }); // Simulate Enter key press
    fireEvent.focus(checkbox);
    fireEvent.keyDown(checkbox, { key: 'Enter', code: 'Enter', charCode: 13 }); // Simulate Enter key press
    expect(checkbox).toBeInTheDocument();
  });

  it('fallbacks', () => {
    const mockState1 = { ...prop.state, activeColumn: [] };
    render(
      <ThemeProvider theme={theme}>
        <CustomTable
          {...prop}
          state={mockState1}
          sortDir="desc"
          isPreferredSet={false}
          sortBy="desc"
          isFreezeConfig
          CIData={[]}
        />
      </ThemeProvider>
    );
  });

  it('handle fallbacks when items is empty', () => {
    const mockProp = {
      ...prop,
      items: [],
      CIData: [],
    };
    render(
      <ThemeProvider theme={theme}>
        <CustomTable
          {...mockProp}
          cellStyles={undefined}
          sortDir="desc"
          isPreferredSet={false}
          sortBy="desc"
          isFreezeConfig
        />
      </ThemeProvider>
    );
  });
});
