// routes
import { PATH_PAGE } from 'src/routes/paths';

// constants
import { DegreeImpactPeople, TabActiveLevel } from 'src/constants/changeImpact';

// static
import { levelLabels } from 'src/_cmp_static/_cmp_shared';

import { StatusEnum } from 'src/constants/commonValues';

/**
 * ALL STATIC DATA OF CHANGE IMPACT MUST BE PUT IN HERE.
 */

// FOR PAGE HEADER
export const cIMainHeading = {
  title: 'Change impact analysis',
  subtitle:
    'Change impacts are the effects of business changes on each stakeholder group/person. Examples of change impacts include current state to future state process changes, adoption of new technologies, and changes to roles or ways of working. Change impact analysis informs the choice of change management interventions, such as engagement and training.',
};

export const cIMainHeadingProgram = {
  title: 'Change Impact Analysis​',
  subtitle:
    'Business changes can have huge impacts on your organization, it’s people, and their performance. Tracking and analyzing those impacts helps change practitioners strategically choose, develop, and deploy change impact intervention plans and tactics. Ones that can mitigate negative effects and replicate positive ones across your change programs and projects. ',
};

export const cIActionButtonTitle = {
  save: 'Create',
  update: 'Save changes',
};

// FOR CI PROJECT INSIGHTS CARD
export const changeImpactsInsights = {
  title: 'Change Impacts Insights—What you must know',
  subTitle:
    "Here's the key change impacts information you need to focus on for better communication and managing stakeholder concerns.",
  'impacts-insights-1': `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}`,
  'impacts-insights-3': `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.cmpStakeholderAnalysis}${PATH_PAGE.stakeholderDetail}`,
  defaultLink: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}`,
  cardData: [
    {
      id: 'highestCICurrMonth',
      title: 'Highest change impact this month',
      label: 'No significant impacts; all changes manageable this month.',
      descriptionType: 'success',
      status: 'Success',
      icon: 'material-symbols:warning-outline',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}/{impactId}`,
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review highest change impact this month.',
    },
    {
      id: 'mostImpactedCategoryCurrMonth',
      title: 'Most impacted category this month',
      label: 'No category significantly impacted this month.',
      descriptionType: 'infoText',
      status: 'infoTeal',
      icon: 'material-symbols:category-outline',
      actionButtonTitle: 'Review',
      link: '#ciSummary',
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review most impacted category this month.',
      disabled: true,
      hideActionButton: true,
    },
    {
      id: 'mostImpactedLevel04Data',
      title: 'Most impacted stakeholder group',
      label: 'Change impacts evenly distributed among groups this month.',
      descriptionType: 'success',
      status: '',
      icon: 'material-symbols:groups-outline-rounded',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.cmpStakeholderAnalysis}?levelID={level04Id}#stakeholderPrioritizationGraph`,
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review most impacted stakeholder group right now.',
    },
  ],
};

// FOR CI PROGRAM INSIGHTS CARD
export const programCIInsights = {
  title: 'Key Takeaways—What you must know',
  subTitle:
    'These change impact insights will help you see and address the top change issues your groups are facing and need support solving.',
  defaultLink: `${PATH_PAGE.cmpMyPrograms}/{programId}`,
  cardData: [
    {
      id: 'highestCICurrMonth',
      label: 'No significant impacts; all changes manageable this month.',
      descriptionType: 'success',
      status: 'Success',
      icon: 'material-symbols:warning-outline',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}/{impactId}`,
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review highest change impact this month.',
    },
    {
      id: 'mostImpactedCategoryCurrMonth',
      label: 'No category significantly impacted this month.',
      descriptionType: 'infoText',
      status: 'infoTeal',
      icon: 'material-symbols:category-outline',
      actionButtonTitle: 'Review',
      link: '#ciSummary',
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review most impacted category this month.',
      disabled: true,
      hideActionButton: true,
    },
    {
      id: 'mostImpactedLevel03Data',
      label: 'Change impacts evenly distributed among groups this month.',
      descriptionType: 'success',
      status: '',
      icon: 'material-symbols:groups-outline-rounded',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpStakeholderAnalysis}?levelID={level03Id}#stakeholderPrioritizationGraph`,
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
      altText: 'Click button to review most impacted stakeholder group right now.',
    },
  ],
};

