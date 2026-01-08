import { PATH_PAGE } from 'src/routes/paths';

export const projectInsightsData = {
  title: 'Project Insights—What you must know',
  subTitle:
    'Here is the key information you need to know about your project to help optimize change and transformation.',
  data: [
    {
      id: 'mostImpactedShgData',
      title: 'Most impacted stakeholder group',
      label: 'No stakeholder group significantly impacted this month.',
      descriptionType: 'infoText',
      status: 'infoTeal',
      icon: 'material-symbols:groups-outline-rounded',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.cmpStakeholderAnalysis}?levelID={level04Id}#stakeholderPrioritizationGraph`,
      color: 'grey',
      iconColor: 'blue',
      actionButtonIcon: 'mdi:arrow-forward',
    },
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
    },
    {
      id: 'level04NeedsAttention',
      title: 'Needs attention',
      label: 'All stakeholder groups currently aligned and engaged.',
      descriptionType: 'success',
      status: '',
      icon: 'tabler:bell-ringing',
      actionButtonTitle: 'Review',
      link: `${PATH_PAGE.cmpMyPrograms}/{programId}${PATH_PAGE.cmpMyProjects}/{projectId}${PATH_PAGE.cmpStakeholderAnalysis}/${PATH_PAGE.stakeholderDetail}/{stakeholderId}`,
      color: 'grey',
      iconColor: 'red',
      actionButtonIcon: 'mdi:arrow-forward',
    },
  ],
};

export const noProjectInsightData = 'No data to display.';

export const projectOverviewCalendarHeader = {
  title: 'Communications and Engagement Calendar',
  description:
    'The communication calendar offers an overview of all past and planned events. Apply filters to view events by stakeholder group, event channel or type, and status to prepare for future activities and to coordinate with your change team across different projects.',
  calendarTitle: 'Calendar',
};
