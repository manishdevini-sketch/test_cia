export const title = 'Change intensity';
export const description =
  'See and plan for large shifts in change intensity across your enterprise.';

export const infoTitle =
  'Click on this info icon to learn more about the change intensity widget and how to best use its data and information.';
export const infoDescription = `Change intensity is the overall volume of changes at any given time and the degree of impact they are having on your people. Be sure your stakeholders are supported at higher levels of change intensity.`;

export const infoSupportDescription = (level01) =>
  `The graph shows change intensity across your enterprise. Change intensity is the overall volume of changes at any given time and the degree of impact they are having on your people. 
Be sure each ${level01} is supported at higher levels of change intensity.`;

export const noDataDescription = 'There is no change intensity data available right now. ';

export const chartLabel =
  'Graph shows enterprise change intensity levels over time (month to month). Click on the chart dots to show the month’s intensity level and change from prior month. y axis is intensity level from 0 to 1000. x axis is time month to month.';

export const learnMoreInChatLabel = 'Learn more with Corbis';

export const chatMetricsMessage =
  'When are we expecting the highest intensity of changes to occur?';
export const messageModalDisplay = 'Youre opening an AI chat about change intensity.';
export const messageChatDisplay =
  'You started a chat about change intensity from the insights dashboard.';

export const tableTitle = (level01) => `Most impacted ${level01}`;
export const tableRowMonth = 'This month:';
export const tableNextMonth = 'Next month:';
export const tableOverall = 'Overall:';

export const peakChange = 'Peak change intensity';

export const chatMetricsMessageChatRow = ({ groupName }) =>
  `How much change is coming up for ${groupName} stakeholders?`;
export const messageModalDisplayChatRow = ({ groupName }) =>
  `You're opening an AI chat about change intensity and the ${groupName} group.`;
export const messageChatDisplayChatRow = ({ groupName }) =>
  `You started a change intensity chat about the ${groupName} group from the insights dashboard.`;
