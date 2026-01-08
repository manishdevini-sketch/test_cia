// components
import { FilterOptions } from 'src/stories/components/DropdownButton/DropdownElement';

// constants
import { Levels } from 'src/constants/levels';

// static
import { levelLabels } from 'src/_cmp_static/_cmp_shared';

export const stakeholderAnalysisContent = {
  overall: {
    title: 'Stakeholder Analysis',
    subtitle:
      'Stakeholders strongly influence the success of a change program. Understanding their impact, influence, engagement, and satisfaction levels is key to planning and delivering effective change.',
  },
  priotitizationGraph: {
    title: 'Stakeholder Prioritization Graph',
    subtitle:
      'Prioritize your stakeholders based on their role in the project and the broader organization. Craft targeted communication and engagement plans depending on how much impact the groups are experiencing at each stage of the change program.',
    tagline: 'High priority stakeholder groups',
    description:
      'Prioritize communications and engagement with the following groups based on their influence and overall impact:',
  },
  experienceGraph: {
    title: 'Stakeholder Experience Graph',
    subtitle: `Use these insights to track stakeholder experience of change and understand what types of communications and engagement drive positive experiences.`,
  },
  labels: {
    personaSwitchLabel: 'Personas',
    stakeholderSwitchLabel: 'Stakeholders',
  },
};

// Stakeholder Header
export const stakeholderMainHeadingStatic = {
  title: 'Stakeholder Analysis',
  subtitle:
    'Stakeholders strongly influence change program success. Know and shape their impact, influence, engagement, and satisfaction to plan and deliver effective change.',
};

export const stakeholderMainHeadingProgram = {
  title: 'Stakeholder Analysis',
  subtitle:
    'Get an aggregated, strategic view of how stakeholders are performing during change. Use that insight to prepare people, planning, and processes for more effective change.',
};

export const recommendedActions = {
  title: 'Recommended Actions',
  subTitle:
    'Check out what others have done to improve the outcomes, pace, and efficiency of their change projects.',
};

export const stakeholderTableHeading = {
  title: 'List of Stakeholder Groups',
  subtitle:
    'Use this table to view detailed information for each Stakeholder Group and prioritize Stakeholder Groups that need attention.',
};

export const experienceDropdownElementTitle = 'Filter Options';

export const experienceButtonText = 'Show results';

// Project Stakeholder Insights Section
export const projectStakeholderInsightsStatic = {
  title: 'Stakeholder Insights—What you must know',
  subTitle:
    "Here's the key information you need to prioritize and manage stakeholder communications, engagement and risks.",
  cardData: [
    {
      label: 'needsAttention',
      title: 'Group that needs attention',
      tooltipHeader: 'Group that needs attention',
      noDataText: 'There are no groups that need attention.',
      tooltipText: (level04) =>
        `This card highlights ${level04}s that require the most support in managing upcoming change.`,
      tooltipsub: 'The priority score is based on three factors:',
      tooltiplist1: 'Change intensity',
      tooltiplist2: 'Influence',
      tooltiplist3: 'Estimated number of employees',
      tooltipTextfooter:
        'The score helps to identify where focused support or enablement is most urgent.',
    },
    {
      label: 'mostImpacted',
      title: 'Most impacted Group',
      tooltipHeader: 'Most impacted group',
      noDataText: 'There are no most impacted group',
      tooltipText: (level04) =>
        `This card shows the ${level04}s experiencing the most intense change.`,
      tooltipsub: 'It takes into account:',
      tooltiplist1: 'Change intensity',
      tooltiplist2: 'Number of changes',
      tooltiplist3: 'Estimated number of employees',
      tooltipspan: (level04) => `mapped to the ${level04}s`,
      tooltipTextfooter:
        'Use this card to quickly understand which groups are experiencing concentrated change and may require additional engagement.',
    },
  ],
};

// Program Stakeholder Insights Section
// Stakeholder Insights Section
export const programStakeholderInsightsStatic = {
  title: 'Key Takeaways—What you must know',
  subTitle:
    'Pay attention the key stakeholder insights here. Use them to inform change management planning and more agile decision making.',
  cardData: [
    {
      label: 'needsAttention',
      title: 'Org level 3 that needs attention',
      tooltipHeader: 'Org level 3 that needs attention',
      noDataText: 'There are no Org Level 3 that needs attention',
      tooltipText: (level03) =>
        `This card highlights ${level03}s that require the most support in managing upcoming change.`,
      tooltipsub: 'The priority score is based on three factors:',
      tooltiplist1: 'Change intensity',
      tooltiplist2: 'Influence',
      tooltiplist3: `Estimated number of employees`,
      tooltipTextfooter:
        'The score helps to identify where focused support or enablement is most urgent.',
    },
    {
      label: 'mostImpacted',
      title: 'Most impacted Org level 3',
      tooltipHeader: 'Most impacted org level 3',
      noDataText: 'There are no Most impacted Org Level 3',
      tooltipText: (level03) =>
        `This card shows the ${level03}s experiencing the most intense change.`,
      tooltipsub: 'It takes into account:',
      tooltiplist1: 'Change intensity',
      tooltiplist2: 'Number of changes',
      tooltiplist3: 'Estimated number of employees',
      tooltipspan: (level03) => ` mapped to the ${level03}s`,
      tooltipTextfooter:
        'Use this card to quickly understand which groups are experiencing concentrated change and may require additional engagement.',
    },
  ],
};

