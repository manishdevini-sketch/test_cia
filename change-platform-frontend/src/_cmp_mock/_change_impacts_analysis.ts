// constants
import {
  RiskScore,
  RiskLikelihood,
  DegreeImpactPeople,
  DegreeImpactProcess,
  DegreeImpactTech,
  PerceptionChange,
  SubcategoriesEnum,
} from 'src/constants/changeImpact';
import { EstNoOfEmployees } from 'src/constants/commonValues';
import { RiskLevel } from 'src/constants/projects';

// validator
import { ProjectCITable } from 'src/validator/change-impacts';

// type
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

export const overallChangeImpactScoreData = {
  title: 'Overall Change Impact Score',
  categories: [
    {
      name: 'People',
      subCategories: [
        'Employee experience',
        'Leadership',
        'Culture and Behavior Change',
        'Learning/Skilling',
        'IDE',
      ],
    },
    {
      name: 'Process',
      subCategories: [
        'Op model',
        'Process & Procedures',
        'Org design',
        'Roles & Responsibilities',
        'Ways of Working',
        'Governance',
        'Sustainability',
      ],
    },
    {
      name: 'Technology',
      subCategories: [
        'Data & Analytics',
        'Insights & Reporting',
        'Security',
        'Systems & Platforms',
        'Tools & Templates',
      ],
    },
  ],
  chartData: [
    {
      id: '2132',
      projectId: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2788',
      mostImpactedStakeholderGroup: 'Business Analysts',
      mostImpactedStakeholderGroupScore: 4.2,
      data: [
        {
          id: '143ds',
          label: 'People',
          averageScore: 3.6,
          totalNumber: 5,
        },
        {
          id: '343ee',
          label: 'Processes',
          averageScore: 4.5,
          totalNumber: 4,
        },
        {
          id: 'sfe34',
          label: 'Technology',
          averageScore: 2.6,
          totalNumber: 3,
        },
      ],
    },
    {
      id: '3434',
      projectId: '92DBDB72-FB83-47E4-A61E-DB3E3B194D9B',
      mostImpactedStakeholderGroup: 'Project Leadership',
      mostImpactedStakeholderGroupScore: 3.7,
      data: [
        {
          id: '325df',
          label: 'People',
          averageScore: 3.64,
          totalNumber: 120,
        },
        {
          id: '745dg',
          label: 'Process',
          averageScore: 1.45,
          totalNumber: 66,
        },
        {
          id: '34gd3',
          label: 'Technology',
          averageScore: 2.67,
          totalNumber: 14,
        },
      ],
    },
    {
      id: '5656',
      projectId: '0D640685-8498-4704-A1C0-021E2693A705',
      mostImpactedStakeholderGroup: 'Cybersecurity',
      mostImpactedStakeholderGroupScore: 2.7,
      data: [
        {
          id: 'sfe33',
          label: 'People',
          averageScore: 3.7,
          totalNumber: 4,
        },
        {
          id: 'sfe34',
          label: 'Processes',
          averageScore: 4.7,
          totalNumber: 3,
        },
        {
          id: 'sfe35',
          label: 'Technology',
          averageScore: 2.6,
          totalNumber: 5,
        },
      ],
    },
    {
      id: '9734',
      projectId: '4CEA6E1E-AB22-4E8E-ACF0-D39A401AB693',
      mostImpactedStakeholderGroup: 'Steering Committee',
      mostImpactedStakeholderGroupScore: 4.8,
      data: [
        {
          id: '35e34',
          label: 'People',
          averageScore: 3.9,
          totalNumber: 4,
        },
        {
          id: 'sf464',
          label: 'Processes',
          averageScore: 3,
          totalNumber: 3,
        },
        {
          id: 'sf454',
          label: 'Technology',
          averageScore: 3.4,
          totalNumber: 4,
        },
      ],
    },
    {
      id: '5434',
      projectId: '1E9A6B04-31BB-4EA4-8941-2958FE6B8C30',
      mostImpactedStakeholderGroup: 'Change Network',
      mostImpactedStakeholderGroupScore: 1.4,
      data: [
        {
          id: 'sf34d',
          label: 'People',
          averageScore: 2,
          totalNumber: 4,
        },
        {
          id: '34534',
          label: 'Processes',
          averageScore: 3.2,
          totalNumber: 2,
        },
        {
          id: 'sfe4v',
          label: 'Technology',
          averageScore: 2.4,
          totalNumber: 3,
        },
      ],
    },

    // Only for no-data mocking, otherwise will run into unhandeled undefined Error for id 5

    {
      id: '7898',
      projectId: '5',
      mostImpactedStakeholderGroup: 'Template Data Change Network',
      mostImpactedStakeholderGroupScore: 1.4,
      data: [
        {
          id: 'sf34d',
          label: 'People',
          averageScore: 2,
          totalNumber: 4,
        },
        {
          id: '34534',
          label: 'Processes',
          averageScore: 3.2,
          totalNumber: 2,
        },
        {
          id: 'sfe4v',
          label: 'Technology',
          averageScore: 2.4,
          totalNumber: 3,
        },
      ],
    },
  ],
};

