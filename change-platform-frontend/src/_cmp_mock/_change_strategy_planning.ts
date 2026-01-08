export const heatMapStakeholderGroups = {
  colorFilterValues: [
    {
      label: 'Very high',
      id: 'veryHigh',
      tooltip: '4.01 - 5.00',
      code: '#1F0472',
      value: [4.01, 5],
    },
    { label: 'High', id: 'high', tooltip: '3.01 - 4.00', code: '#562CD9', value: [3.01, 4] },
    { label: 'Medium', id: 'medium', tooltip: '2.01 - 3.00', code: '#9B82E8', value: [2.01, 3] },
    { label: 'Low', id: 'low', tooltip: '1.01 - 2.00', code: '#BDADF0', value: [1.01, 2] },
    { label: 'Very low', id: 'veryLow', tooltip: '0.01 - 1.00', code: '#E0D8F8', value: [0, 1] },
  ],
  colors: [
    {
      value: 0.5,
      code: '#E0D8F8',
    },
    {
      value: 1,
      code: '#E0D8F8',
    },
    {
      value: 1.5,
      code: '#BDADF0',
    },
    {
      value: 2,
      code: '#BDADF0',
    },
    {
      value: 2.5,
      code: '#9B82E8',
    },
    {
      value: 3,
      code: '#9B82E8',
    },
    {
      value: 3.5,
      code: '#562CD9',
    },
    {
      value: 4,
      code: '#562CD9',
    },
    {
      value: 4.5,
      code: '#1F0472',
    },
    {
      value: 5,
      code: '#1F0472',
    },
  ],
  tableHead: [
    { label: '', labels: ['People', 'Process'] },
    {
      label: 'Stakeholder groups',
      labels: [
        'Employee experience',
        'Leadership',
        'Culture & Behavior Change',
        'Learning / Skilling',
        'IDE',
        'Op model',
        'Process & Procedures',
        'Org design',
        'Roles & Responsibilities',
        'Ways of working',
        'Governance',
      ],
    },
  ],
  tableRows: [
    { label: 'A & B', values: [2, 3, 3, 3, 3, 4, 4, 5, 5, 5, 5] },
    { label: 'Active Steering Team', values: [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5] },
    { label: 'Cyber Security', values: [2, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5] },
    { label: 'Associates', values: [2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5] },
    { label: 'Automation', values: [1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5] },
    { label: 'Baseline', values: [1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 5] },
    { label: 'Budget', values: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
    { label: 'Business Analysts', values: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
    { label: 'Change Network', values: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4] },
    { label: 'Board of Directors', values: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4] },
  ],
};

export const organizationFilterOptions = [
  {
    subtitle: 'Workstream',
    id: 'workstream',
    options: [
      {
        id: 'training',
        displayName: 'Training',
        columnName: 'workstream',
      },
      {
        id: 'operations',
        displayName: 'Operations',
        columnName: 'workstream',
      },
      {
        id: 'projectManagement',
        displayName: 'Project Management',
        columnName: 'workstream',
      },
      {
        id: 'contentDevelopment',
        displayName: 'Content Development',
        columnName: 'workstream',
      },
    ],
  },
  {
    subtitle: 'Organization',
    id: 'organization',
    options: [
      {
        id: 'accenture',
        displayName: 'Accenture',
        columnName: 'organization',
      },
      {
        id: 'humanResources',
        displayName: 'Delivery Teams',
        columnName: 'organization',
      },
      {
        id: 'opsManagement',
        displayName: 'Operation Management',
        columnName: 'organization',
      },
    ],
  },
  {
    subtitle: 'Business area',
    id: 'businessArea',
    options: [
      {
        id: 'associates',
        displayName: 'Associates',
        columnName: 'businessArea',
      },
      {
        id: 'app',
        displayName: 'APP',
        columnName: 'businessArea',
      },
      {
        id: 'financialPlanning',
        displayName: 'Financial Planning',
        columnName: 'businessArea',
      },
      {
        id: 'marketing',
        displayName: 'Marketing',
        columnName: 'businessArea',
      },
      {
        id: 'training',
        displayName: 'Training',
        columnName: 'businessArea',
      },
      {
        id: 'steeringCommittee',
        displayName: 'Steering Committee',
        columnName: 'businessArea',
      },
      {
        id: 'changeNetwork',
        displayName: 'Change Network',
        columnName: 'businessArea',
      },
      {
        id: 'businessAnalysts',
        displayName: 'Business Analysts',
        columnName: 'businessArea',
      },
      {
        id: 'cyberSecurity',
        displayName: 'Cyber Security',
        columnName: 'businessArea',
      },
    ],
  },
  {
    subtitle: 'Sub-business area',
    id: 'subBusinessArea',
    options: [
      {
        id: 'accounting',
        displayName: 'Accounting',
        columnName: 'subBusinessArea',
      },
      {
        id: 'marketingReports',
        displayName: 'Marketing Reports',
        columnName: 'subBusinessArea',
      },
      {
        id: 'momentum',
        displayName: 'Value Driven Reports',
        columnName: 'subBusinessArea',
      },
      {
        id: 'viral',
        displayName: 'Viral',
        columnName: 'subBusinessArea',
      },
    ],
  },
  {
    subtitle: 'Stakeholder Groups',
    id: 'stakeholderGroup',
    options: [
      {
        id: 'associates',
        displayName: 'Associates',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'businessAnalysts',
        displayName: 'Business Analysts',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'changeNetwork',
        displayName: 'Change Network',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'cyberSecurity',
        displayName: 'Cyber Security',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'projectLeadership',
        displayName: 'Project Leadership',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'steeringCommittee',
        displayName: 'Steering Committee',
        columnName: 'stakeholderGroup',
      },
    ],
  },
  {
    subtitle: 'Location',
    id: 'location',
    options: [
      {
        id: '1',
        displayName: '1',
        columnName: 'location',
      },
      {
        id: '2',
        displayName: '2',
        columnName: 'location',
      },
      {
        id: '3',
        displayName: '3',
        columnName: 'location',
      },
      {
        id: '4',
        displayName: '4',
        columnName: 'location',
      },
      {
        id: '5',
        displayName: '5',
        columnName: 'location',
      },
      {
        id: '6',
        displayName: '6',
        columnName: 'location',
      },
      {
        id: '7',
        displayName: '7',
        columnName: 'location',
      },
      {
        id: '8',
        displayName: '8',
        columnName: 'location',
      },
      {
        id: '9',
        displayName: '9',
        columnName: 'location',
      },
    ],
  },
];

export const functionalAreaData = {
  title: 'Change impacts by Approval Status',
  subtitle: 'Total stakeholder groups',
  labels: [
    'Stakeholder Group 1',
    'Stakeholder Group 2',
    'Stakeholder Group 3',
    'Stakeholder Group 4',
    'Stakeholder Group 5',
  ],
  series: [
    {
      name: 'low',
      data: [0, 0, 5, 0, 0],
      color: '#F3CC05',
    },
    {
      name: 'medium',
      data: [4, 2, 0, 4, 3.8],
      color: '#1FA89B',
    },
    {
      name: 'high',
      data: [4, 2, 0, 0, 0],
      color: '#FFA200',
    },
    {
      name: 'very high',
      data: [0, 2, 0, 0, 0],
      color: '#FF462A',
    },
  ],
};
