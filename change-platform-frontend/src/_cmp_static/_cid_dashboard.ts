// types
import type { CardStarterProps } from '@/app/(global)/insights-dashboard/chat/IntroMessage';
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';
import type { IActionLineButton } from 'src/stories/components/Button/ActionLineButton';
import {
  IChatLevels,
  ITopFiveProgramsProjects,
} from '@/stories/components/SearchField/ChatResponseSearchField';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';
import { Levels } from 'src/constants/levels';

export enum welcomeGreeting {
  WELCOME = 'Welcome',
  GOOD_MORNING = 'Good morning',
  GOOD_AFTERNOON = 'Good afternoon',
  GOOD_EVENING = 'Good evening',
}

export const welcomeMessagePrompt = `

I'm Corbis, your AI-powered change expert. I can help with transformation topics such as:

- Providing strategic perspectives on transformation
- Explaining change management concepts
- Recommending best practices

How can I help you today?
`;

export const KnowledgeBaseCardsIcon = 'material-symbols:school-outline';
export const KnowledgeBaseCards: CardStarterProps[] = [
  {
    id: 'explore-best-practices',
    icon: 'material-symbols:school-outline',
    intent: 'Explore best practices',
    description:
      'Learn about change management topics from both strategic and operational perspectives.',
    prompt: 'What are the key skills needed for successful transformation?',
    suggestionList: [
      { text: 'How do I create change capabilities in an enterprise?', isBackendRequest: false },
      { text: 'How does a data-driven approach help in transformation?', isBackendRequest: false },
      { text: 'How can I accelerate transformation?', isBackendRequest: false },
      { text: 'How does technology help in transformation?', isBackendRequest: false },
      {
        text: 'What are the key skills needed for successful transformation?',
        isBackendRequest: false,
      },
      { text: 'How do I manage multiple changes in an enterprise?', isBackendRequest: false },
      { text: 'How do I predict risk in transformation?', isBackendRequest: false },
      { text: 'What can Corbis do?', isBackendRequest: false },
    ],
    cardCategory: DiscoverabilityCategory.KNOWLEDGE_BASE,
    displayName: 'Explore best practices',
  },
];