export const communicationsByChannel = {
  title: 'Communications by Channel',
  chartData: [
    { label: 'Under Review', value: 7 },
    { label: 'Approved', value: 16 },
  ],
};

export const cIRecommendedActionCards = {
  title: 'Recommended Actions',
  subTitle:
    'Check out what others have done to improve the outcomes, pace, and efficiency of their change projects.',
  cards: [
    {
      id: 'ra-card-1',
      title: 'Transformation Communications',
      hashtags: '#communications #engagement #goodmorning',
      text: 'Launch a top-down enterprise-wide communication to get everyone in the game with a clear, unified, and streamlined communication strategy.',
      status: 'On Hold',
      icon: 'camera',
    },
    {
      id: 'ra-card-2',
      title: 'Implement Retrospectives',
      hashtags: '#inperson',
      text: 'A Retrospective is a meeting to reflect on processes, tools, skills, relationships, challenges and experiences. In doing so, feedback provides opportunities to further develop and thrive.',
      status: 'Active',
      icon: 'people',
    },
    {
      id: 'ra-card-3',
      title: 'Leadership Engagement Program',
      hashtags: '#course',
      text: 'Leadership engagement is crucial for the success of a change project. Set up an engagement program to benefit from leadership engagement.',
      status: 'Completed',
      icon: 'notebook',
    },
  ],
};

export const overallCIRecommendationData = {
  buttonTitle: 'Plan Comms & Engagement',
  icon: 'ic:outline-school',
  iconColor: '#3280FC',
  recommendation:
    'The impact of this project on People is High. Consider learning, communications, coaching, and behavior change.',
  title: 'Recommendations',
};

export const overallPerceptionRecommendationData = {
  buttonTitle: 'Go to Employee Listening',
  icon: 'ic:outline-fitness-center',
  iconColor: '#3280FC',
  recommendation: "Track your stakeholders' perceptions of change to respond in real time.",
  title: 'Recommendations',
};

export const CIProjectInsightsNoData = {
  title: 'There is no data to display here.',
  subTitle:
    'There is no data to display here. Work together with the change team to define change impacts and upload them to the platform. To add change impacts, select a project first.',
  cardData: [],
};

