import { IOption } from 'src/@types/option';

export const buttonTitle = {
  selectAll: 'Select all',
  deselectAll: 'Deselect all',
};

export const modalButtonTitles = {
  confirm: 'Add',
  cancel: 'Cancel',
};

export const noMatchMessage = {
  keywordMessage: 'Your keyword search delivered zero matches.',
  tryAgainMessage: 'Try again with different keywords.',
};

// comms
export const commsNoMathcMessage = {
  keywordMessage: 'Keywords used do not match any results.',
  tryAgainMessage: 'Please search again using different keywords.',
};

// custom table header
export const staticHeaderManupulation = {
  level04: 'Level 4',
  level04Name: 'Name',
};

export const allStakeholderAdded = 'All stakeholders are added.';
export const allLocationsAdded = 'All Locations are added.';

export const selectPlaceholder = 'Select an option';

export const tooltipTitle = 'How to add items';
export const stakeholderTooltipTitle = 'How to add stakeholder groups';
export const bphtooltipTitle = 'How to add business process';

// stakeholder group parts
export const stakeholderNotificationAlertMessage = 'Select one or multiple stakeholder groups.';
export const stakeholderClassifySelectionAlertMessage = 'Choose a perception of change';
export const stakeholderModalTitle = 'Add stakeholder groups';
export const stakeholderButtonText = 'Add stakeholder group';
export const stakeholderNoDataText =
  'A minimum of one stakeholder group is needed per change impact.';
export const stakeholderNoDataErrorText = 'Please add a stakeholder to continue';
export const stakeholderNoDataTextForComm =
  'A minimum of one stakeholder group is needed per communication.';
export const stakeholderTooltipText = `Choose if you want to find organization or persona and the related filter options.

Select all stakeholders you need to add.

Assign a perception of change level to your selected stakeholders and add them.`;
export const stakeholderFilterTitle = 'Filter by:';
export const stakeholderSelectionTitle = (clientLabel) =>
  `Step 1: Select one or multiple ${clientLabel}`;
export const stakeholderClassifySelectionTitle = (clientLabel) =>
  `Step 2: Choose a perception of change for selected ${clientLabel}:`;
export const stakeholderClassifySelectionDescription = (clientLabel) =>
  `You will be able to edit individually once ${clientLabel}s are added.`;

export enum CategoryListFilterType {
  ORGANIZATION = 'organization',
  PERSONA = 'persona',
}

export const filterCategories: IOption[] = [
  { id: '1', name: 'Organization', value: CategoryListFilterType.ORGANIZATION },
  { id: '2', name: 'Persona', value: CategoryListFilterType.PERSONA },
];

// sub business area parts
export const subBusinessAreaNotificationAlertMessage = 'Select one or multiple sub-business areas.';
export const subBusinessAreaModalTitle = 'Choose one or multiple sub-business areas';
export const subBusinessAreaButtonText = 'Add sub-business areas';
export const subBusinessAreaNoDataText =
  'A minimum of one sub-business area is needed per change impact.';
export const subBusinessAreaTooltipText =
  'First select an organization option. Next select a business area option. Then Search or scroll to find and select one or multiple sub-business areas.';
export const subBusinessAreaFilterTitle =
  'Search for and filter your  sub-business areas using the following options:';
export const subBusinessAreaSelectionTitle =
  'Select one or multiple sub-business areas for your stakeholder group.';

// location parts
export const locationNotificationAlertMessage = 'Select one or multiple locations.';
export const locationModalTitle = 'Add locations';
export const locationButtonText = 'Add location';
export const locationNoDataText = 'A minimum of one location is needed per change impact.';
export const locationTooltipTitle = 'Add locations';
export const locationTooltipText = 'Add all the locations related to this change impact.';
export const locationFilterTitle =
  'Search for and filter your locations using the following options:';
export const locationSelectionTitle = (clientLabel) => `Select one or multiple ${clientLabel}`;
export const communicationlocationTooltipText =
  'Add all the locations related to this communication.';
export const communicationlocationNoDataText =
  'A minimum of one location is needed per communication';
export const communicationlocationErrorText = 'Please add a location to continue';

// business process parts
export const bphNotificationAlertMessage = 'Select one or multiple sub-processes.';
export const bphButtonText = 'Add business process';
export const bphNoDataText = 'A minimum of one business process is needed per change impact.';
export const bphModalTitle = 'Add business process';
export const bphTooltipText = 'Add all the business process related to this change impact.';
export const bphFilterTitle =
  'Search for and filter your  sub-processes using the following options:';
export const bphSelectionTitle = (clientLabel) => `Select one or multiple ${clientLabel}`;

export const onlyLocationAlertMsgText =
  'At least one location associated with the impacted stakeholder group must remain. Please ensure one location is selected before removing this one.';