// Stakeholder Prioritization Graph Section
export const stakeholderPrioritizationStatic = {
  title: 'Stakeholder Prioritization',
  subtitle:
    'Prioritize and support your stakeholders based on their project and organization roles. Craft change interventions plans that consider the change impacts and intensity that groups experience at each program or project stage.',
  tagline: 'High priority stakeholder groups',
  description:
    'Provide attention to the stakeholders groups below based on their influence, impact, and priority score.',
  labels: {
    personaSwitchLabel: 'Personas',
    stakeholderSwitchLabel: 'Stakeholders',
  },
  prioritizationGraphInfo: {
    intro: 'How to interpret this visualization',
    description: {
      firstDescription:
        'The degree of influence represents stakeholder ability to steer project perceptions and outcomes.',
      secondDescription:
        "The degree of impact is the normalized sum of change impact scores for each stakeholder. It shows the relative position of each stakeholder vs others, based on the impacts impacting them. It's a relative score for each group, that adjusts based on what you choose in the filters.​",
      thirdDescription: "The score is relative and lies in the range [0-5], in case only one stakeholder is selected in the filter, the degree of impact for the only bubble is calculated to be 2.5.",
      note: 'Note:',
      noteDescription:
        "The position of each bubble can move upon application of different filters, as the graph is designed to highlight which stakeholders are most important among the set you have currently chosen to look at.",
    },
    list: {
      firstList: [
        {
          level: 'High:',
          detail:
            'Stakeholder has significant influence over the perception of the project, project-related decision making, and the potential to withhold critical resourcing',
        },
        {
          level: 'Medium:',
          detail:
            'Stakeholder has moderate influence over the perception of the project, project-related decision making, and allocating critical resources',
        },
        {
          level: 'Low:',
          detail:
            'Stakeholder has minimal influence over the perception of the project, project-related decision making, and allocating critical resources',
        },
      ],
      secondList: [
        {
          level: 'High:',
          detail:
            'Relatively significant impacts that require material adjustments or reconfigurations',
        },
        {
          level: 'Medium:',
          detail: 'Relatively moderate impacts that require moderate adjustments',
        },
        {
          level: 'Low:',
          detail:
            'Relatively impacts that require minor adjustments or reconfiguration, or have limited implications for existing systems',
        },
        {
          level: 'No impact:',
          detail: 'No impacts recorded​',
        },
      ],
    },
  },
};

export const programStakeholderPrioritizationStatic = {
  title: 'Stakeholder Prioritization Graph',
  subtitle:
    'Prioritize stakeholders based on the level of change impacts, intensity, and even influence they have during each program stage. Support stakeholders when needed and spotlight others when they’re succeeding.',
  tagline: 'High priority stakeholders',
  description:
    'Provide attention to the stakeholders below based on their influence, impact, and priority score.',
  labels: {
    personaSwitchLabel: 'Personas',
    stakeholderSwitchLabel: 'Stakeholders',
  },
  prioritizationGraphInfo: {
    intro: 'How to interpret this visualization',
    description: {
      firstDescription:
        'The degree of influence represents stakeholder ability to steer program perceptions and outcomes.',
      secondDescription:
        "The degree of impact is the normalized sum of change impact scores for each stakeholder. It shows the relative position of each stakeholder vs others, based on the impacts impacting them. It's a relative score for each group, that adjusts based on what you choose in the filters.",
      thirdDescription: "The score is relative and lies in the range [0-5], in case only one stakeholder is selected in the filter, the degree of impact for the only bubble is calculated to be 2.5.",
      note: 'Note:',
      noteDescription:
        "The position of each bubble can move upon application of different filters, as the graph is designed to highlight which stakeholders are most important among the set you have currently chosen to look at.",
    },
    list: {
      firstList: [
        {
          level: 'High:',
          detail:
            'Stakeholder has significant influence over the perception of the program, program-related decision making, and the potential to withhold critical resourcing',
        },
        {
          level: 'Medium:',
          detail:
            'Stakeholder has moderate influence over the perception of the program, program-related decision making, and allocating critical resources',
        },
        {
          level: 'Low:',
          detail:
            'Stakeholder has minimal influence over the perception of the program, program-related decision making, and allocating critical resources',
        },
      ],
      secondList: [
        {
          level: 'High:',
          detail:
            'Relatively significant impacts that require material adjustments or reconfigurations',
        },
        {
          level: 'Medium:',
          detail: 'Relatively moderate impacts that require moderate adjustments',
        },
        {
          level: 'Low:',
          detail:
            'Relatively impacts that require minor adjustments or reconfiguration, or have limited implications for existing systems',
        },
        {
          level: 'No impact:',
          detail: 'No impacts recorded​',
        },
      ],
    },
  },
};

