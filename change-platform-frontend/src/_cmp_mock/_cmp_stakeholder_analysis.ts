import { EstNoOfEmployees } from 'src/constants/stakeholder';

export const prioritizationGraphFilter = [
  {
    id: 'Impact Category',
    label: 'Impact category',
    results: 64,
    options: [
      { id: 'event-2', value: 'People' },
      { id: 'event-3', value: 'Process' },
      { id: 'event-4', value: 'Technology' },
    ],
  },
  {
    id: 'organization',
    label: 'Organization',
    results: 110,
    options: [
      {
        id: 'workstream',
        columnName: 'Workstream',
        value: ['Training', 'Operations', 'Operation Management'],
      },
      {
        id: 'organization',
        columnName: 'Organization',
        value: ['Cloud Transformation', 'Delivery Teams', 'Operation Management'],
      },
      {
        id: 'businessArea',
        columnName: 'Business area',
        value: [
          'Associates',
          'APP',
          'Financial Planning',
          'Marketing',
          'Training',
          'Steering Committee',
          'Change Network',
          'Business Analysts',
          'Cyber Security',
        ],
      },
      {
        id: 'subbusinessarea',
        columnName: 'Sub-business area',
        value: ['Accounting', 'Marketing Reports', 'Value Driven Reports', 'Virtual'],
      },
      {
        id: 'stakeholdergroups',
        columnName: 'Stakeholder Groups',
        value: [
          'Associates',
          'Business Analysts',
          'Change Network',
          'Cyber Security',
          'Project Leadership',
          'Steering Committee',
        ],
      },
      {
        id: 'location',
        columnName: 'Location',
        value: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
      },
    ],
  },
];

export const prioritizationGraphOrganizationFilter = [
  {
    subtitle: 'Stakeholder Groups',
    id: 'stakeholderGroups',
    options: [
      {
        id: 'Technology',
        displayName: 'Technology',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'IT Managers and Directors',
        displayName: 'IT Managers and Directors',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'Client Services',
        displayName: 'Client Services',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'Delivery Teams',
        displayName: 'Delivery Teams',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'Customer Relations',
        displayName: 'Customer Relations',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'HR',
        displayName: 'HR',
        columnName: 'stakeholderGroups',
      },
      {
        id: 'Finance',
        displayName: 'Finance',
        columnName: 'stakeholderGroups',
      },
    ],
  },
  {
    subtitle: 'Employee Number',
    id: 'employeeNumber',
    options: [
      {
        id: '[1-10]',
        displayName: '1-10',
        columnName: 'employeeNumber',
      },
      {
        id: '[11-50]',
        displayName: '11-50',
        columnName: 'employeeNumber',
      },
      {
        id: '[51-100]',
        displayName: '51-100',
        columnName: 'employeeNumber',
      },
      {
        id: '[101-500]',
        displayName: '101-500',
        columnName: 'employeeNumber',
      },
      {
        id: '[501-2000]',
        displayName: '501-2000',
        columnName: 'employeeNumber',
      },
      {
        id: '[2001-5000]',
        displayName: '2001-5000',
        columnName: 'employeeNumber',
      },
      {
        id: '[5000+]',
        displayName: '5000 +',
        columnName: 'employeeNumber',
      },
    ],
  },
  {
    subtitle: 'Change Impact Level',
    id: 'changeImpactLevel',
    options: [
      {
        id: 'None',
        displayName: 'None',
        columnName: 'changeImpactLevel',
      },
      {
        id: 'Low',
        displayName: 'Low',
        columnName: 'changeImpactLevel',
      },
      {
        id: 'Medium',
        displayName: 'Medium',
        columnName: 'changeImpactLevel',
      },
      {
        id: 'High',
        displayName: 'High',
        columnName: 'changeImpactLevel',
      },
    ],
  },
  {
    subtitle: 'Influence Level',
    id: 'influenceLevel',
    options: [
      {
        id: '1',
        displayName: '1',
        columnName: 'influenceLevel',
      },
      {
        id: '2',
        displayName: '2',
        columnName: 'influenceLevel',
      },
      {
        id: '3',
        displayName: '3',
        columnName: 'influenceLevel',
      },
    ],
  },
];