export const ClientSpecificDataCardsIcon = 'ic:sharp-insights';
export const ClientSpecificDataCards: CardStarterProps[] = [
  {
    id: 'summarize-impacts',
    icon: 'ic:outline-fiber-new',
    intent: 'Summarize impacts',
    description:
      'Understand change impact themes and what stakeholders should know, feel, and do to support successful change',
    prompt: 'Generate a Know-Feel-Do',
    suggestionList: [
      {
        text: 'Generate a Know-Feel-Do summary for a specific stakeholder.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
        category: DiscoverabilityCategory.KNOW_FEEL_DO,
      },
      {
        text: 'Give me 3-5 key themes across change impacts for a specific stakeholder.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
        category: DiscoverabilityCategory.KEY_THEMES,
      },
    ],
    keyword: '',
    cardCategory: DiscoverabilityCategory.KNOW_FEEL_DO,
    displayName: 'Summarize impacts',
  },
  {
    id: 'identify-priorities',
    icon: 'material-symbols:trophy-outline',
    intent: 'Identify priorities',
    description: 'See the top focus areas for a specific program, project, or stakeholder.',
    prompt: 'How do I create change capabilities in an enterprise?',
    suggestionList: [
      {
        text: 'Show me top focus areas for the enterprise.',
        isBackendRequest: false,
        accessDimension: VaChatAccessDimension.ENTERPRISE,
      },
      {
        text: 'Show me top focus areas for a relevant program.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROGRAM,
      },
      {
        text: 'Show me top focus areas for a relevant project.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROJECT,
      },
      {
        text: 'Show me top focus areas for a relevant stakeholder.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
      },
    ],
    keyword: 'Show me top focus areas for',
    cardCategory: DiscoverabilityCategory.TOP_FOCUS,
    displayName: 'Identify priorities',
  },

  {
    id: 'compare-items',
    icon: 'ic:baseline-compare-arrows',
    intent: 'Compare and prioritize',
    description: 'Quickly compare programs, projects or stakeholders.',
    prompt: 'How does a data-driven approach help in transformation?',
    suggestionList: [
      {
        text: 'Show me a comparison of programs.',
        isBackendRequest: false,
        accessDimension: VaChatAccessDimension.PROGRAM,
      },
      {
        text: 'Show me a comparison of projects.',
        isBackendRequest: false,
        accessDimension: VaChatAccessDimension.PROJECT,
      },
      {
        text: 'Show me a comparison of stakeholders.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
      },
    ],
    keyword: 'Show me a comparison of',
    cardCategory: DiscoverabilityCategory.COMPARISON,
    displayName: 'Compare items',
  },

  {
    id: 'analyze-change-intensity',
    icon: 'lets-icons:chart',
    intent: 'Analyze change intensity',
    description: 'Discover which programs, projects, or stakeholders are most impacted by change.',
    prompt: 'How can I accelerate transformation?',
    suggestionList: [
      {
        text: 'Show me a summary of change intensity across the enterprise.',
        isBackendRequest: false,
        accessDimension: VaChatAccessDimension.ENTERPRISE,
      },
      {
        text: 'Show me a summary of change intensity for a relevant program.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROGRAM,
      },
      {
        text: 'Show me a summary of change intensity for a relevant project.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROJECT,
      },
      {
        text: 'Show me a summary of change intensity for a relevant stakeholder.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
      },
    ],
    keyword: 'Show me a summary of change intensity',
    cardCategory: DiscoverabilityCategory.CHANGE_INTENSITY,
    displayName: 'Analyze change intensity',
  },

  {
    id: 'understand-comms',
    icon: 'material-symbols:forum-outline',
    intent: 'Understand comms',
    description: 'See communication volume and gaps for programs, projects, or stakeholders.',
    prompt: 'How does technology help in transformation?',
    suggestionList: [
      {
        text: 'Show me a summary of communications for the enterprise.',
        isBackendRequest: false,
        accessDimension: VaChatAccessDimension.ENTERPRISE,
      },
      {
        text: 'Show me a summary of communications for a relevant program.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROGRAM,
      },
      {
        text: 'Show me a summary of communications for a relevant project.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.PROJECT,
      },
      {
        text: 'Show me a summary of communications for a relevant stakeholder.',
        isBackendRequest: true,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
      },
    ],
    keyword: 'Show me a summary of communications for',
    cardCategory: DiscoverabilityCategory.COMMUNICATION,
    displayName: 'Understand Comms',
  },
];

export const ComingSoonCard = [
  {
    id: 'Coming soon',
    icon: 'material-symbols:celebration-outline',
    intent: 'Coming soon',
    description:
      'In future releases we will enable all users to explore their data via chat (currently only available for Insights Dashboard users).',
    prompt: '',
    displayName: 'Coming soon',
  },
];

export const LearnMoreCorbisCard = {
  id: 'learn-corbis',
  intent: 'Learn more about Corbis',
  description: 'See more transformation topics that Corbis can help you with.',
  prompt: 'What can Corbis do?',
  icon: 'mdi:stars-outline',
  queryCategory: VaChatCategory.OPEN_CHAT,
  cardCategory: DiscoverabilityCategory.CORBIS,
  displayName: 'Learn more about Corbis',
};

export const introMessagePrompt = {
  introMessage: `I'm Corbis, your {bold}{icon} change expert. `,
  boldText: 'AI-powered',
  icon: 'ion:sparkles-sharp',
  iconSx: { transform: 'scaleX(-1)' },
  helpMessage: 'What can I help you with today?',
  cardStarter: 'Useful prompts',
};

export const disclaimerMessage = `*Please be advised that this conversation will be saved and analyzed anonymously to evaluate chat bot usage, accuracy and quality.*
`;

export const idlePromptMessage =
  'Do you want to know more about me? Or do you want to proceed with a different topic?';

// Extended interface with an additional property
interface IExtendedActionLineButton extends IActionLineButton {
  prompt: string;
}