// Stakeholder Experience Graph Section
export const stakeholderExperienceStatic = {
  title: 'Stakeholder experience graph',
  subtitle: `Use this visualization to monitor the stakeholder change experience and understand what types of communications drive positive experiences.`,
  experienceGraphInfo: {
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
  },
};

// Stakeholder Table Section
export const stakeholderTableStatic = {
  title: 'Stakeholder Analysis',
  subtitle:
    'Explore your Level 4 stakeholder landscape with a detailed, customizable view of the Stakeholder Analysis along with data from integrated tools and templates. Add or filter columns to spotlight the data that matters.',
};

export const programStakeholderTableStatic = {
  title: 'Stakeholder Analysis Table',
  subtitle:
    'Explore your Level 4 stakeholder landscape with a detailed, customizable view of the Stakeholder Analysis along with data from integrated tools and templates. Add or filter columns to spotlight the data that matters.',
};

// Stakeholder Persona and Engagement Section
export const stakeholderPersonaAndEngagementStatic = {
  personaAndEngagementData: [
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
      title: 'Build Engagements',
      description: `Plan how to engage with the most impacted stakeholders.`,
      icon: 'ic:round-insights',
      actionButtonTitle: 'Go to Comms & Engagements',
      actionButtonIcon: 'mdi:arrow-forward',
    },
  ],
};

// Stakeholder Details
export const locationOptions = {
  columnTitle: 'Location',
  options: [
    { id: '1', value: 1, name: 'EMEA' },
    { id: '2', value: 2, name: 'APAC' },
    { id: '3', value: 3, name: 'North America' },
    { id: '4', value: 4, name: 'Nordics' },
    { id: '5', value: 5, name: 'Gallia' },
    { id: '6', value: 6, name: 'LATAM' },
    { id: '7', value: 7, name: 'ICEG' },
    { id: '8', value: 8, name: 'SEA' },
    { id: '9', value: 9, name: 'Midwest' },
    { id: '10', value: 10, name: 'Africa' },
    { id: '11', value: 11, name: 'West' },
    { id: '12', value: 12, name: 'ME' },
    { id: '13', value: 13, name: 'India' },
    { id: '14', value: 14, name: 'Canada' },
    { id: '15', value: 15, name: 'UKI' },
    { id: '16', value: 16, name: 'Japan' },
    { id: '17', value: 17, name: 'ASG' },
    { id: '18', value: 18, name: 'Greater China' },
    { id: '19', value: 19, name: 'Iberia' },
    { id: '20', value: 20, name: 'ANZ' },
    { id: '21', value: 21, name: 'South' },
    { id: '22', value: 22, name: 'Northeast' },
    { id: '23', value: 23, name: 'Lithuania' },
    { id: '24', value: 24, name: 'Mauritius' },
    { id: '25', value: 25, name: 'Argentina' },
    { id: '26', value: 26, name: 'Norway' },
    { id: '27', value: 27, name: 'Bulgaria' },
    { id: '28', value: 28, name: 'Malaysia' },
    { id: '29', value: 29, name: 'United States of America' },
    { id: '30', value: 30, name: 'South Africa' },
    { id: '31', value: 31, name: 'Philippines' },
    { id: '32', value: 32, name: 'Costa Rica' },
    { id: '33', value: 33, name: 'Saudi Arabia' },
    { id: '34', value: 34, name: 'Italy' },
    { id: '35', value: 35, name: 'Belgium' },
    { id: '36', value: 36, name: 'India' },
    { id: '37', value: 37, name: 'Canada' },
    { id: '38', value: 38, name: 'Greece' },
    { id: '39', value: 39, name: 'Ireland' },
    { id: '40', value: 40, name: 'Netherlands' },
    { id: '41', value: 41, name: 'Japan' },
    { id: '42', value: 42, name: 'Switzerland' },
    { id: '43', value: 43, name: 'China' },
    { id: '44', value: 44, name: 'Spain' },
    { id: '45', value: 45, name: 'Germany' },
    { id: '46', value: 46, name: 'Poland' },
    { id: '47', value: 47, name: 'Latvia' },
    { id: '48', value: 48, name: 'Australia' },
    { id: '49', value: 49, name: 'Colombia' },
    { id: '50', value: 50, name: 'France' },
    { id: '51', value: 51, name: 'Finland' },
    { id: '52', value: 52, name: 'Thailand' },
    { id: '53', value: 53, name: 'Luxembourg' },
    { id: '54', value: 54, name: 'New Zealand' },
    { id: '55', value: 55, name: 'Austria' },
    { id: '56', value: 56, name: 'Sweden' },
    { id: '57', value: 57, name: 'Indonesia' },
    { id: '58', value: 58, name: 'United Kingdom' },
    { id: '59', value: 59, name: 'Brazil' },
    { id: '60', value: 60, name: 'Israel' },
    { id: '61', value: 61, name: 'Czechia' },
    { id: '62', value: 62, name: 'Chile' },
    { id: '63', value: 63, name: 'Hungary' },
    { id: '64', value: 64, name: 'Romania' },
    { id: '65', value: 65, name: 'Slovakia' },
    { id: '66', value: 66, name: 'Mexico' },
    { id: '67', value: 67, name: 'Portugal' },
    { id: '68', value: 68, name: 'Morocco' },
    { id: '69', value: 69, name: 'Singapore' },
    { id: '70', value: 70, name: 'United Arab Emirates' },
    { id: '71', value: 71, name: 'Denmark' },
    { id: '72', value: 72, name: 'Growth Markets' },
  ],
};

