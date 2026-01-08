// routes
import { PATH_PAGE } from 'src/routes/paths';

// constants
import { RiskLevel, Status } from 'src/constants/projects';

export const welcomeHeaderContent = {
  title: 'Welcome {username}, to the Change Platform!',
  logo: '/assets/logos/accenture-logo.svg',
  description: `Deliver your change with confidence. The Change Platform provides change leaders and teams with the information, insights, and tools needed to plan and implement change effectively.`,
};

export const allProjectsFilterOptions = [
  {
    subtitle: 'Status',
    id: 'level',
    options: [
      {
        id: 'high',
        displayName: 'High',
        columnName: 'level',
      },
      {
        id: 'medium',
        displayName: 'Medium',
        columnName: 'level',
      },
      {
        id: 'low',
        displayName: 'Low',
        columnName: 'level',
      },
    ],
  },
  {
    id: 'stakeholderGroup',
    subtitle: 'Stakeholder Group',
    options: [
      {
        id: 'Ascending',
        displayName: 'Ascending',
        columnName: 'stakeholderGroup',
      },
      {
        id: 'Descending',
        displayName: 'Descending',
        columnName: 'stakeholderGroup',
      },
    ],
  },
];

export const tabNames = {
  inProgress: 'In Progress',
  complete: 'Completed',
  draft: 'Drafts',
};

export const filterButtonText = 'Filter by';
export const sortButtonText = 'Sort by';

export const allProjectsSortOptions = [
  {
    id: 'sorting',
    options: [
      {
        id: 'displayNameAsc',
        displayName: 'Ascending',
        columnName: 'displayName',
      },
      {
        id: 'displayNameDesc',
        displayName: 'Descending',
        columnName: 'displayName',
      },
      {
        id: 'percentage',
        displayName: 'Percentage completed',
        columnName: 'progress',
      },
    ],
  },
];

export const directSortingIdMapping = [
  { id: 'displayNameAsc', sortDir: 'asc' },
  { id: 'displayNameDesc', sortDir: 'desc' },
];

export const noData = {
  title: 'There is no data to display here',
  subTitle:
    'There is no data to display here. Work together with the change team to conduct the analysis. To do this, select a project first.​',
};

export const programActionButtonTitle = {
  create: 'Create new program',
};

export const insights = {
  title: 'Program Insights—What you must know',
  subTitle:
    'Here is the key information you need to know about your program to help optimize change and transformation.',
  data: [
    {
      id: 'mostImpactedShgData',
      title: 'Most impacted sub-business area',
      label: 'No stakeholder group significantly impacted this month.',
      descriptionType: 'success',
      status: 'Success',
      icon: 'material-symbols:groups-3-outline',
      actionButtonTitle: 'Review',
      color: 'grey',
      iconColor: 'blue',
      isStakeholderCountCard: true,
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpStakeholderAnalysis}?levelID={level03Id}#stakeholderPrioritizationGraph`,
      ariaLabel: 'Click button to review the most impacted stakeholder group right now.',
    },
    {
      id: 'highestCICurrMonth',
      title: 'Highest change impact this month',
      label: 'No significant impacts; all changes manageable this month.',
      descriptionType: 'infoText',
      status: 'infoTeal',
      icon: 'material-symbols:warning-outline',
      actionButtonTitle: 'Review',
      color: 'grey',
      iconColor: 'blue',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}/{impactId}`,
      ariaLabel: 'Click button to review the highest change impact this month.',
    },
    {
      id: 'level03NeedsAttention',
      title: 'Needs attention',
      label: 'All stakeholder groups currently aligned and engaged.',
      descriptionType: 'success',
      status: '',
      icon: 'tabler:bell-ringing',
      actionButtonTitle: 'Review',
      color: 'grey',
      iconColor: 'red',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpStakeholderAnalysis}?levelID={level03Id}#stakeholderPrioritizationGraph`,
      ariaLabel: 'Click button to review what part of your change program needs attention.',
    },
  ],
};

export const headerContent = {
  title: 'Programs Overview',
  logo: '',
  description:
    'Monitor your programs at a glance or dive deeper into each one. Get the change guidance, data, and insights you and your teams need to keep programs on track and transformation successful.',
};

export const recentPrograms = {
  title: 'My programs',
  subtitle: '',
};

export const breadCrumbsTitle = {
  myPrograms: 'My programs',
  add: 'Create new program',
  edit: 'Edit program',
};

export const noProgramsLabels = {
  header: 'No programs available.',
  noProgramsError: 'No programs',
  subHeader: 'Currently there are no programs that have been assigned to you.',
  createProgram: 'Create new program',
  createProgramNoAccess:
    'There are no programs created yet or currently assigned to you. Or there may be technical issues.',
  contactSupport: 'Contact support',
  ariaLabel: 'Click button to contact support.',
  draftTitle: 'Programs are currently in draft.',
  draftOnlySubtitle:
    'You have programs in draft. Click the draft tab to review them, or you can create a new one.',
  completedTitle: 'Programs are completed.',
  completedOnlySubtitle: 'You have completed all programs. If you want, you can create a new one.',
  draftAndCompletedSubtitle:
    'You have programs in draft. Click the draft tab to review them, or you can create a new one.',
};

