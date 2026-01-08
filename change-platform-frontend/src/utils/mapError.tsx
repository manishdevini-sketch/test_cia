import { programErrorMessages } from 'src/_cmp_static/_cmp_my_programs';
import { projectErrorMessage } from 'src/_cmp_static/_cmp_my_projects';

export const mapErrorFromCode = (errorCode: number, progProjFlag: string) => {
  if (errorCode === 1) {
    if (progProjFlag === 'program') {
      return programErrorMessages.duplicateTitleError;
    }
    if (progProjFlag === 'project') {
      return projectErrorMessage.duplicateTitleError;
    }
  }
  return '';
};
