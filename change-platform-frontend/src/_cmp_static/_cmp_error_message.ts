export const errorReqField = 'This field is required';
export const errorReqNameField = 'Phase name required';
export const errorReqStartDateField = 'Start date required';
export const errorReqEndDateField = 'End date required';
export const errorEndDateField = `End date can't be before start date`;
export const duplicatePhase = 'Name is already in use. Please input a different name.';
export const duplicateMilestone = 'Name is already in use. Please input a different name.';
export const duplicateMilestoneDate = 'Date with same milestone name must be unique';
export const utf8ErrorMessage = 'Invalid UTF-8 string';
export const dompurifyErrorMessage =
  'Your input includes characters or combinations that aren’t allowed. Please use regular text and standard punctuation, then try again.';
export const invalidInput = 'Invalid input. Only numeric values are not allowed';
export const ownerExceedingLimitErrorMessage =
  'A maximum of 20 owners can be added for a communication';
export const ownerExceedingLimitErrorMessageCI =
  'A maximum of 20 owners can be added for a change impact';
export const approverExceedingLimitErrorMessage =
  'A maximum of 20 approvers can be added for a communication';
export const maxCharacterErrorMessage = (maxNumber: number) =>
  `Limit of ${maxNumber} characters reached`;
export const outofRangeErrorMessage = 'Please enter a value between 1% to 100%';
export const maxCharacterErrorMessageForOwner = 'Owner name cannot exceed 240 characters';
export const maxCharacterErrorMessageForApprover = 'Approver name cannot exceed 240 characters';
export const eventDateWithinRangeErrorMessage =
  'Event date should be within the range of phase start and end date';
export const modalErrorReqField = 'Please add a stakeholder group to continue';
export const stakeholderGroupReassignError = 'Select a stakeholder group to continue';
export const stakeholderGroupDeleteError = 'Stakeholder group must be empty';
export const clientLabelValidValue = 'value can only contain alphanumeric characters';
export const restrictPipeCharacter = "The use of character '|' is not allowed in this field.";
export const restrictPipeCharacterForOwner =
  "An owner contains the character '|' which is not allowed.";
export const restrictPipeCharacterForApprover =
  "An approver contains the character '|' which is not allowed.";
export const restrictMultiplePipeCharacters =
  "Only single '|' is allowed here after text but should not end with '|'";
export const errorChangeImpactStatus = 'Change impact status is required';
export const emptyArrayErrorMessage =
  'Please select at least one assigned intervention to continue.';