// Mock data for storybook
export const ciFallbackTable: ProjectCITable = [
  {
    changeimpactId: 'ciId01',
    numStakeholders: EstNoOfEmployees['[51-100]'],
    location1: [
      'Growth Markets',
      'Greater China',
      'Japan',
      'LATAM',
      'SEA',
      'ANZ',
      'India',
      'China',
      'Japan',
      'Costa Rica',
      'Argentina',
      'Thailand',
      'Brazil',
      'New Zealand',
      'Colombia',
      'Indonesia',
      'India',
      'Mexico',
      'Chile',
      'Malaysia',
      'Philippines',
      'Singapore',
      'Australia',
    ],
    id: '845ABA7D-8C0A-4014-83FF-10AE27F6A415',
    title:
      'Growth Market Org Design - Global Hub- Sustainability S&C Aligned move to S&C Sustainability Services, deployed to priority MUs',
    startDate: '11-30-2023',
    stakeholderGroups: ['Risk Management'],
    numCommsPlanned: 8,
    workstreams: ['S&C Sustainability Services'],
    perceptionOfChangePositive: [],
    perceptionOfChangeNegative: [],
    perceptionOfChangeNeutral: ['Risk Management'],
    perceptionOfChangeTbd: [],
    riskScore: RiskScore.Low,
    summary:
      '21 Impacted individuals will have a new organization alignment as a result of Sustainability Services practice being stood up.',
    currentState: 'Global Hub- Sustainability S&C Aligned',
    futureState:
      'These individuals will move to be S&C Sustainability Services, deployed to priority Mus',
    owner: 'Jacqueline Sager',
    riskLevel: RiskLevel.Low,
    riskLikelihood: RiskLikelihood.Low,
    endDate: '02-29-2024',
    projectDependencies: [],
    degreeOfImpactPeople: DegreeImpactPeople.High,
    degreeOfImpactProcess: DegreeImpactProcess.High,
    degreeOfImpactTechnology: DegreeImpactTech.Low,
    notes: {
      notes:
        "Recommendations: We will do a monthly learning series to cover these topics sponsored by Stephanie Jamison. Customized learning paths will be provided regarding leadership essentials, consulting academy, etc. over the next 6 months, along with topics covered in the learning series such as sales at Accenture, how to lead your network, how to staff teams, etc. | Notes: The impacts occurring as a result of this org alignment change have been identified in separate impacts to denote the specific changes in individuals' daily work, skills, chargeability metrics, and performance/career expectations.",
      modifiedBy: 'DC53C5BA-B72B-43BC-B931-AE0E7D1EB84F',
      modifiedOn: '2023-12-07T06:23:12.170',
    },

    modificationHistory: [],
    location2: null,
    location3: null,
    perceptionChange: PerceptionChange.Neutral,
    businessProcessLevel1: null,
    businessProcessLevel2: null,
    businessProcessLevel3: null,
    level01: null,
    level02: null,
    level03: null,
    projectId: '',
    projectName: '',
    CultureBehavior: SubcategoriesEnum.Medium,
    EmployeeExperience: SubcategoriesEnum.Medium,
    InclusioAndDiversity: SubcategoriesEnum.Medium,
    Leadership: SubcategoriesEnum.Medium,
    LearningSkilling: SubcategoriesEnum.Medium,
    Governance: SubcategoriesEnum.Medium,
    OperationalModel: SubcategoriesEnum.Medium,
    OrgDesign: SubcategoriesEnum.Medium,
    ProcessProcedures: SubcategoriesEnum.Medium,
    RolesResponsibilities: SubcategoriesEnum.Medium,
    Sustainability: SubcategoriesEnum.Medium,
    WaysOfWorking: SubcategoriesEnum.Medium,
    DataAnalytics: SubcategoriesEnum.Medium,
    InsightsReporting: SubcategoriesEnum.Medium,
    Security: SubcategoriesEnum.Medium,
    SystemPlatform: SubcategoriesEnum.Medium,
    ToolsTemplate: SubcategoriesEnum.Medium,
    PersonaName: null,
    assignedInterventions: [],
    changeImpactStatus: '',
    changeImpactState: '',
  },
  {
    changeimpactId: 'ciId02',
    numStakeholders: EstNoOfEmployees['[51-100]'],
    location1: [
      'EMEA',
      'Growth Markets',
      'North America',
      'Gallia',
      'ICEG',
      'LATAM',
      'Africa',
      'South',
      'Japan',
      'Canada',
      'Iberia',
      'ASG',
      'SEA',
      'Nordics',
      'ME',
      'Northeast',
      'UKI',
      'West',
      'Greater China',
      'ANZ',
      'India',
      'Midwest',
      'France',
      'Greece',
      'Mexico',
      'Morocco',
      'Poland',
      'United States of America',
      'Japan',
      'Canada',
      'Colombia',
      'Spain',
      'Austria',
      'Thailand',
      'Sweden',
      'Slovakia',
      'Denmark',
      'United Arab Emirates',
      'Switzerland',
      'Lithuania',
      'Germany',
      'Ireland',
      'Philippines',
      'South Africa',
      'China',
      'Israel',
      'Chile',
      'Indonesia',
      'Latvia',
      'Australia',
      'New Zealand',
      'United Kingdom',
      'Singapore',
      'Netherlands',
      'Finland',
      'Belgium',
      'Portugal',
      'Malaysia',
      'Norway',
      'Czechia',
      'Brazil',
      'India',
      'Bulgaria',
      'Hungary',
      'Argentina',
      'Luxembourg',
      'Costa Rica',
      'Saudi Arabia',
      'Italy',
      'Mauritius',
      'Romania',
    ],
    id: '6FA17EB8-62AB-4025-8BE2-085405A3AAFA',
    title: 'Global Hub Career Development and Expectations',
    startDate: '11-30-2023',
    stakeholderGroups: [
      'Risk Management',
      'S&C Global Growth & Strategic Services - Technology Aligned Practitioners',
      'S&C Global Growth & Strategic Services - Resources Aligned Practitioners',
      'S&C Global Growth & Strategic Services - Song Aligned Practitioners',
    ],
    numCommsPlanned: 9,
    workstreams: ['S&C Sustainability Services'],
    perceptionOfChangePositive: [],
    perceptionOfChangeNegative: [],
    perceptionOfChangeNeutral: [
      'Risk Management',
      'S&C Global Growth & Strategic Services - Technology Aligned Practitioners',
      'S&C Global Growth & Strategic Services - Resources Aligned Practitioners',
      'S&C Global Growth & Strategic Services - Song Aligned Practitioners',
    ],
    perceptionOfChangeTbd: [],
    riskScore: RiskScore.Low,
    summary:
      'Currently, there is a lack of structured career development paths and performance expectations, presenting an opportunity to define clear career opportunities and set expectations for individuals.',
    currentState:
      'Currently, there is a lack of structured career development paths and performance expectations, presenting an opportunity to define clear career opportunities and set expectations for individuals.',
    futureState:
      'As part of the organizational change, the impacted groups will have new reporting lines as part of S&C.',
    owner: 'Jacqueline Sager',
    riskLevel: RiskLevel.Low,
    riskLikelihood: RiskLikelihood.Low,
    endDate: '02-29-2024',
    projectDependencies: [],
    degreeOfImpactPeople: DegreeImpactPeople.High,
    degreeOfImpactProcess: DegreeImpactProcess.High,
    degreeOfImpactTechnology: DegreeImpactTech.Low,
    notes: {
      notes:
        'Recommendations: We will do a monthly learning series to cover these topics sponsored by Stephanie Jamison. Customized learning paths will be provided regarding leadership essentials, consulting academy, etc. over the next 6 months, along with topics covered in the learning series such as sales at Accenture, how to lead your network, how to staff teams, etc. | Notes: Not Available',
      modifiedOn: '2023-12-07T06:23:12.170',
      modifiedBy: 'DC53C5BA-B72B-43BC-B931-AE0E7D1EB84F',
    },

    modificationHistory: [],
    location2: null,
    location3: null,
    perceptionChange: PerceptionChange.Neutral,
    businessProcessLevel1: null,
    businessProcessLevel2: null,
    businessProcessLevel3: null,
    level01: null,
    level02: null,
    level03: null,
    projectId: '',
    projectName: '',
    CultureBehavior: SubcategoriesEnum.Medium,
    EmployeeExperience: SubcategoriesEnum.Medium,
    InclusioAndDiversity: SubcategoriesEnum.Medium,
    Leadership: SubcategoriesEnum.Medium,
    LearningSkilling: SubcategoriesEnum.Medium,
    Governance: SubcategoriesEnum.Medium,
    OperationalModel: SubcategoriesEnum.Medium,
    OrgDesign: SubcategoriesEnum.Medium,
    ProcessProcedures: SubcategoriesEnum.Medium,
    RolesResponsibilities: SubcategoriesEnum.Medium,
    Sustainability: SubcategoriesEnum.Medium,
    WaysOfWorking: SubcategoriesEnum.Medium,
    DataAnalytics: SubcategoriesEnum.Medium,
    InsightsReporting: SubcategoriesEnum.Medium,
    Security: SubcategoriesEnum.Medium,
    SystemPlatform: SubcategoriesEnum.Medium,
    ToolsTemplate: SubcategoriesEnum.Medium,
    PersonaName: null,
    assignedInterventions: [],
    changeImpactStatus: '',
    changeImpactState: '',
  },
  {
    changeimpactId: 'ciId03',
    numStakeholders: EstNoOfEmployees['[2001-5000]'],
    location1: [
      'EMEA',
      'Iberia',
      'ME',
      'ASG',
      'Nordics',
      'ICEG',
      'Gallia',
      'Africa',
      'UKI',
      'Portugal',
      'Saudi Arabia',
      'Switzerland',
      'Latvia',
      'Greece',
      'Finland',
      'Hungary',
      'Czechia',
      'Netherlands',
      'Slovakia',
      'United Arab Emirates',
      'Morocco',
      'Poland',
      'South Africa',
      'Italy',
      'United Kingdom',
      'Belgium',
      'Romania',
      'Norway',
      'Spain',
      'Denmark',
      'Austria',
      'Lithuania',
      'Luxembourg',
      'France',
      'Mauritius',
      'Bulgaria',
      'Sweden',
      'Ireland',
      'Israel',
      'Germany',
    ],
    id: '207FEF6F-71BE-41C8-B76C-00938486F2F8',
    title: 'Unlock Digital Core: CFO&EV & SAP Q4 Hiring: PEOPLE - SM/MD hiring',
    startDate: '11-30-2023',
    stakeholderGroups: ['Intelligent Consulting Hub (SMs)', 'Intelligent Consulting Hub (MDs)'],
    numCommsPlanned: 1,
    workstreams: ['Pilot EMEA: Digital Core'],
    perceptionOfChangePositive: [
      'Intelligent Consulting Hub (SMs)',
      'Intelligent Consulting Hub (MDs)',
    ],
    perceptionOfChangeNegative: [],
    perceptionOfChangeNeutral: [],
    perceptionOfChangeTbd: [],
    riskScore: RiskScore.Low,
    summary: 'Adding in-demand headcount - relieving pressure on current team.',
    currentState: 'Insufficient headcount and skillset to support growth in SAP projects.',
    futureState:
      'Relieving pressures on current team, increasing our sales and delivering more revenue.',
    owner: 'Jacqueline Sager',
    riskLevel: RiskLevel.Low,
    riskLikelihood: RiskLikelihood.Low,
    endDate: '02-29-2024',
    projectDependencies: [],
    degreeOfImpactPeople: DegreeImpactPeople.Medium,
    degreeOfImpactProcess: DegreeImpactProcess.Medium,
    degreeOfImpactTechnology: DegreeImpactTech.Low,
    notes: {
      notes: 'Recommendations: Not Available| Notes: Not Available',
      modifiedOn: '2023-12-07T06:23:12.170',
      modifiedBy: 'DC53C5BA-B72B-43BC-B931-AE0E7D1EB84F',
    },

    modificationHistory: [],
    location2: null,
    location3: null,
    perceptionChange: PerceptionChange.Neutral,
    businessProcessLevel1: null,
    businessProcessLevel2: null,
    businessProcessLevel3: null,
    level01: null,
    level02: null,
    level03: null,
    projectId: '',
    projectName: '',
    CultureBehavior: SubcategoriesEnum.Medium,
    EmployeeExperience: SubcategoriesEnum.Medium,
    InclusioAndDiversity: SubcategoriesEnum.Medium,
    Leadership: SubcategoriesEnum.Medium,
    LearningSkilling: SubcategoriesEnum.Medium,
    Governance: SubcategoriesEnum.Medium,
    OperationalModel: SubcategoriesEnum.Medium,
    OrgDesign: SubcategoriesEnum.Medium,
    ProcessProcedures: SubcategoriesEnum.Medium,
    RolesResponsibilities: SubcategoriesEnum.Medium,
    Sustainability: SubcategoriesEnum.Medium,
    WaysOfWorking: SubcategoriesEnum.Medium,
    DataAnalytics: SubcategoriesEnum.Medium,
    InsightsReporting: SubcategoriesEnum.Medium,
    Security: SubcategoriesEnum.Medium,
    SystemPlatform: SubcategoriesEnum.Medium,
    ToolsTemplate: SubcategoriesEnum.Medium,
    PersonaName: null,
    assignedInterventions: [],
    changeImpactStatus: '',
    changeImpactState: '',
  },
];

