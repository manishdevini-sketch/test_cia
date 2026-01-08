import { Theme } from '@mui/material';
import { IOption } from 'src/@types/option';

import { PATH_PAGE } from 'src/routes/paths';

import { FilterOptions } from 'src/stories/components/DropdownButton/DropdownElement';

export const plannedCommunicationsChartData = {
  title: 'Number of change interventions',
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export const commsMainHeadingProgram = {
  title: 'Change interventions',
  subTitle:
    'Change interventions connect teams to the change mission. Monitor change intervention plan effectiveness to elevate change understanding, impact awareness, and benefits program-wide.',
};

export const commsInsightsTitle = {
  title: 'Communications Insights—What you must know',
  subTitle:
    "Here's the key information you need to know to better optimize communication topics, frequency, planning and resourcing.",
};

export const keyTakeawaysTitle = {
  title: 'Key Takeaways—What you must know',
  subTitle:
    'Focus on these program-level communication insights. Direct comms planning and activity adjustments to optimize change understanding and adoption across groups.',
};

export const commsBreadCrumbsTitle = {
  comms: 'Change interventions',
  myPrograms: 'Programs overview',
  addComms: 'Add communication',
  editComms: 'Edit communication',
};

export const filterButton = 'Show results';

export const commsInsightCards = {
  priorityTitle: 'Priority activity',
  priorityStatusDescriptionSuffix: 'days overdue',
  priorityIcon: 'material-symbols:warning-outline',
  priorityIconColor: 'blue',
  priorityColor: 'grey',
  defaultPriorityLabel: 'All communications on track.',
  delayedTitle: 'Activity delayed',
  delayedIcon: 'ic:outline-watch-later',
  delayedIconColor: 'blue',
  delayedColor: 'grey',
  defaultDelayedLabel: 'No communication delays; all communications on schedule.',
  fatigueTitle: 'Risk of communication fatigue',
  fatigueIcon: 'ic:outline-speaker-notes-off',
  fatigueIconColor: 'blue',
  fatigueColor: 'grey',
  buttonText: 'Review',
  buttonIcon: 'mdi:arrow-forward',
  link: '',
  textPriority: 'Click button to review priority activity.',
  textDelayed: 'Click button to review delayed activity.',
  textFatigue: 'Click button to review stakeholder group at risk of communication fatigue.',
  defaultFatigueLabel: 'No signs of communication fatigue this month.',
};

export const commsPlannedRecommendationData = {
  title: 'Recommendations',
  subtitle: 'These stakeholder groups have the highest change intensity in the coming month:',
  icon: 'ic:outline-fitness-center',
  iconColor: '#3280FC',
  actionText:
    'Ensure that stakeholders are informed about next steps on the change journey, have opportunities to provide input/feedback, and are receiving the support they need.',
};

export const commsRecommendationRibbonData = {
  title: 'Recommendations',
  actionButtonTitle: 'Read more',
  icon: 'ic:outline-military-tech',
  iconColor: 'blue',
  subTitle:
    'Here are suggestions for how to improve your stakeholders’ experience of change, based on your change interventions and engagement plan.',
};

export const communicationPlannedTitles = {
  title: 'Planned change interventions',
  subtitle:
    'Use this visualization to determine whether the volume of change interventions and engagement activities is sufficient for the planned intensity of change.',
};

export const communicationsHeader = {
  title: 'Change interventions',
  description:
    'Change interventions activities enable your stakeholders and teams to better understand and support change topics important to their concerns, needs, and impacts.',
};

export const communicationCalendarHeader = {
  title: 'Communications Calendar',
  description:
    'Easily track and stay organized with a comprehensive view of all the change intervention activities and click on the activities to explore further details',
  calendarTitle: 'Calendar',
};

export const communicationCERecommendationButton = {
  text: 'Click button to read more about the recommendation.',
};

export const noCommsInsightData = 'No data to display.';

export const noDataContent = (activeProgram: string, theme: Theme) => ({
  mainTitle: 'My Communications',
  cards: [
    {
      icon: 'healthicons:spreadsheets-outline',
      iconColor: theme.palette.chart.violet[6],
      title: 'No data to display here.',
      description:
        'Work together with the change team to plan communications and engagement, based on the insights from change impact and stakeholder analysis. To start planning, select a project first.​',
      // TODO: Change to where it should link to
      link: `${PATH_PAGE.cmpMyPrograms}/${activeProgram}${PATH_PAGE.changeImpactsAnalysis}`,
      buttonTitle: 'Upload Data',
      buttonIcon: 'mdi:upload-outline',
    },
  ],
});

export const contentTypeOptionsPlannedComms: FilterOptions[] = [
  {
    subtitle: 'Content/event type',
    id: 'contents',
    options: [
      {
        id: 'Audio',
        displayName: 'Audio',
        columnName: 'content',
      },
      {
        id: 'Video',
        displayName: 'Video',
        columnName: 'content',
      },
      {
        id: 'Presentation',
        displayName: 'Presentation',
        columnName: 'content',
      },
      {
        id: 'Article',
        displayName: 'Article',
        columnName: 'content',
      },
      {
        id: 'Announcement',
        displayName: 'Announcement',
        columnName: 'content',
      },
      {
        id: 'FAQs / Job Aid',
        displayName: 'FAQ/job aid',
        columnName: 'content',
      },
      {
        id: 'Newsletter',
        displayName: 'Newsletter',
        columnName: 'content',
      },
      {
        id: '1:1 Meeting',
        displayName: '1:1 Meeting',
        columnName: 'content',
      },
      {
        id: 'Small Group Meeting',
        displayName: 'Small group meeting',
        columnName: 'content',
      },
      {
        id: 'Townhall',
        displayName: 'Townhall',
        columnName: 'content',
      },
      {
        id: 'Other',
        displayName: 'Other',
        columnName: 'content',
      },
    ],
  },
  {
    subtitle: 'Channel/medium',
    id: 'channels',
    options: [
      {
        id: 'Email',
        displayName: 'Email',
        columnName: 'channel',
      },
      {
        id: 'Site Upload / Posting',
        displayName: 'Site upload/posting',
        columnName: 'channel',
      },
      {
        id: 'In-person Event',
        displayName: 'In-person event',
        columnName: 'content',
      },
      {
        id: 'Virtual Event',
        displayName: 'Virtual event',
        columnName: 'content',
      },
    ],
  },
];

export const stakeholderGroupsRowLabel = 'Stakeholder groups';

export const communicationsTableHeader = {
  title: 'Change interventions',
  subtitle:
    'Easily track and stay organized with a comprehensive view of all the change interventions activities and click on the activities to explore further details.',
};

export const commsPlannedGraphInfo = {
  intro: 'How to interpret this visualization',
  description:
    'The bars represent the number of planned and actual change intervention and engagement activities, based on your change interventions and engagement plan. ',
  subDescription: 'The values represent degree of change impact:​',
  list: [
    {
      level: 'Very high:',
      detail:
        '(4.01 to 5): Substantial impacts that require fundamental changes in ways of working, processes or systems.',
    },
    {
      level: 'High:',
      detail: '(3.01 to 4.00): Significant impacts that require material adjustments. ',
    },
    {
      level: 'Medium:',
      detail: '(2.01 to 3.00): Some moderate impacts that require moderate adjustments.',
    },
    {
      level: 'Low:',
      detail: '(1.01 to 2.00): Minor impacts that require minor adjustments.',
    },
    {
      level: 'Very low:',
      detail:
        '(0.01 to 1.00): Minimal impacts that require minor adjustments or have limited implications for existing ways of working, processes or systems.',
    },
  ],
  secondDescription:
    'Comparing the degree of impact and the number of change interventions can help you understand whether stakeholders are receiving sufficient information about the change, relative to change intensity.',
};

export const commsProjectInsightsTooltip = {
  Delayed: `This card shows up to 5 change interventions that have missed their intended timelines.\n\nA change intervention is marked as delayed when:\n\n<ul style = "padding-left: 20px"><li>It hasn’t started but should have (start date < today), or</li>\n<li>It is in progress or under review but the end date has already passed</li></ul>\nIt shows how many days each change intervention is overdue.`,

  Upcoming: `This card displays change interventions that are scheduled to start soon.\n\nThe list adjusts based on selected filters.\n\nThe card indicates how many days remain until they go live.`,

  Completed: `This card includes change interventions marked as “Completed” and categorizes them by completion month.\n\nA change intervention is considered completed in a given month if:\n\n<ul style = "padding-left: 20px"><li>It ended and was marked completed in that month, or</li>\n<li>It was marked completed early in that month</li></ul>\nIt shows how many days ago the comm was completed.`,
};

export const commsProgramInsightsTooltip = {
  Delayed: `This card shows up to 5 change interventions that have missed their intended timelines.\n\nA change intervention is marked as delayed when:\n\n<ul style = "padding-left: 20px"><li>It hasn’t started but should have (start date < today), or</li>\n<li>It is in progress or under review but the end date has already passed</li></ul>\nIt shows how many days each change intervention is overdue.`,

  Upcoming: `This card displays change interventions that are scheduled to start soon.\n\nThe list adjusts based on selected filters.\n\nThe card indicates how many days remain until they go live.`,

  Completed: `This card includes change interventions marked as “Completed” and categorizes them by completion month.\n\nA change intervention is considered completed in a given month if:\n\n<ul style = "padding-left: 20px"><li>It ended and was marked completed in that month, or</li>\n<li>It was marked completed early in that month</li></ul>\nIt shows how many days ago the comm was completed.`,
};

export enum InsightTimeHorizonType {
  THISMONTH = 'This month',
  NEXTMONTH = 'Next month',
  OVERALL = 'Overall',
  PREVIOUSMONTH = 'Previous month',
}
export const insightTimeHorizonUpcoming: IOption[] = [
  { id: '1', name: 'This month', value: InsightTimeHorizonType.THISMONTH },
  { id: '2', name: 'Next month', value: InsightTimeHorizonType.NEXTMONTH },
  { id: '3', name: 'Overall', value: InsightTimeHorizonType.OVERALL },
];

export const insightTimeHorizonCompleted: IOption[] = [
  { id: '1', name: 'Previous month', value: InsightTimeHorizonType.PREVIOUSMONTH },
  { id: '2', name: 'This month', value: InsightTimeHorizonType.THISMONTH },
  { id: '3', name: 'Overall', value: InsightTimeHorizonType.OVERALL },
];

export const commsSubTitle = {
  communication: 'Change intervention',
  daysDelayed: 'Days delayed',
  upcomingText: 'Days until change intervention starts',
  completedText: 'Days since completed',
  targetedGroups: '# of targeted Groups ',
  stakeholderGroup: 'Stakeholder Group',
  targetedEmployees: '# of targeted employees',
  targetedImpact: '# of impacts',
};

export const commsInsightNoData = {
  delayedNoData: 'There are no delayed change interventions.',
  upcomingNoData: 'There are no upcoming change interventions.',
  completedNoData: 'There are no completed change interventions.',
};

export const projectCEInsight = {
  cardData: [
    {
      label: 'Delayed',
      count: '80',
      showTimeHorizon: false,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.daysDelayed,
      toolTipInfo: commsProjectInsightsTooltip.Delayed,
      toolTipTitle: 'Delayed change interventions',
      NoDataText: commsInsightNoData.delayedNoData,
    },
    {
      label: 'Upcoming',
      count: '80',
      showTimeHorizon: true,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.upcomingText,
      toolTipInfo: commsProjectInsightsTooltip.Upcoming,
      toolTipTitle: 'Upcoming change interventions',
      insightTimeHorizon: insightTimeHorizonUpcoming,
      NoDataText: commsInsightNoData.upcomingNoData,
    },
    {
      label: 'Completed',
      count: '80',
      showTimeHorizon: true,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.completedText,
      toolTipInfo: commsProjectInsightsTooltip.Completed,
      toolTipTitle: 'Completed change interventions',
      insightTimeHorizon: insightTimeHorizonCompleted,
      NoDataText: commsInsightNoData.completedNoData,
    },
  ],
};

export const programCEInsight = {
  cardData: [
    {
      label: 'Delayed',
      count: '80',
      showTimeHorizon: false,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.daysDelayed,
      toolTipInfo: commsProgramInsightsTooltip.Delayed,
      toolTipTitle: 'Delayed change interventions',
      NoDataText: commsInsightNoData.delayedNoData,
    },
    {
      label: 'Upcoming',
      count: '80',
      showTimeHorizon: true,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.upcomingText,
      toolTipInfo: commsProgramInsightsTooltip.Upcoming,
      toolTipTitle: 'Upcoming change interventions',
      insightTimeHorizon: insightTimeHorizonUpcoming,
      NoDataText: commsInsightNoData.upcomingNoData,
    },
    {
      label: 'Completed',
      count: '80',
      showTimeHorizon: true,
      column: commsSubTitle.communication,
      subColumn: commsSubTitle.completedText,
      toolTipInfo: commsProgramInsightsTooltip.Completed,
      toolTipTitle: 'Completed change interventions',
      insightTimeHorizon: insightTimeHorizonCompleted,
      NoDataText: commsInsightNoData.completedNoData,
    },
  ],
};