// FOR CI SUMMARY DATA
export const cISummaryHeading = {
  title: 'Change impacts summary',
  description:
    'This visualization helps you identify where to effectively direct and distribute change impact intervention efforts. Monitor how the average impact score and number of impacts evolve to inform change plan decisioning and adjustment.',
  subtitle: `	
  Use this visualization to determine where to prioritize your focus, time, and energy to plan for and mitigate change impacts. Adjust your change plan based on how your average impact score and number of change impacts evolve month-to-month.`,
  overallCIScoreDataTitle: 'Overall Change Impact Score',
  category: 'Category',
  average: 'Average',
  numOfImpacts: 'Number of impacts',
  totalImpacts: 'Total number of impacts:',
  altTextChangeImpactSummary:
    'Graph showing levels of impact upon people, processes and technology.',
};

export const overallCIRecommendationData = {
  title: 'Recommendations',
  buttonTitle: 'Read more',
  icon: 'ic:outline-school',
  iconColor: '#3280FC',
  recommendation:
    'The impact of this project on People is High. Consider learning, communications, coaching, and behavior change.',
  altText: 'Click button to read more about the recommendation.',
};

export const ciMultiDescImpactLevel = [
  {
    impactLevel: DegreeImpactPeople.VeryHigh,
    description: [
      {
        title: 'Experience coaching',
        description:
          'Offer one-on-one or small-group coaching sessions to help employees navigate the change.',
      },
      {
        title: 'Scenario-based learning',
        description:
          'Leverage real-life situations or challenges to teach employees how to respond effectively.',
      },
      {
        title: 'Psychological safety and well-being sessions',
        description:
          'Create a supportive environment where employees feel safe expressing concerns and navigating change.',
      },
    ],
  },
  {
    impactLevel: DegreeImpactPeople.High,
    description: [
      {
        title: 'Townhalls',
        description: 'Host open forums for leadership to address concerns and share updates.',
      },
      {
        title: 'Coaching and mentorship programs',
        description:
          'Provide guidance and support to colleagues through leadership- and/or experienced employee-led coaching and mentorship programs.',
      },
      {
        title: 'Change ambassador',
        description:
          'Lead discussions, gather feedback from employees, and act as liaisons between staff and leadership.',
      },
    ],
  },
  {
    impactLevel: DegreeImpactPeople.Medium,
    description: [
      {
        title: 'Day-in-the-life experience',
        description:
          'Show how daily workflows will evolve through visualization. Help employees understand the impact of the change.',
      },
      {
        title: 'Recognition shoutouts',
        description:
          'Use internal channels to recognize who demonstrates positive adaptation to the change publicly.',
      },
      {
        title: 'Managerial coaching',
        description:
          'Offer targeted coaching for managers to equip them with the skills to support their teams through change.',
      },
    ],
  },
  {
    impactLevel: DegreeImpactPeople.Low,
    description: [
      {
        title: 'Interactive forums',
        description:
          'Have forums where employees can ask questions, receive updates, and access FAQs.',
      },
      {
        title: 'Manger-led huddles',
        description:
          'Host team experience reflection sessions to foster transparency and address concerns.',
      },
      {
        title: 'What’s Your Story?" campaign',
        description:
          'Encourage employees to share stories about how the changes positively impacted their experience.',
      },
    ],
  },
  {
    impactLevel: DegreeImpactPeople.VeryLow,
    description: [
      {
        title: 'Change snapshot',
        description: "Summarize what's changing through bullet points or infographics.",
      },
      {
        title: 'Myth-busting emails',
        description:
          'Develop brief communications debunking common misconceptions about the change.',
      },
      {
        title: 'Experience enhancement reminders',
        description:
          'Use pop-up notifications or intranet posts to highlight how small changes improve daily work experiences.',
      },
    ],
  },
];