export const defaultIdlePromptOptions: IExtendedActionLineButton[] = [
  {
    title: 'What else can you do?',
    prompt: 'What else can you do?',
  },
  {
    title: 'How do you learn?',
    prompt: `How do you learn?`,
  },
];

export const projectsCardData = {
  title: 'Projects',
  description: 'How is the overall projects status?\n\nWhat is the project with the highest risk?',
  icon: '/assets/icons/cards/whirl-icon.svg',
};
export const stakeholdersCardData = {
  title: 'Stakeholders',
  description:
    'What Stakeholder Group has the most negative Employee Sentiment?\n\nWhich Stakeholder Group needs to be prioritized?',
  icon: '/assets/icons/cards/circular-discs-icon.svg',
};
export const changeImpactsCardData = {
  title: 'Change Impacts',
  description: `What Project/Stakeholder Group has the highest Change Intensity?\n\nWhat Project/Stakeholder Group has the most unmitigated Change Impacts?`,
  icon: '/assets/icons/cards/cuboid-icon.svg',
};

export const systemMessagePrompt =
  'You are ChatGPT, a large language model trained by OpenAI. Answer in markdown format and make sure to highlight the relevant parts in bold. Please make sure to add empty lines between paragraphs to improve readability and maintain proper spacing. Do not reply without anything in bold.';

export const videoHeading = 'How to use the Platform';

export const videoFeedbackPrompt =
  'How did you like the video? Do you feel ready to to start exploring the Reinvention Navigator?';

export const videoStartMessage =
  'For a great start with the Reinvention Navigator I created this video that shows you the main areas and benefits of the Reinvention Navigator and how to move around. After the next 30 seconds you will already feel like a Reinvention Navigator expert!';

export const videoFeedbackButtonsData = [
  {
    title: 'It was amazing, thank you.',
    icon: 'mdi:thumbs-up-outline',
    onClick: () => {},
  },
  {
    title: 'I did not really like it.',
    icon: 'mdi:thumbs-down-outline',
    onClick: () => {},
  },
];
export const chatFeedbackModalTitle = 'What did you not like about the answer?';

export const chatFeedbackModalPlaceholder =
  'Please provide additional feedback so that I can improve in the future.';

export const chatFeedbackModalButton = 'Send Feedback';

export const chatFeedbackCheckboxItems = [
  {
    id: 'not-true',
    displayName: 'This is not true.',
    value: 'This is not true.',
  },
  {
    id: 'no-help',
    displayName: `The answer didn't help me.`,
    value: `The answer didn't help me.`,
  },
];

export const emailDraftData = {
  generateButtonText: 'Generate New',
  generateButtonPrompt: 'Please draft an email.',
  actionButtonText: 'Move Draft to Outlook',
};