export const mockSGPersonaPerceptionsDetailData: IRowItemDetail[][] = [
  [
    {
      label: 'Stakeholder Group',
      pill: {
        label: [
          'Accenture Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
        ],
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
    {
      label: 'Persona',
      pill: {
        label: ['Analyst'],
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
    {
      label: 'Perception of Change',
      pill: { label: ['High'] },
    },
  ],

  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Business Analysts', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: {
        label: ['Analyst', 'Test1', 'Test2', 'Test3'],
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
    {
      label: 'Perception of Change',
      pill: { label: 'Very High' },
    },
  ],

  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Project Leadership', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: { label: 'Analyst', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Perception of Change',
      pill: { label: 'High' },
    },
  ],

  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Project Leadership', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: { label: 'Analyst', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Perception of Change',
      pill: { label: 'High' },
    },
  ],

  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Project Leadership', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: {
        label: [
          'Analyst',
          'Analyst',
          'Analyst',
          'Analyst',
          'Test1',
          'Test2',
          'Test3',
          'Analyst',
          'Analyst',
          'Analyst',
        ],
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
    {
      label: 'Perception of Change',
      pill: { label: 'High' },
    },
  ],
  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Project Leadership', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: { label: 'Analyst', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Perception of Change',
      pill: { label: 'High' },
    },
  ],
];

