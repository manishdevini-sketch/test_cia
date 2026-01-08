export const noProgramTitle = (isProgram) =>
  `There is no ${isProgram ? 'program' : 'project'} data.`;
export const noProgramMessage = (isProgram) =>
  `To compare ${isProgram ? 'programs' : 'projects'} and view change management recommendations, there must be data. If you have editing rights, please create ${isProgram ? 'programs' : 'projects'}, upload relevant data, and come back.`;
export const noStakeholdersTitle = 'There is no stakeholder data.';
export const noStakeholdersMessage =
  'To compare stakeholders and view change management recommendations, there must be data. If you have editing rights, please add stakeholders, relevant data, and come back.';
export const failedAPIReqErrorMessage = (status) =>
  `Sorry, there is a problem generating this response, please try again. If this problem persists, please contact support for help with error code ${status}.`;
export const problemTitle = 'There is a problem';

export const noChangeIntensityTitle = 'There is no change impact data.';
export const noChangeIntensityMessage =
  'There appears to be no changes happening in the next several months. If you think this is inaccurate, and you have editing rights, please add change impacts, relevant data, and come back.';

export const NO_DISCOVERABILITY_DATA =
  'There is insufficient program, project, and/or stakeholder data to provide an accurate response. If you have permissions, please go to programs to upload or manually input more information.';
export const NO_DATA_PILLS = ['Explore best practices', 'Learn more about Corbis'];

// eslint-disable-next-line @typescript-eslint/naming-convention
export const top_Focus_nodata = {
  ENTERPRISE:
    'I am unable to produce an accurate enterprise summary. There needs to be change impact data. If you have permissions, please go to programs to upload or manually create relevant change impact data.',
  PROGRAM:
    'I am unable to produce an accurate program summary. There needs to be change impact data. If you have permissions, please go to programs to upload or manually create relevant change impact data.',
  PROJECT:
    'I am unable to produce an accurate project summary. There needs to be change impact data. If you have permissions, please go to programs to upload or manually create relevant change impact data.',
  STAKEHOLDER:
    'I am unable to produce an accurate stakeholder summary. There needs to be change impact data. If you have permissions, please go to programs to upload or manually create relevant change impact data.',
};
// eslint-disable-next-line @typescript-eslint/naming-convention
export const comparison_no_data = {
  PROGRAM_RISK:
    'I am unable to produce a program risk comparison. There are not enough programs created yet or currently assigned to you. If you have permissions, please create a new program.',
  PROJECT_RISK:
    'I am unable to produce a project risk comparison. There are not enough projects created yet or currently assigned to you. If you have permissions, go to programs and begin setting up a new project.',
  STAKEHOLDER:
    'I am unable to produce a stakeholder comparison. There is not enough stakeholder data. If you have permissions, go to programs to start adding it.',
};
// eslint-disable-next-line @typescript-eslint/naming-convention
export const changeIntensity_no_data = {
  ENTERPRISE:
    'I am unable to produce a change intensity graph. There is not enough change intensity data. If you have permissions, go to programs to start adding it.',
  PROGRAM:
    'I am unable to produce a change intensity graph. There is not enough program change intensity data. If you have permissions, go to programs to start adding it.',
  PROJECT:
    'I am unable to produce a change intensity graph. There is not enough project change intensity data. If you have permissions, go to programs to start adding it.',
  STAKEHOLDER:
    'I am unable to produce a change intensity graph. There is not enough stakeholder change intensity data. If you have permissions, go to programs to start adding it.',
};

// eslint-disable-next-line @typescript-eslint/naming-convention
export const communications_no_data = {
  ENTERPRISE:
    'I am unable to produce a communications summary. There is not enough enterprise communications data. If you have permissions, go to programs to start adding it.',
  PROGRAM:
    'I am unable to produce a communications summary. There is not enough program communications data. If you have permissions, go to programs to start adding it.',
  PROJECT:
    'I am unable to produce a communications summary. There is not enough project communications data. If you have permissions, go to programs to start adding it.',
  STAKEHOLDER:
    'I am unable to produce a communications summary. There is not enough stakeholder communications data. If you have permissions, go to programs to start adding it.',
};
export const summerizeImpacts_no_data = {
  KEYTHEMES:'I am unable to produce a useful summary for this group as they have less than 5 change impacts. If you have permission, you can add more impacts for this group on the program and project pages.'};

export const noDataResponse = 'May I suggest other topics that I can assist you with?';