export const programErrorMessages = {
  duplicateTitleError:
    'There is already a program with that title. Please provide an alternative one.',
};

export const mockPrograms = [
  {
    programId: 'test123',
    id: 'id_1',
    title: 'Test Mock Data 1',
    description: 'This is test mock data 1 sample only',
    modifiedOn: '2024-06-05',
    riskLevel: RiskLevel.Low,
    percentCompleted: 100,
    status: Status.Complete,
    ciCount: 1,
    commsCount: 2,
    sgCount: 3,
  },
  {
    programId: 'test1234',
    id: 'id_2',
    title: 'Test Mock Data 2',
    description: 'This is test mock data 2 sample only',
    modifiedOn: '2024-06-05',
    riskLevel: RiskLevel.High,
    percentCompleted: 0,
    status: Status.Complete,
    ciCount: 1,
    commsCount: 2,
    sgCount: 3,
  },
];

export const noDataMessage = (
  activeProgram: string,
  content: string,
  buttonTitle: string,
  activeLabel?: string
) => ({
  title: `There are no ${content} insights here yet.`,
  loadingTitle: `The ${content} can’t be displayed yet.`,
  emptyDataTitle: `The ${content} can’t be displayed yet.`,
  errorLoadingTitle: `There is an error loading the ${content}`,
  noCompletedTitle: `There are no completed ${content} here yet.`,
  noTitle: `There are currently no ${activeLabel} ${content} here.`,
  description:
    'Use these key metrics to monitor your change  progress, inform decision-making, and take action.',
  descriptionRestricted: `To see ${content} insights, additional data is required. Please contact support.`,
  loadingDescription: 'Try refreshing the page. If the problem persists, contact support.',
  tableErrorDescription:
    'The server is experiencing a problem. Please try again and refresh the page.',
  emptyDataDescription:
    'The underlying data is being processed. Please come back later and refresh to check. Data processing time varies depending on size of uploaded data.',
  stakeholderEmptyDataDescription:
    'The underlying data is being processed. Please come back later and refresh to check. Data processing time varies depending on size of stakeholder groups.',
  changeImpactsEmptyDataDescription:
    'The underlying data is still being processed. Please come back later and refresh. Data processing time varies depending on the size of uploaded data.',
  communicationsEmptyDataDescription:
    'The underlying data is being processed. Please come back later and refresh to check. Data processing time varies depending on size of uploaded data.',
  noCompletedDescription: `Completed ${content} will be shown once the project owner moves an in-progress project to completion.`,
  noCompletedStatus: `To see completed ${content}, you must first complete a ${content.substring(0, content.length - 1)}.`,
  noInProgressStatus: `To see in-progress ${content}, please create a ${content.substring(0, content.length - 1)}.`,
  noDraftStatus: `To see draft ${content} here, you must have a program in draft state.`,
  tableLoadingIcon: 'material-symbols:assignment-late-outline',
  tableErrorIcon: 'material-symbols:data-alert',
  uploadButton: {
    buttonTitle: `Upload ${buttonTitle}`,
    buttonIcon: 'ic:outline-cloud-upload',
    buttonType: 'upload',
  },
  createButton: {
    addCommLink: `${PATH_PAGE.cmpMyPrograms}/${activeProgram}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}?isAddCommunication=true`,
    addImpactLink: `${PATH_PAGE.cmpMyPrograms}/${activeProgram}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}?isAddImpact=true`,
    addProgram: PATH_PAGE.createNewProgram,
    buttonTitle: `Create ${buttonTitle}`,
    buttonIcon: 'ic:outline-add',
    buttonType: 'create',
  },
  supportButton: {
    buttonTitle: 'Contact support for help',
    buttonType: 'support',
  },
  isFilterDataEmptyTitle: 'The filters selected have no results.',
  isFilterDataEmptySubtitle: 'Please change your filters to try again.',
});

export const noDataMessageChangeImpactContent = {
  summary: 'change impact summary',
  perception: 'change impact perception graph',
  table: 'change impact table',
};

export const noDataMessageStakeholderContent = {
  prioritization: 'stakeholder prioritization graph',
  table: 'stakeholder analysis table',
};

export const noDataMessageCommunicationsContent = {
  plannedEngagements: 'planned change interventions graph',
  calendar: 'calendar',
  table: 'communications table',
};

export const createProgramButton = {
  buttonTitle: 'Create new program',
  buttonIcon: 'ic:outline-add',
};

export const isTableLoadingMessage = {
  title: 'Loading...',
  subtitle: 'The data will take a few seconds to load. Please wait.',
};