export const mockSGNoPersonaOrNoPerceptionsDetailData: IRowItemDetail[][] = [
  [
    {
      label: 'Stakeholder Group',
      pill: {
        label:
          'Accenture Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
    {
      label: 'Persona',
      pill: null,
    },
    {
      label: 'Perception of Change',
      pill: null,
    },
  ],

  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Business Analysts', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: { label: 'Analyst', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Perception of Change',
      pill: null,
    },
  ],
  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Project Leadership', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: null,
    },
    {
      label: 'Perception of Change',
      pill: { label: 'High' },
    },
  ],
];

// Mock for perception by stakeholder program level
export const ciProgramPerceptionByStakeholder = {
  level1: [
    {
      id: '00878E84-373B-41F8-BC19-060B516FF648',
      name: 'Business Process Teams',
      positiveCount: 11,
      neutralCount: 28,
      negativeCount: 2,
    },
    {
      id: 'E7FA08D8-EDB6-47A5-A995-19F01C10C8AE',
      name: 'IT Department',
      positiveCount: 2,
      neutralCount: 10,
      negativeCount: 3,
    },
    {
      id: '13D1AAFC-0884-43AA-A22A-1D6995DDDFD7',
      name: 'SAP Steering Committee',
      positiveCount: 9,
      neutralCount: 11,
      negativeCount: 5,
    },
    {
      id: 'A8F0B6B7-C813-4B8C-A15F-79815BA848BF',
      name: 'Support and Training',
      positiveCount: 3,
      neutralCount: 9,
      negativeCount: 1,
    },
    {
      id: 'F9E10DD3-06F8-41A3-9F63-DF64900100C5',
      name: 'Executive Leadership',
      positiveCount: 14,
      neutralCount: 29,
      negativeCount: 19,
    },
  ],
  level2: [
    {
      id: 'B2E91C19-0BE6-4509-B094-C6056F7A2D0C',
      name: 'Finance Team',
      positiveCount: 7,
      neutralCount: 24,
      negativeCount: 2,
    },
    {
      id: '5B1E2D50-446B-4300-87C6-101ABDDCAA88',
      name: 'HR Team',
      positiveCount: 6,
      neutralCount: 12,
      negativeCount: 1,
    },
    {
      id: '2F54EF7E-06DF-4769-8540-A5E3EC10D3AD',
      name: 'Operations Team',
      positiveCount: 2,
      neutralCount: 8,
      negativeCount: 1,
    },
    {
      id: '9E5F8648-D9AF-4E2A-B225-17B6625DAD80',
      name: 'Sales and Marketing Team',
      positiveCount: 2,
      neutralCount: 8,
      negativeCount: 1,
    },
    {
      id: 'D3FAFCDA-0186-4FD3-967F-418E27422FCD',
      name: 'IT Leadership',
      positiveCount: 2,
      neutralCount: 10,
      negativeCount: 3,
    },
  ],
  level3: [
    {
      id: 'E45E3D20-139E-4886-BAEF-5D718387611C',
      name: 'Financial Analysts pool',
      positiveCount: 2,
      neutralCount: 8,
      negativeCount: 1,
    },
    {
      id: '91AE33B7-F573-44B5-A637-96CFE30F23CD',
      name: 'Finance Director office',
      positiveCount: 2,
      neutralCount: 8,
      negativeCount: 1,
    },
    {
      id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      name: 'Accounting',
      positiveCount: 7,
      neutralCount: 24,
      negativeCount: 2,
    },
    {
      id: '0623CED7-1B31-4455-BCEB-1E886B67A30F',
      name: 'HR Managers Pool',
      positiveCount: 6,
      neutralCount: 10,
      negativeCount: 1,
    },
    {
      id: '1750DAFC-F275-4B73-BEF8-3A44155878A0',
      name: "HR Director's Office",
      positiveCount: 2,
      neutralCount: 10,
      negativeCount: 1,
    },
  ],
  level4: null,
};

// Mock for organization option program level
export const programOrganizationOptions = {
  stakeholders: [
    {
      id: '48135A52-0014-47F6-B06B-1D9F6A7B2532',
      name: 'Support and Training -> Training Team',
      level: 2,
    },
  ],
  bph: [],
  locations: [
    {
      id: 'FCB3A694-A8B5-4A31-BD46-A2192D45001E',
      level: 2,
      name: 'Africa -> Nigeria',
    },
  ],
  workstreams: [],
  workstreamMapping: [
    {
      Level04uid: '643BA943-14CC-45ED-B834-01C86C17C726',
      l04Name: 'Finance Department',
      projectworkstreammapuid: '61F6082E-54D6-4BDC-B0DD-008639E859CB',
      WorkStreamName: 'Procurement',
    },
  ],
  bphMapping: [],
  locationMapping: [
    {
      Level04uid: 'C0B11219-29FE-499B-A9F2-6B05725A6D85',
      Location1UId: '52A3BEC0-A61D-407B-81A2-DEBE333C8DB0',
      Location2UId: 'FCB3A694-A8B5-4A31-BD46-A2192D45001E',
      Location3UId: 'DFA428FD-022F-4F95-88D5-5E8A0DF71AE6',
    },
  ],
};
