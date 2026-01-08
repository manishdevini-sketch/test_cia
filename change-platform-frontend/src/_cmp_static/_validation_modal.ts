export const ciTblDeleteSuccessMessage = (changeImpactsToDelete: string[]): string => {
  if (changeImpactsToDelete.length === 1) {
    return `Change impact ${changeImpactsToDelete[0]} successfully deleted.`;
  }
  return `Selected change impacts successfully deleted.`;
};

export const ciTblDeleteErrorMessage = (changeImpactsToDelete: string[]): string => {
  if (changeImpactsToDelete.length === 1) {
    return `We couldn't delete the change impact ${changeImpactsToDelete[0]}. Please try again`;
  }
  return `We couldn't delete the selected change impacts. Please try again.`;
};

export const ceTblDeleteSuccessMessage = (communicationToDelete: string[]): string => {
  if (communicationToDelete.length === 1) {
    return `Communication ${communicationToDelete[0]} successfully deleted.`;
  }
  return `Selected communications successfully deleted.`;
};

export const ceTblDeleteErrorMessage = (communicationToDelete: string[]): string => {
  if (communicationToDelete.length === 1) {
    return `We couldn't delete the communication ${communicationToDelete[0]}. Please try again`;
  }
  return `We couldn't delete the selected communications. Please try again.`;
};

// Delete Phase
export const phaseDelete = {
  modalHeader: (phaseName: string) =>
    `Are you sure you want to delete the [${phaseName}] phase and its related milestones?`,
  modalBody: `You are choosing to delete this phase. You are also deleting ALL of its related milestones. Be sure to double-check before deleting.`,
  notificationSuccess: (phaseName: string) => `The phase ${phaseName} was successfully deleted.`,
  notificationError: `Unable to delete the phase. Please try again.`,
};

export const discardChangesModal = {
  header: `You made changes to this page. Do you want to discard the changes?`,
  body: `If you discard your changes, all edits you made will be lost. Select cancel to continue editing.`,
};
export const discardChangesModalForm = {
  header: `You made changes to this form. Do you want to discard the changes?`,
  body: `If you discard your changes, all edits you made will be lost. Select Cancel to continue editing.`,
};

// Delete Milestone
export const mileStoneDelete = {
  modalHeader: (mileStoneName: string) =>
    `Are you sure you want to delete the [${mileStoneName}] milestone?`,
  modalBody: `You are choosing to delete this milestone. Doing so will eliminate it from this phase. Be sure to double-check before deleting.`,
  notificationSuccess: (mileStoneName: string | undefined) =>
    `The milestone ${mileStoneName} was successfully deleted.`,
  notificationError: `Unable to delete the milestone. Please try again.`,
};

// Delete Change Impact
export const deleteChangeImpact = {
  deleteModalHeader: (changeImpactTitle: string[]) =>
    `Are you sure you want to delete the ${changeImpactTitle} change impact`,
  deletionConfirmationMessage: `You are choosing to delete this change impact. Doing so will eliminate it from this project. Be sure to double-check before deleting. `,
};

// Delete chat conversation
export const deleteChatConversation = {
  deleteModalHeader: () => `Delete conversation?`,
  deletionConfirmationMessage: `This action is permanent and cannot be undone. Are you sure you want to delete the entire conversation?`,
};

// Delete Change Impact
export const deleteCommunication = {
  deleteModalHeader: 'Are you sure you want to delete the ',
  deletionConfirmationMessage: `You are choosing to delete this communication. Doing so will eliminate it from this project. Be sure to double-check before deleting. `,
};

// Updated Change Impact
export const ciTblUpdateSuccessMessage = (changeImpactsToUpdate: string[]): string => {
  if (changeImpactsToUpdate.length === 1) {
    return `Change impact ${changeImpactsToUpdate[0]} successfully updated.`;
  }
  return `Selected change impacts successfully updated.`;
};

// Success Change Impact
export const ciTbSuccessMessage = {
  createMessage: () => `Change Impact has been created.`,
};

