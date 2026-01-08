// type
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

export const communicationsWhatYouMustKnowData = {
  title: 'Communications and Engagement – What you must know',
  subTitle:
    "Here's the key info you need to focus on for better decision making, adjusting change activities, resourcing, and planning.",
  cardData: [
    {
      id: 'card-1',
      title: 'Priority activity',
      icon: 'mdi:alert-outline',
      color: 'blue',
      ctaLabel: 'Terminology Change',
      ctaLabelColor: '#3280FC',
      actionButtonTitle: 'Review',
      actionButtonIcon: 'mdi:arrow-forward',
      link: '#',
    },
    {
      id: 'card-2',
      title: 'Activity delayed',
      icon: 'ic:outline-watch-later',
      color: 'primaryRed',
      textColor: '#430000',
      pillColor: '#FFC9C0',
      statusDescription: '50 days overdue',
      ctaLabel: 'Technology',
      ctaLabelColor: '#B10B02',
      actionButtonTitle: 'Review',
      actionButtonIcon: 'mdi:arrow-forward',
      link: '#',
    },
    {
      id: 'card-3',
      title: 'Risk of communication fatigue',
      icon: 'ic:outline-speaker-notes-off',
      color: 'secondaryPurple',
      ctaLabel: 'IT Analysts',
      ctaLabelColor: '#562CD9',
      actionButtonTitle: 'Review',
      actionButtonIcon: 'mdi:arrow-forward',
      link: '#',
    },
  ],
  communicationDetailOptions: {
    owner: ['John Doe', 'Jane Doe', 'John Smith', 'Jane Smith'],
    stakeholderGroups: [
      'Business Analysts',
      'Project Leadership',
      'Cybersecurity',
      'Steering Committee',
      'Associates',
      'Change Network',
    ],
    changeImpacts: ['1', '2', '3', '4', '5'],
    priority: ['Yes', 'No'],
    approver: ['Amelia Bale', 'Dorris Yang', 'Johan Green', 'Mary Garcia', 'Patrick Smith'],
    locations: ['Germany', 'Poland', 'Spain', 'Canada', 'USA'], // test options
    workstreams: [
      'Business Analysts',
      'Project Leadership',
      'Cybersecurity',
      'Steering Committee',
      'Associates',
      'Change Network',
    ],
    internalExternal: ['Internal', 'External'],
    legalPoc: ['Yes', 'No'],
    languages: ['English', 'Spanish', 'French', 'German', 'Italian'], // test options
  },
  cePlannedData: {
    title: 'Number of Communications',
    years: ['2021', '2022', '2023'],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    labelsBottom: ['0', '10', '20', '30', '40', '50'],
    series: {
      2021: [
        {
          data: [20, 50, 38, 28, 16, 45, 20, 40, 48, 30, 17, 38],
        },
        {
          data: [10, 4, 18, 4, 16, 42, 5, 32, 35, 22, 12, 24],
        },
      ],
      2022: [
        {
          data: [30, 20, 18, 48, 26, 35, 30, 20, 38, 10, 37, 28],
        },
        {
          data: [20, 14, 28, 14, 26, 32, 25, 42, 25, 42, 32, 14],
        },
      ],
      2023: [
        {
          data: [25, 30, 38, 12, 46, 15, 37, 22, 40, 33, 27, 50],
        },
        {
          data: [38, 41, 30, 21, 36, 48, 36, 12, 41, 30, 16, 4],
        },
      ],
    },
  },
};

export const communicationsWhatYouMustKnowNoData = {
  title: 'Communications and Engagement – What you must know',
  subTitle:
    "Here's the key info you need to focus on for better decision making, adjusting change activities, resourcing, and planning.",
  cardData: [],
};

export const communicationAnalysis = {
  title: 'Communication Analysis',
  communicationsByChannel: {
    title: 'Communications by Channel',
    chartData: [
      { label: 'In Person', value: 5 },
      { label: 'Email', value: 62 },
      { label: 'Virtual', value: 20 },
      { label: 'Multi Channel', value: 5 },
      { label: 'Posting', value: 8 },
    ],
  },
  communicationStakeholderGroup: {
    title: 'Communications by Stakeholder Group',
    subtitle: `Track your communications and understand the effectiveness
    of your communication approach and plan.`,
    labels: [
      'Customer Contact Centers',
      'Customer Solutions',
      'Assistant Controller',
      'Operational Planning',
      'Customer Programs',
    ],
    series: [
      {
        name: 'Virtual',
        data: [2, 0, 5, 0, 0],
        color: '#4320B0',
      },
      {
        name: 'In person',
        data: [2, 2, 0, 4, 3.8],
        color: '#A78CFF',
      },
      {
        name: 'Email',
        data: [65, 2, 0, 0, 0],
        color: '#33A9CE',
      },
      {
        name: 'Multi channel',
        data: [2, 2, 0, 0, 0],
        color: '#D3CAF0',
      },
      {
        name: 'Posting',
        data: [4, 2, 0, 0, 0],
        color: '#7048EF',
      },
    ],
  },
};

export const communicationWorkingBoards = {
  title: 'Your Working Boards',
  subtitle: 'Below you can find your Mural working boards you last worked on.',
};

export const comRecommendedActionCards = {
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

export const getCommunicationStatusOption = (theme) => ({
  status: [
    {
      id: '1',
      name: 'Not started',
      value: 'Not started',
      backgroundColor: theme.newPalette.grey[90],
      color: theme.newPalette.grey[20],
    },
    {
      id: '2',
      name: 'In Progress',
      value: 'In Progress',
      backgroundColor: theme.newPalette.blue[80],
      color: theme.newPalette.blue[30],
    },
    {
      id: '3',
      name: 'Under-Review',
      value: 'Under-Review',
      backgroundColor: theme.newPalette.teal[90],
      color: theme.newPalette.teal[20],
    },
    {
      id: '4',
      name: 'Sent for approval',
      value: 'Sent for approval',
      backgroundColor: theme.newPalette.grape[95],
      color: theme.newPalette.grape[20],
    },
    {
      id: '5',
      name: 'Completed',
      value: 'Completed',
      backgroundColor: theme.newPalette.success[90],
      color: theme.newPalette.success[30],
    },
    {
      id: '6',
      name: 'Descoped',
      value: 'Descoped',
      backgroundColor: theme.newPalette.alert[90],
      color: theme.newPalette.alert[30],
    },
  ],
});

export const communicationPlannedCardData = {
  title: 'Recommendations',
  subtitle: 'These stakeholder groups have the highest change intensity in the coming month​:',
  icon: 'ic:outline-fitness-center',
  iconColor: '#3280FC',
  listData: [
    'Stakeholder Group 1 by Location 3',
    'Stakeholder Group 2 by Location 4',
    'Stakeholder Group 4 by Location 1',
  ],
  actionText:
    'Check your Communications and Engagement plan to ensure your stakeholders are informed about the next steps on the change journey, have opportunities to provide input and feedback, and are recieving the support they need.',
};

export const mockCommsStakeholdersPersonasDetailData: IRowItemDetail[][] = [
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
      pill: {
        label: 'Analyst with a long title thats now even longer than before',
        pillColor: 'blue',
        textColor: 'pillBlue',
      },
    },
  ],
  [
    {
      label: 'Stakeholder Group',
      pill: { label: 'Business Analysts', pillColor: 'blue', textColor: 'pillBlue' },
    },
    {
      label: 'Persona',
      pill: { label: 'Analyst  with a long title', pillColor: 'blue', textColor: 'pillBlue' },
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
  ],
];