export const impactOptions = {
  columnTitle: 'Involvement',
  options: [
    { id: '1', value: 1, name: 'Low', backgroundColor: '#A8DBFF', color: '#0044C0' },
    { id: '2', value: 2, name: 'Medium', backgroundColor: '#DAEFF6', color: '#1A586B' },
    { id: '3', value: 3, name: 'High', backgroundColor: '#E6DCFF', color: '#562CD9' },
    { id: '4', value: 4, name: 'TBD', backgroundColor: '#E6DCFF', color: '#562CD9' },
  ],
};

export const influenceOptions = {
  columnTitle: 'Influence',
  options: [
    { id: '1', value: 1, name: 'Low', backgroundColor: '#A8DBFF', color: '#0044C0' },
    { id: '2', value: 2, name: 'Medium', backgroundColor: '#DAEFF6', color: '#1A586B' },
    { id: '3', value: 3, name: 'High', backgroundColor: '#E6DCFF', color: '#562CD9' },
  ],
};

export const stakeholderBreadcrumbsStatic = {
  title: 'Programs overview',
  stakeholderTitle: 'Stakeholder Analysis',
};

export const prioritizationGraphImpactFilter: FilterOptions[] = [
  {
    id: 'impact_category',
    subtitle: 'Impact category',
    options: [
      { id: 'processAvg', value: 'Process', displayName: 'Process', columnName: 'impact category' },
      { id: 'peopleAvg', value: 'People', displayName: 'People', columnName: 'impact category' },
      {
        id: 'technologyAvg',
        value: 'Technology',
        displayName: 'Technology',
        columnName: 'impact category',
      },
    ],
  },
];

export const stakeholderMetricsTitleContent = {
  label:
    'Click on this info icon to learn more about the “stakeholders to focus on” widget and how to best use its data and information.',
  tooltipContent: (
    level01
  ) => `Determining which ${level01} to prioritize is based on several factors including their estimated number of employees, influence, and change intensity. 
Monitor those marked as higher priority and provide them with the support and tools needed to make transformation successful.`,
  cardTitle: (level01) => `${level01} to focus on`,
  subTitle: (level01) =>
    `Support leaders in each ${level01} to help them champion change more effectively.`,
};

export const stakeholderPrioritizationLevelList = [
  { name: levelLabels.level01, level: Levels.Level01 },
  { name: levelLabels.level02, level: Levels.Level02 },
  { name: levelLabels.level03, level: Levels.Level03 },
];

// Stakeholder group association modal
export const shgAssociationModal = {
  header: 'You are trying to delete a stakeholder group with unique associations.',
  option1: 'Option 1',
  option2: 'Option 2',
  desc1: `Either select “<strong>Delete all without reassigning</strong>” below, to delete the stakeholder group. If you choose this option all the change impacts, and the communications associated to this stakeholder group will also be deleted. <strong>You cannot undo this action.</strong>`,
  desc2: `Or select “<strong>Reassign and delete stakeholder group</strong>” below, to assign a new stakeholder group to the change impacts and communications, and then delete the current stakeholder group.`,
  currentStakeholderGroup: 'Current stakeholder group',
  stakeholderGroupToReassign: 'Stakeholder group to reassign',
  deleteAllWithoutReassigning: 'Delete all without reassigning',
  reassignAndDelete: 'Reassign and delete stakeholder group',
  uniqueAssociationsTo: 'Unique associations to:',
  cancel: 'Cancel',
};
