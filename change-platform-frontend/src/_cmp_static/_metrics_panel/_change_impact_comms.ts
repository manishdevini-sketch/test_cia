export const mockCommunicationsError = false;

export const title = 'Communications';
export const descriptionError =
  'An error occurred while loading data. We are unable to show relevant data or information.';
export const descriptionSuccess =
  'Be sure your change activities are supported by impactful communications.';
export const descriptionNoData = 'There is no communications data available right now.';

export const tooltipLabel =
  'Click on this info icon to learn more about the "project risk profile" widget and how to best use it’s data and information.';
export const tooltipTitle = 'Communications';
export const tooltipDescription =
  'Communications are vital to achieving positive change experiences. Planned changes should always be supported by planned communications. Make sure your percentage of change impacts with communications is high but be watchful of overcommunicating and causing communications fatigue.';

export const commsChanges = 'Change impacts with communications';
export const commsGroups = (level01) => `${level01} receiving the most communications`;

export const chatMetricsMessage = 'View communications';
export const commsChatMetricsMessage = 'Show me a summary of communications for the enterprise.';
export const messageModalDisplay = "You're opening an AI chat about communications.";
export const messageChatDisplay =
  'You started a chat about communications from the insights dashboard.';

export const plannedCommunications = (
  changeImpactsCount,
  plannedCommunicationsCount
) => `Out of ${changeImpactsCount} change impacts, none are supported by communications. There are ${plannedCommunicationsCount} planned
  communications.`;