export const experienceGraph = {
  title: 'Sentiment',
  yAxisLabels: ['Negative', 'Average', 'Positive'],
  trend: 2,
  overallScore: 2.17,
  months: ['May 23', 'Jun 23', 'Jul 23', 'Aug 23'],
  years: ['2023'],
  mostAffectedMonthSeries: [
    {
      name: 'Technology',
      data: [2.05, 2.05, 2.28, 2.28],
      shareholderGroup: 1,
      event: 'News',
    },
    {
      name: 'IT Managers and Directors',
      data: [2.01, 2.01, 2.67, 2.67],
      shareholderGroup: 2,
      event: 'Announcement',
    },
    {
      name: 'CS&S',
      data: [1.99, 1.99, 2.26, 2.26],
      shareholderGroup: 3,
      event: 'All Hands Call',
    },
    {
      name: 'Finance',
      data: [2.75, 2.75, 2.08, 2.08],
      shareholderGroup: 4,
      event: 'Email',
    },
    // {
    //   name: 'Client Services',
    //   data: [2.18, 2.18, null, null],
    //   shareholderGroup: 5,
    //   event: 'News',
    // },
    {
      name: 'Delivery Teams',
      data: [1.92, 1.92, 2.16, 2.16],
      shareholderGroup: 6,
      event: 'News',
    },
    // {
    //   name: 'Information Security',
    //   data: [2.07, 2.07, null, null],
    //   shareholderGroup: 7,
    //   event: 'News',
    // },
    // {
    //   name: 'Customer Relations',
    //   data: [2.08, 2.08, null, null],
    //   shareholderGroup: 8,
    //   event: 'News',
    // },
    {
      name: 'HR',
      data: [2.04, 2.04, 1.97, 1.97],
      shareholderGroup: 9,
      event: 'News',
    },
  ],
  remainingMonthSeries: [
    {
      name: 'Technology',
      data: [2.05, 2.05, 2.28, 2.28],
      shareholderGroup: 1,
    },
    {
      name: 'IT Managers and Directors',
      data: [2.01, 2.01, 2.67, 2.67],
      shareholderGroup: 2,
    },
    {
      name: 'CS&S',
      data: [1.99, 1.99, 2.26, 2.26],
      shareholderGroup: 3,
    },
    {
      name: 'Finance',
      data: [2.75, 2.75, 2.08, 2.08],
      shareholderGroup: 4,
    },
    // {
    //   name: 'Client Services',
    //   data: [2.18, 2.18, null, null],
    //   shareholderGroup: 5,
    // },
    {
      name: 'Delivery Teams',
      data: [1.92, 1.92, 2.16, 2.16],
      shareholderGroup: 6,
    },
    // {
    //   name: 'Information Security',
    //   data: [2.07, 2.07, null, null],
    //   shareholderGroup: 7,
    // },
    // {
    //   name: 'Customer Relations',
    //   data: [2.08, 2.08, null, null],
    //   shareholderGroup: 8,
    // },
    {
      name: 'HR',
      data: [2.04, 2.04, 1.97, 1.97],
      shareholderGroup: 9,
    },
  ],
  mostAffectedYearSeries: [
    {
      name: 'Technology',
      data: [2.165],
      shareholderGroup: 1,
      event: 'News',
    },
    {
      name: 'IT Managers and Directors',
      data: [2.34],
      shareholderGroup: 2,
      event: 'Announcement',
    },
    {
      name: 'CS&S',
      data: [2.125],
      shareholderGroup: 3,
      event: 'All Hands Call',
    },
    {
      name: 'Finance',
      data: [2.415],
      shareholderGroup: 4,
      event: 'Email',
    },
    // {
    //   name: 'Client Services',
    //   data: [2.18],
    //   shareholderGroup: 5,
    //   event: 'News',
    // },
    {
      name: 'Delivery Teams',
      data: [2.04],
      shareholderGroup: 6,
      event: 'News',
    },
    // {
    //   name: 'Information Security',
    //   data: [2.07],
    //   shareholderGroup: 7,
    //   event: 'News',
    // },
    // {
    //   name: 'Customer Relations',
    //   data: [2.08],
    //   shareholderGroup: 8,
    //   event: 'News',
    // },
    {
      name: 'HR',
      data: [2.005],
      shareholderGroup: 9,
      event: 'Townhall',
    },
  ],
  remainingYearSeries: [
    {
      name: 'Technology',
      data: [2.165],
      shareholderGroup: 1,
    },
    {
      name: 'IT Managers and Directors',
      data: [2.34],
      shareholderGroup: 2,
    },
    {
      name: 'CS&S',
      data: [2.125],
      shareholderGroup: 3,
    },
    {
      name: 'Finance',
      data: [2.415],
      shareholderGroup: 4,
    },
    // {
    //   name: 'Client Services',
    //   data: [2.18],
    //   shareholderGroup: 5,
    // },
    {
      name: 'Delivery Teams',
      data: [2.04],
      shareholderGroup: 6,
    },
    // {
    //   name: 'Information Security',
    //   data: [2.07],
    //   shareholderGroup: 7,
    // },
    // {
    //   name: 'Customer Relations',
    //   data: [2.08],
    //   shareholderGroup: 8,
    // },
    {
      name: 'HR',
      data: [2.005],
      shareholderGroup: 9,
    },
  ],
};