export const ciImpactLevel = [
  {
    impactLevel: DegreeImpactPeople.VeryHigh,
    description:
      'dedicated and high-touch learning, coaching, communications, behavior change, and new ways of working, plus culture change.',
  },
  {
    impactLevel: DegreeImpactPeople.High,
    description: 'learning, communications, coaching, and behavior change.',
  },
  {
    impactLevel: DegreeImpactPeople.Medium,
    description: 'learning, communications, and coaching.',
  },
  {
    impactLevel: DegreeImpactPeople.Low,
    description:
      'communicating changes for awareness purposes as part of regular communications, without the need for dedicated sessions or extensive materials.',
  },
  {
    impactLevel: DegreeImpactPeople.VeryLow,
    description:
      'communicating changes for awareness purposes as part of regular communications, without the need for dedicated sessions or extensive materials.',
  },
  {
    impactLevel: DegreeImpactPeople.NoImpact,
    description:
      'ensuring there is no disruption, and keep stakeholders informed. Regularly verify that their roles and activities remain unaffected throughout the change journey.',
  },
];

export const averageImpact = 'Average impact:';

// FOR CI PERCEPTION DATA
export const ciPerceptionData = {
  title: 'Change Impacts Perception by Stakeholder Group',
  subTitle:
    'Use this visualization to determine the balance of stakeholder change perceptions. Identify stakeholder groups to engage with and understand their negative perceptions. Then adjust your change intervention plans to increase acceptance of the transformation vision.',
  altTextChangeImpactPerception:
    'Graph showing whether stakeholder groups are perceiving change impacts as positive, neutral or negative.',
};

export const overallPerceptionRecommendationData = {
  title: 'Recommendations',
  buttonTitle: 'Read more',
  icon: 'ic:outline-fitness-center',
  iconColor: '#3280FC',
  recommendation: "Track your stakeholders' perceptions of change to respond in real time.",
  altText: 'Click button to read more about the recommendation.',
};

export const perceptionColors = [
  {
    name: 'Negative',
    color: '#BDADF0',
  },
  {
    name: 'Positive',
    color: '#5FBBD8',
  },
  {
    name: 'Neutral',
    color: '#562CD9',
  },
];

// FOR CI BUTTON TITLES
export const cIDropdownButtonTitle = {
  filter: 'Filter Options',
  organization: 'Organization',
  showResults: 'Show 110 results',
  backButton: 'Back',
  previousButton: 'Previous uploads',
};

// FOR CI TABLE DATA
export const cITableData = {
  title: 'List of Change Impacts',
  subtitle:
    'Delve deeper to explore the full scope of change impacts by adding or filtering columns to explore the full scope of change impacts.​',
};

export const cIBulkUploadHeading = {
  title: 'Bulk Upload - Change Impacts',
  subTitle: ``,
};