export const formattedMockHeader = (
  isProgram?: boolean,
  isProject?: boolean,
  isStakeholder?: boolean,
  cardCategory?: DiscoverabilityCategory,
  levels?: IChatLevels[],
  topFiveData?: ITopFiveProgramsProjects[]
) => {
  // const level1 = levels?.find((level) => level.level === Levels.Level01)?.name;
  // const level2 = levels?.find((level) => level.level === Levels.Level02)?.name;
  const level3 = levels?.find((level) => level.level === Levels.Level03)?.name;
  if (cardCategory === DiscoverabilityCategory.COMMUNICATION) {
    if (isProgram) {
      return topFiveData?.length
        ? 'Sure! For which program? Here are the programs with the highest total planned communications to pay attention to:'
        : 'Sure! For which program?';
    }

    if (isProject) {
      return topFiveData?.length
        ? 'Sure! For which project? Here are the projects with the highest total planned communications to pay attention to:'
        : 'Sure! For which project?';
    }

    if (isStakeholder) {
      return topFiveData?.length
        ? `Sure! For which stakeholder? Here are the Level 3 (${level3}) stakeholders with the most planned communications, that may need attention:`
        : `Sure! For which stakeholder?`;
    }
  } else if (cardCategory === DiscoverabilityCategory.CHANGE_INTENSITY) {
    if (isProgram) {
      return topFiveData?.length
        ? 'Sure! For which program? Here are programs with the highest overall change intensity you may want to focus on:'
        : 'Sure! For which program?';
    }

    if (isStakeholder) {
      return topFiveData?.length
        ? `Sure! For which stakeholder? Here are the Level 3 (${level3}) stakeholders with the highest overall change intensity, you may want to focus on:`
        : 'Sure! For which stakeholder?';
    }

    if (isProject) {
      return topFiveData?.length
        ? 'Sure! For which project? Here are projects with the highest overall change intensity you may want to focus on:'
        : 'Sure! For which project?';
    }
  } else if (
    cardCategory === DiscoverabilityCategory.KEY_THEMES ||
    cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO
  ) {
    return 'Sure! For which stakeholder? If you’re not sure, try searching.';
  } else if (cardCategory === DiscoverabilityCategory.COMPARISON) {
    return 'Sure! At what level are you looking to compare stakeholders?';
  } else {
    if (isProgram) {
      return topFiveData?.length
        ? 'Sure! For which program? Here are the highest risk-profile programs that may need attention:'
        : 'Sure! For which program?';
    }

    if (isProject) {
      return topFiveData?.length
        ? 'Sure! For which project? Here are the highest risk-profile projects that may need attention:'
        : 'Sure! For which project?';
    }
    if (isStakeholder) {
      return topFiveData?.length
        ? `Sure! For which stakeholder? Here are the highest priority Level 3 (${level3}) stakeholders that may need attention:`
        : 'Sure! For which stakeholder?';
    }
  }
  return '';
};

export const programProjectSubHeader = {
  program: 'Or, if you are looking for a different program, try searching.',
  project: 'Or, if you are looking for a different project, try searching.',
  stakeholder: 'Or, if you are looking for a different stakeholder, try searching.',
};

export const cardTemplatePrompt = {
  COMMUNICATION: {
    PROGRAM: 'Show me a summary of communications for the [name] program.',
    PROJECT:
      'Show me a summary of communications for the [name] project in the [programName] program.',
    STAKEHOLDER:
      'Show me a summary of communications for the Level [levelNumber] ([level]) stakeholder: [name].',
    STAKEHOLDERL4:
      'Show me a summary of communications for the Level 4 ([level]) stakeholder: [name], in the [programName] program / [projectName] project.',
  },
  CHANGE_INTENSITY: {
    PROGRAM: 'Show me a summary of change intensity for the [name] program.',
    PROJECT:
      'Show me a summary of change intensity for the [name] project in the [programName] program.',
    STAKEHOLDER:
      'Show me a summary of change intensity for the Level [levelNumber] ([level]) stakeholder: [name].',
    STAKEHOLDERL4:
      'Show me a summary of change intensity for the Level 4 ([level]) stakeholder: [name], in the [programName] program / [projectName] project.',
  },
  TOP_FOCUS: {
    PROGRAM: 'Show me top focus areas for the [name] program.',
    PROJECT: 'Show me top focus areas for the [name] project in the [programName] program.',
    STAKEHOLDER:
      'Show me top focus areas for the Level [levelNumber] ([level]) stakeholder: [name].',
    STAKEHOLEDERL4:
      'Show me top focus areas for the Level 4 ([level]) stakeholder: [name], in the [programName] program / [projectName] project.',
  },
  COMPARISON: {
    STAKEHOLDER: 'Show me a comparison of Level [levelNumber] ([name]) stakeholders.',
    STAKEHOLDER_L4:
      'Show me a comparison of Level [levelNumber] ([level]) stakeholders in the [programName] program / [name] project.',
  },
  knowFeelDo: {
    STAKEHOLDER:
      'Generate a Know-Feel-Do summary for the Level [levelNumber] ([level]) stakeholder: [name].',
    STAKEHOLDER_L4:
      'Generate a Know-Feel-Do summary for the [name], in the [programName] program / [projectName] project.',
  },
  KEY_THEMES: {
    STAKEHOLDER_L4:
      'Give me 3-5 key themes across change impacts for the [name], in the [programName] program / [projectName] project.',
  },
};