export const stakeholderEngagement = {
  title: 'Stakeholder Engagement',
  subTitle: 'Pay attention to the level your stakeholders engaged with the change.',
};

export const stakeholderPersonaAndBuildEngagement = {
  cardData: [
    {
      id: 'stakeholder-persona-analysis',
      title: 'Persona Analysis',
      description: `Dive deeper into your stakeholders' motivations, needs and pain points by completing Persona Analysis.`,
      icon: 'ic:outline-groups-3',
      actionButtonTitle: 'Go To Mural',
      actionButtonIcon: 'mdi:arrow-forward',
      link: 'https://app.mural.co/t/accenture7572/m/accenture7572/1664868769297/5c9d721f98987eeeb358eccc48a0c58ea44a22be?sender=u1b2f6f63a12885fc61183946',
    },
    {
      id: 'stakeholder-build-engagement',
      title: 'Build Engagement',
      description: `Plan how to engage with the most impacted stakeholders.`,
      icon: 'ic:round-insights',
      actionButtonTitle: 'Go to Comms & Engagements',
      actionButtonIcon: 'mdi:arrow-forward',
    },
  ],
};

export const experienceGraphEvent = [
  {
    subtitle: '',
    id: 'events',
    options: [
      { id: 'event-1', value: 'Townhall', displayName: 'Townhall', columnName: 'events' },
      {
        id: 'event-2',
        value: 'All Hands Call',
        displayName: 'All Hands Call',
        columnName: 'events',
      },
      { id: 'event-3', value: 'Announcement', displayName: 'Announcement', columnName: 'events' },
      { id: 'event-4', value: 'News', displayName: 'News', columnName: 'events' },
      {
        id: 'event-5',
        value: 'Email',
        displayName: 'Email',
        columnName: 'events',
      },
    ],
  },
];

export const experienceGraphQuestion = [
  {
    subtitle: '',
    id: 'questions',
    options: [
      {
        id: 'question-1',
        value: 'question1',
        displayName:
          'How stressed do you feel about the recent communication event, e.g. townhall/ Announcement/ all hands?',
        columnName: 'questions',
      },
      {
        id: 'question-2',
        value: 'question2',
        displayName: 'How well do you understand the broader transformation journey?',
        columnName: 'questions',
      },
      {
        id: 'question-3',
        value: 'question3',
        displayName: 'How clear are you on the next steps?',
        columnName: 'questions',
      },
      {
        id: 'question-4',
        value: 'question4',
        displayName: 'How well supported do you feel by your immediate leadership team?',
        columnName: 'questions',
      },
    ],
  },
];

