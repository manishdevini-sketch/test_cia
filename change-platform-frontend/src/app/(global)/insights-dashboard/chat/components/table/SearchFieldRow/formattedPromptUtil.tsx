// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

// utils
import { replacePlaceholder } from 'src/utils/replacePlaceholder';

// static
import { cardTemplatePrompt } from 'src/_cmp_static';

export const formattedPrompt = (
  name: string = '',
  programName: string = '',
  isProgram?: boolean,
  isProject?: boolean,
  cardCategory?: DiscoverabilityCategory,
  isStakeholder?: boolean,
  level: string = '',
  levelNumber: number = 0,
  projectName: string = ''
) => {
  // COMMUNICATIONS
  if (cardCategory === DiscoverabilityCategory.COMMUNICATION) {
    if (isProgram) {
      return replacePlaceholder(cardTemplatePrompt.COMMUNICATION.PROGRAM, { name });
    }

    if (isProject) {
      return replacePlaceholder(cardTemplatePrompt.COMMUNICATION.PROJECT, { name, programName });
    }

    if (isStakeholder && levelNumber === 4) {
      return replacePlaceholder(cardTemplatePrompt.COMMUNICATION.STAKEHOLDERL4, {
        name,
        level,
        programName,
        projectName,
      });
    }

    if (isStakeholder) {
      return replacePlaceholder(cardTemplatePrompt.COMMUNICATION.STAKEHOLDER, {
        name,
        level,
        levelNumber,
      });
    }
  }
  else if(cardCategory === DiscoverabilityCategory.KEY_THEMES) {
    return replacePlaceholder(cardTemplatePrompt.KEY_THEMES.STAKEHOLDER_L4, { name, programName,level,projectName });
  }
  else if(cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO) {
    return replacePlaceholder(cardTemplatePrompt.knowFeelDo.STAKEHOLDER_L4, { name , programName,level,projectName });
  }
  // CHANGE INTENSITY
  else if (cardCategory === DiscoverabilityCategory.CHANGE_INTENSITY) {
    if (isProgram) {
      return replacePlaceholder(cardTemplatePrompt.CHANGE_INTENSITY.PROGRAM, { name });
    }

    if (isProject) {
      return replacePlaceholder(cardTemplatePrompt.CHANGE_INTENSITY.PROJECT, { name, programName });
    }

    if (isStakeholder) {
      if (levelNumber === 4) {
        return replacePlaceholder(cardTemplatePrompt.CHANGE_INTENSITY.STAKEHOLDERL4, {
          name,
          level,
          programName,
          projectName,
        });
      }
      return replacePlaceholder(cardTemplatePrompt.CHANGE_INTENSITY.STAKEHOLDER, {
        name,
        level,
        levelNumber,
      });
    }
    if (isStakeholder && levelNumber === 4) {
      return replacePlaceholder(cardTemplatePrompt.CHANGE_INTENSITY.STAKEHOLDERL4, {
        name,
        level,
        programName,
        projectName,
      });
    }
  }
  // TOP FOCUS
  else if (cardCategory === DiscoverabilityCategory.TOP_FOCUS) {
    if (isProgram) {
      return replacePlaceholder(cardTemplatePrompt.TOP_FOCUS.PROGRAM, { name });
    }

    if (isProject) {
      return replacePlaceholder(cardTemplatePrompt.TOP_FOCUS.PROJECT, { name, programName });
    }
    if (isStakeholder && levelNumber === 4) {
      return replacePlaceholder(cardTemplatePrompt.TOP_FOCUS.STAKEHOLEDERL4, {
        name,
        level,
        programName,
        projectName,
      });
    }

    if (isStakeholder) {
      return replacePlaceholder(cardTemplatePrompt.TOP_FOCUS.STAKEHOLDER, {
        name,
        level,
        levelNumber,
      });
    }
  } else {
    if (levelNumber !== 4)
      return replacePlaceholder(cardTemplatePrompt.COMPARISON.STAKEHOLDER, { name, levelNumber });

    return replacePlaceholder(cardTemplatePrompt.COMPARISON.STAKEHOLDER_L4, {
      name,
      level,
      levelNumber,
      programName,
    });
  }

  return '';
};