// Error Change Impact
export const ciTbErrorMessage = {
  createMessage: (changeImpactsString: string) =>
    changeImpactsString === 'Validation failed and unable to generate subcategory scores'
      ? changeImpactsString
      : `We couldn't create the change Impact. Please try again.`,
  updateMessage: (changeImpactsString: string) =>
    changeImpactsString === 'Validation failed and unable to generate subcategory scores'
      ? changeImpactsString
      : `We couldn't update the change Impact. Please try again`,
};
// Stakeholder group
export const stakeholderGroup = {
  reassign: 'Stakeholder group to reassign',
};

// Project Detail
export const projectSuccessMessage = {
  updateMessage: (projectData: string) => `${projectData} successfully updated.`,
  createMessage: (projectData: string) => `${projectData} successfully created.`,
};

// Error Project Detail
export const projectErrorMessage = {
  updateMessage: (projectData: string) =>
    `We couldn't update the ${projectData}. Please try again.`,
  createMessage: (projectData: string) =>
    `We couldn't create the ${projectData}. Please try again.`,
};

// Program Detail
export const programSuccessMessage = {
  updateMessage: (programData: string) => `${programData} successfully updated.`,
  createMessage: (programData: string) => `${programData} successfully created.`,
};

// Error Program Detail
export const programErrorMessage = {
  updateMessage: (programData: string) =>
    `We couldn't update the ${programData}. Please try again.`,
  createMessage: (programData: string) =>
    `We couldn't create the ${programData}. Please try again.`,
};

// Delete Communications
export const communicationsDelete = {
  modalHeader: (communicationName: string) =>
    `Are you sure you want to delete the communication ${communicationName}?`,
  modalBody: `Deleting the communication will remove it permanently. Be certain you want to delete.`,
  notificationSuccess: (communicationName: string | undefined) =>
    `The communication ${communicationName} was successfully deleted.`,
  notificationError: `Unable to delete the communication. Please try again.`,
};

// Communication Detail
export const communicationSuccessMessage = {
  updateMessage: (communicationData: string) => `${communicationData} successfully updated.`,
  createMessage: (communicationData: string) => `${communicationData} successfully created.`,
};

// Error Communication Detail
export const communicationErrorMessage = {
  updateMessage: (communicationData: string) =>
    `We couldn't update the ${communicationData}. Please try again.`,
  createMessage: (communicationData: string) =>
    `We couldn't create the ${communicationData}. Please try again.`,
};

// Error Validate Delete Stakeholder
export const stakeholderErrorValidate = {
  validateMessage: `Unable to delete the stakeholder group. Please try again.`,
};

// Error Delete Stakeholder
export const stakeholderErrorDelete = {
  deleteMessage: `Unable to delete the stakeholder group. Please try again.`,
};

// Error Reassign Stakeholder
export const stakeholderErrorReassign = {
  reassignErrorMessage: `We couldn't reassign the stakeholder. Please try again.`,
};

// Success Stakeholder Delete
export const stakeholderSuccessDelete = {
  modalHeader: (stakeholderName: string) => `Are you sure you want to delete ${stakeholderName}?`,
  stakeholderModalBody:
    'Deleting the stakeholder group will remove it permanently. Be certain you want to delete.',
  successMessage: (stakeholderName: string) => `The ${stakeholderName} successfully deleted.`,
};

export const NO_IMPACT_RECOMMENDATION = {
  CI_NO_IMPACT_RECOMMENDATION: 'No Impact',
};

export const ALERT_NOTIFICATION = {
  NOTIFICATION_FOR_NO_IMPACT_CATEGORY:
    ' All subcategories are set to ‘No impact’ since the main category has no impact. Adjust the main category to enable subcategories.',
  CALCULATE_WITH_AI: 'We will calculate the degree of impact once you save.',
};

export const DISABLED_MANAGE_ITEM_CI = ['title', 'stakeholderGroups'];
export const DISABLED_MANAGE_ITEM_CE = ['title'];
export const DISABLED_MANAGE_ITEM_SHG = ['stakeholder'];