export const experienceFilterOptions = [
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
        displayName: 'Cloud Transformation',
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

export const locationOptions = {
  columnTitle: 'Location',
  options: [
    { id: '1', value: 1, name: 'Germany' },
    { id: '2', value: 2, name: 'Netherlands' },
    { id: '3', value: 3, name: 'Poland' },
  ],
};

export const influenceOptions = {
  columnTitle: 'Influence',
  options: [
    { id: '1', value: 'Low', name: 'Low', backgroundColor: '#A8DBFF', color: '#0044C0' },
    { id: '2', value: 'Medium', name: 'Medium', backgroundColor: '#DAEFF6', color: '#1A586B' },
    { id: '3', value: 'High', name: 'High', backgroundColor: '#E6DCFF', color: '#562CD9' },
  ],
};

export const impactOptions = {
  columnTitle: 'Impact',
  options: [
    { id: '1', value: 'Low', name: 'Low', backgroundColor: '#A8DBFF', color: '#0044C0' },
    { id: '2', value: 'Medium', name: 'Medium', backgroundColor: '#DAEFF6', color: '#1A586B' },
    { id: '3', value: 'High', name: 'High', backgroundColor: '#E6DCFF', color: '#562CD9' },
    { id: '4', value: 'TBD', name: 'TBD', backgroundColor: '#E6DCFF', color: '#562CD9' },
  ],
};

export const tgpsLinkOptions = {
  columnTitle: 'TGPS Link',
  options: [],
};

export const StakeholderPrioritizationInfo = {
  intro: 'How to interpret this visualization',
  description: {
    firstDescription:
      'The degree of influence represents stakeholder ability to steer the perceptions and outcomes of the project.',
    secondDescription:
      'The degree of impact is calculated as the average of individual change impact scores per category. Degree of impact ranges are as follows.​​',
  },
  list: {
    firstList: [
      {
        level: 'High:',
        detail:
          'group has significant influence over the perception of the project, decision-making, and the potential to withhold critical resourcing',
      },
      {
        level: 'Medium:',
        detail:
          'group has moderate influence over the perception of the project, project-related decision-making, and allocating critical resources',
      },
      {
        level: 'Low:',
        detail:
          'group has minimal influence over the perception of the project, project-related decision-making, and allocating critical resources',
      },
    ],
    secondList: [
      {
        level: 'High:',
        detail: 'significant impacts that require material adjustments or reconfigurations',
      },
      {
        level: 'Medium:',
        detail: 'some moderate impacts that require moderate adjustment​s',
      },
      {
        level: 'Low:',
        detail:
          'minor impacts that require minor adjustments or reconfiguration, or have limited implications for existing systems',
      },
      {
        level: 'No impact:',
        detail: 'no impacts recorded',
      },
    ],
  },
};

export const stakeholderExperienceGraphInfo = {
  intro: 'How to intepret this visualization',
  description: {
    firstDescription: 'The trend line represents changes in stakeholder perceptions of change.',
    secondDescription: 'The overall score represents the average of all questions.',
  },
  list: {
    description:
      'Perceptions of change are measured with the following questions, using a 5-point scale:',
    items: [
      'How stressed do you feel about the recent communication event, e.g. townhall/ Announcement/ all hands?',
      'How well do you understand the broader transformation journey?',
      'How clear are you on the next steps?',
      'How well supported do you feel by your immediate leadership team?',
    ],
  },
};

export const PlannedCEInfo = {
  intro: 'How to interpret this visualization',
  description: {
    firstDescription:
      'The bars represent the number of planned and actual change intervention and engagement activities—based on your change interventions and engagement plan. \n\nPlanned change interventions are considered all the change intervention started in a particular month (excluding descoped change interventions).\n\nActual change interventions are considered all the change interventions completed in a particular month out of the planned change interventions (excluding descoped change interventions).\n\nComparing planned vs actual change interventions helps you determine if stakeholders are adequately engaged as planned and decide if you need to adjust change interventions and/or the engagement plan moving forward.',
  },
};

export const CISummaryInfo = {
  intro: 'How to interpret this visualization',
  description:
    'The count of impacts represents the total number of individual change impacts per category​. The degree of impact is calculated as the average of individual change impact scores per category. Degree of impact ranges are as follows:​',
  list: [
    {
      level: 'Very high (4.01 to 5):',
      detail:
        'substantial impacts that require fundamental changes in ways of working, roles, processes or technology.​',
    },
    {
      level: 'High (3.01 to 4.00):',
      detail: 'significant impacts that require material adjustments or reconfigurations.',
    },
    {
      level: 'Medium (2.01 to 3.00):',
      detail: 'some moderate impacts that require moderate adjustments.​',
    },
    {
      level: 'Low (1.01 to 2.00):',
      detail: 'minor impacts that require minor adjustments or reconfigurations.',
    },
    {
      level: 'Very low (0.01 to 1.00):',
      detail:
        'minimal impacts that require minor adjustments or have limited implications for existing systems.​',
    },
  ],
};

export const CIPerceptionInfo = {
  intro: 'How to interpret this visualization',
  description:
    'A group of people will usually have a mix of perceptions about change. This rating represents the majority within the stakeholder group and will help plan the best action to mitigate the impact of the change.',
  list: [
    {
      level: 'Positive: ',
      detail:
        'stakeholders are overall happy or excited about the change, they are already experiencing or are expecting a positive impact on their work (e.g., ease of use of a new platform, efficiencies, greater clarity of roles). ​',
    },
    {
      level: 'Neutral:',
      detail:
        'stakeholders are indifferent to the change or believe it will have no impact on how they work.',
    },
    {
      level: 'Negative:',
      detail:
        'stakeholders are rejecting or are fearful of change, they are already experiencing or are expecting a negative impact on their work (e.g., increase to workload, decreased clarity of processes, impact on job security). They may also lack understanding of the rationale to the change, considering it to be a waste of resources.',
    },
  ],
};

export const mockCIStakeholderPerceptionData = {
  title: 'Change Impacts By Stakeholder Perception',
  labels: [
    'Leadership',
    'Technology',
    'Marketing',
    'Digital Managers',
    'IT Managers and Directors',
    'Research',
    'Computer Science',
    'Operations',
    'Finance',
    'Client Services',
    'Delivery Teams',
    'Delivery Team Leads',
    'Customer Relations',
    'HR',
    'Communicators',
    'Transportation',
    'People Identified',
    'Risk Management',
    'Sales',
  ],
  labelsBottom: ['10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%'],
  series: [
    {
      name: 'Positive',
      data: [0, 24, 0, 0, 14, 0, 19, 0, 4, 0, 15, 0, 0, 14, 7, 0, 0, 0, 10],
    },
    {
      name: 'Neutral',
      data: [35, 26, 86, 86, 61, 70, 35, 46, 31, 90, 59, 86, 82, 57, 30, 86, 86, 88, 65],
    },
    {
      name: 'Negative',
      data: [65, 50, 14, 14, 25, 30, 46, 54, 65, 10, 26, 14, 18, 29, 63, 14, 14, 12, 25],
    },
  ],
};

export const mockStakeholderPrioritizationData = {
  chartDataStakeholder: [
    {
      name: 'Customer Relations',
      data: [{ x: 3, y: 2, z: 50, fill: '#7733FF' }],
      stakeholderId: 30,
    },
    {
      name: 'IT Managers and Directors',
      data: [{ x: 1, y: 2, z: 30, fill: '#7733FF' }],
      stakeholderId: 30,
    },
    {
      name: 'Cloud Specialists',
      data: [{ x: 2, y: 3, z: 40, fill: '#D3CCFF' }],
      stakeholderId: 30,
    },
  ],
  stakeholderGroups: [
    { id: 1, name: 'Customer Relations', value: EstNoOfEmployees['[101-500]'] },
    { id: 2, name: 'IT Managers and Directors', value: EstNoOfEmployees['[501-2000]'] },
    { id: 3, name: 'Cloud Specialists', value: EstNoOfEmployees['5001+'] },
  ],
  chartDataPersona: [
    {
      name: 'Customer Relations',
      data: [{ x: 0, y: 1, z: 20, fill: '#7733FF' }],
      stakeholderId: 30,
    },
    {
      name: 'IT Managers and Directors',
      data: [{ x: 1, y: 2, z: 30, fill: '#D3CCFF' }],
      stakeholderId: 30,
    },
    {
      name: 'Cloud Specialists',
      data: [{ x: 2, y: 3, z: 40, fill: '#D3CCFF' }],
      stakeholderId: 30,
    },
  ],
};