// FOR STATUS DESCRIPTION OF INSIGHTS STATIC DATA
export const cIStatusDescriptionData = {
  statusDescription: [
    { id: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2788', description: '316 Change Impacts' },
    { id: '92DBDB72-FB83-47E4-A61E-DB3E3B194D9B', description: '55 Change Impacts' },
  ],
};

// FOR FILTER OPTIONS
export const cIOrganizationFilterOptions = [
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

// FOR INFO MODAL DATA
export const customNote = {
  level: 'Note:',
  detail:
    'Values are rounded for display purposes. Actual values are used internally for accurate categorization.',
};
export const cIInfoModalData = {
  cISummaryInfo: {
    intro: 'How to Interpret This Visualization',
    description:
      'This visualization helps prioritize change impact areas across stakeholder groups. Impact scores are calculated based on the average impact of individual change impacts, and the display format varies by view which can be toggled using the Category, Organization, and Personas tabs.​',
    data: [
      {
        id: '1',
        title: 'Category Tab',
        list: [
          {
            detail:
              'Scores adjust dynamically based on selected filters, offering a comparative overview of impacted categories and subcategories.',
          },
          {
            detail:
              'Click on each category to see pop-up displaying average impact scores for each stakeholder group.',
          },
          {
            detail:
              'The pop-up provides a list of changes impacting the category and affected stakeholders',
          },
          { detail: 'Suggested actions are shown, tailored to the impact level.' },
        ],
      },
      {
        id: '2',
        title: 'Heatmaps - Organization and Personas Tabs',
        list: [
          {
            detail: 'Impact levels are shown relative to the selected set of impacted groups.',
          },
          { detail: 'Helps identify which areas are most affected in relation to others.' },
          {
            detail:
              'Scores recalculate dynamically when filters are applied, reflecting relative impact within the selected stakeholders.',
          },
          { detail: 'Darker shades = higher impact, aiding quick comparisons.' },
          {
            detail:
              'Hover over a subcategory to see suggested actions based on the average impact score of selected groups.',
          },
        ],
      },
      {
        id: '3',
        title: 'Impact Score Ranges',
        list: [
          {
            level: 'Very high (4.1 - 5.0):',
            detail: 'Fundamental changes required.',
          },
          {
            level: 'High (3.1 - 4.0):',
            detail: 'Significant changes required.',
          },
          {
            level: 'Medium (2.1 - 3.0):',
            detail: 'Moderate changes required.',
          },
          {
            level: 'Low (1.1 - 2.0):',
            detail: 'Minor changes required.',
          },
          {
            level: 'Very low (0.1 - 1.0):',
            detail: 'Minimal changes required.',
          },
          {
            level: 'No impact (0.0):',
            detail:
              'No changes required. Please note, heatmaps may display "No Impact" for any group that is minimally affected relative to other selected groups​',
          },
        ],
      },
      {
        id: '4',
        title: 'Note:',
      },
    ],
  },
  cIPerceptionInfo: {
    intro: 'How to interpret this visualization',
    description:
      'A group of people usually have a mix of change perceptions. This rating represents the majority within a stakeholder group. It will help you monitor, plan for, and mitigate change impacts.',
    list: [
      {
        level: 'Positive: ',
        detail:
          'Stakeholders are happy or excited about the change. They are experiencing or expecting a positive impact on their work (e.g., ease of use of a new platform, efficiencies, greater clarity of roles). ​',
      },
      {
        level: 'Neutral:',
        detail:
          'Stakeholders are indifferent to the change or believe it will have no impact on how they work.',
      },
      {
        level: 'Negative:',
        detail:
          'Stakeholders are rejecting or fearful of change. They are experiencing or expecting a negative impact on their work (e.g., increase to workload, decreased clarity of processes, impact on job security). They may also not understand the change rationale—considering it a waste of resources.',
      },
    ],
  },
};

// FOR NO DATA STATE
export const cINoDataState = {
  cIProjectInsightsNoData: {
    title: 'There is no data to display here.',
    subTitle:
      'There is no data to display here. Work together with the change team to define change impacts and upload them to the platform. To add change impacts, select a project first.',
    cardData: [],
  },
};

// BREADCRUMBS
export const ciBreadCrumbsTitle = {
  changeImpacts: 'Change impacts',
  myPrograms: 'Programs overview',
  add: 'Add change impact',
  edit: 'Edit change impact',
};

export const levelList = [
  { name: levelLabels.level01, level: TabActiveLevel.Level1 },
  { name: levelLabels.level02, level: TabActiveLevel.Level2 },
  { name: levelLabels.level03, level: TabActiveLevel.Level3 },
];

export const ciCategoryCard = {
  subCategory: 'Subcategories',
  impactScore: 'Impact and the score',
  showCategory: 'Show subcategories',
  hideCategory: 'Hide subcategories',
  cardInfo:
    'The highest areas of impact are concentrated in the human and operational aspects, while technology requires more attention to support the broader transformation goals.',
};

export const processData = [
  {
    title: 'People',
    chipLabel: 'Very high | 4.42',
    status: StatusEnum.VeryHigh,
    chipColor: '#FFFFFF',
    bgColor: '#3D0099',
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'People has the highest influence on the project, especially in areas like culture and behavior, employee experience, and leadership. These subcategories are critical, as they significantly affect stakeholders such as HR and leadership teams, who are integral to driving change and ensuring employee engagement during the transformation.',
    data: [
      {
        label: 'Culture and behaviour',
        levelValue: 'Very high | 5.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Very high | 4.42',
        status: StatusEnum.VeryHigh,
      },
      {
        label: 'Employee experience',
        levelValue: 'High | 4.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'High | 4.42',
        status: StatusEnum.High,
      },
      {
        label: 'Inclusion and diversity',
        levelValue: 'Medium | 3.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Medium | 3.00',
        status: StatusEnum.Medium,
      },
      {
        label: 'Leadership',
        levelValue: 'Low | 2.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Low | 2.30',
        status: StatusEnum.Low,
      },
      {
        label: 'Learning skills',
        levelValue: 'Very Low | 1.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Very Low | 1.42',
        status: StatusEnum.VeryLow,
      },
    ],
  },
  {
    title: 'Process',
    chipLabel: 'Medium | 2.18',
    status: StatusEnum.Medium,
    chipColor: '#FFFFFF',
    bgColor: '#8F66FF',
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'Process shows a moderate level of influence, particularly in governance, operational model, and process procedures. Stakeholders in operations and sustainability are experiencing noticeable challenges, as aspects like Sustainability and ways of working are still evolving, impacting their ability to maintain smooth, efficient processes.',
    data: [
      {
        label: 'Culture and behaviour',
        levelValue: 'Very high | 5.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Very high | 4.42',
        status: StatusEnum.VeryHigh,
      },
      {
        label: 'Employee experience',
        levelValue: 'High | 4.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'High | 4.42',
        status: StatusEnum.High,
      },
      {
        label: 'Inclusion and diversity',
        levelValue: 'Medium | 3.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Medium | 3.00',
        status: StatusEnum.Medium,
      },
      {
        label: 'Leadership',
        levelValue: 'Low | 2.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Low | 2.30',
        status: StatusEnum.Low,
      },
      {
        label: 'Learning skills',
        levelValue: 'Very Low | 1.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Very Low | 1.42',
        status: StatusEnum.VeryLow,
      },
    ],
  },
  {
    title: 'Technology',
    chipLabel: 'Very Low | 0.67',
    status: StatusEnum.VeryLow,
    chipColor: '#3D0099',
    bgColor: '#D3CCFF',
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'In contrast, Technology has a relatively low impact. This highlights the need for more focus on areas like data analytics, security, and systems and platforms, which are critical for IT teams. These stakeholders are significantly impacted by the underdevelopment of the technological infrastructure, which is essential for integrating SAP systems with evolving business needs.',
    data: [
      {
        label: 'Culture and behaviour',
        levelValue: 'Very high | 5.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Very high | 4.42',
        status: StatusEnum.VeryHigh,
      },
      {
        label: 'Employee experience',
        levelValue: 'High | 4.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'High | 4.42',
        status: StatusEnum.High,
      },
      {
        label: 'Inclusion and diversity',
        levelValue: 'Medium | 3.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Medium | 3.00',
        status: StatusEnum.Medium,
      },
      {
        label: 'Leadership',
        levelValue: 'Low | 2.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Low | 2.30',
        status: StatusEnum.Low,
      },
      {
        label: 'Learning skills',
        levelValue: 'Very Low | 1.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Very Low | 1.42',
        status: StatusEnum.VeryLow,
      },
    ],
  },
];

export const CI_RECOMMENDATION = {
  ReadButton: 'Read more',
};

export const actionTitle = {
  addImpact: 'Add impact',
  manageData: 'Update change impacts data for this project',
};

// MOST SIGNIFICANT IMPACT
export const mostSignificantImpactLabels = {
  header: 'Most significant change impact',
  workdayMigration: 'Workday migration',
  impactScore: 'Impact | Score',
  noOfImpactedGroup: (stakeholderName: string) => `# of impacted groups (${stakeholderName})`,
  noOfImpactEmployees: `# of impacted employees`,
  riskImpact: 'Risk',
  noOfPlannedComs: '# of planned change interventions',
  noAssignedInter: '# of assigned intervention types',
  mostImpactedSub: 'Most impacted subcategory',
  exploreBtn: 'Explore more',
  additionalSignificantCI: 'Additional significant change impacts',
  errorMessage: 'An error occurred while loading data. If the error persists, please',
  noImpactDescription: 'There are no change impacts',
  noImpactTitle: 'None',
  errorInsufficientMessage:
    'Please make sure all your program and project data has been uploaded. If you need any help, please',
};
export const categoryDefaultLabels = {
  people: {
    employeeExperience: null,
    leadership: null,
    cultureAndBehavior: null,
    learningOrSkilling: null,
    IDE: null,
  },
  process: {
    governance: null,
    opModel: null,
    orgDesign: null,
    processAndProcedures: null,
    sustainability: null,
    rolesAndResponsibilities: null,
    waysOfWorking: null,
  },
  technology: {
    dataAndAnalytics: null,
    insightsAndReporting: null,
    security: null,
    systemsAndPlatforms: null,
    toolsAndTemplates: null,
  },
};
