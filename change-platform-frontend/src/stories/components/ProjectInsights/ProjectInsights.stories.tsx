import {
  IProjectInsights,
  ProjectInsights,
  ProjectInsightsSize,
} from '@/stories/components/ProjectInsights';
import { Box, useTheme } from '@mui/material';
import { Meta, StoryObj } from '@storybook/react';
import { ProgressTracker } from 'src/stories/components/ProgressTracker';
import ProjectInsightsList from 'src/stories/components/ProjectInsights/ProjectInsightsList';

const meta = {
  component: ProjectInsights,
  title: 'Card/ProjectInsights',
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ProjectInsights>;

export default meta;
type Story = StoryObj<typeof ProjectInsights>;
type StoryList = StoryObj<typeof ProjectInsightsList>;

export const WithoutButtonChip: Story = {
  args: {
    cardData: {
      id: 'stakeholder-build-engagement',
      title: 'Most Impacted Stakeholder Group this month',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis mattis augue.',
      icon: 'material-symbols:groups-outline-rounded',
      actionButtonTitle: 'Button',
      link: '/Read More/',
      color: 'blue',
      ctaLabel: 'Business Analysts',
    },
    programId: '1',
    sx: { maxWidth: '80%', fontFamily: 'Graphik' },
  },
};

export const ListRender = (args) => {
  const cardDataList = [
    {
      id: 'connected-leader-experience',
      title: 'Connected Leader Experience',
      description:
        'There are different kinds of change that an organization might undertake or be forced to undertake because of internal and external factors. Lets discuss the kinds of change and barriers to change.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
    {
      id: 'change-barriers',
      title: 'Kinds of Change & Barriers to Change',
      description:
        'Help leaders have clarity on the strategy and understand their role in enabling it.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
    {
      id: 'planned-communications',
      title: 'Planned Communications',
      description:
        'There are different kinds of change that an organization might undertake or be forced to undertake because of internal and external factors. Lets discuss the kinds of change and barriers to change.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
    {
      id: 'planned-communications-1',
      title: 'Planned Communications',
      description:
        'There are different kinds of change that an organization might undertake or be forced to undertake because of internal and external factors. Lets discuss the kinds of change and barriers to change.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
    {
      id: 'connected-leader-experience-1',
      title: 'Kinds of Change & Barriers to Change',
      description:
        'There are different kinds of change that an organization might undertake or be forced to undertake because of internal and external factors. Lets discuss the kinds of change and barriers to change.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
    {
      id: 'change-barriers-1',
      title: 'Connected Leader Experience',
      description:
        'Help leaders have clarity on the strategy and understand their role in enabling it.',
      actionButtonTitle: 'Read more',
      icon: 'ic:outline-military-tech',
      iconColor: 'blue',
    },
  ];
  return <ProjectInsightsList cardData={cardDataList} {...args} />;
};

export const CardListWithPagination: StoryList = {
  render: ListRender,
};

export const WithButtonChip: Story = {
  args: {
    cardData: {
      id: 'stakeholder-build-engagement',
      title: 'Most Impacted Stakeholder Group this month',
      description: 'Change Network',
      icon: 'uil:chart-down',
      actionButtonTitle: 'Read More',
      link: '/Read More/',
      color: 'purple',
      statusDescription: '10 Change Impacts',
    },
    programId: '1',
    sx: { maxWidth: '80%', fontFamily: 'Graphik' },
  },
};

export const ChatRecommendationSmall: Story = {
  args: {
    hideActionButton: true,
    size: ProjectInsightsSize.SMALL,
    cardData: {
      title: 'First recommendation',
      id: 'recommendation-id-1',
      description:
        'The impact of this project on people is high. Consider learning, communications, coaching and behaviour change.',
      icon: 'ic:outline-people',
      statusDescription: 'Recommendation',
      color: 'blue',
    },
    sx: {
      width: '35%',
    },
  },
};

export const ChatInsightsSmall: Story = {
  args: {
    hideActionButton: true,
    size: ProjectInsightsSize.SMALL,

    cardData: {
      title: 'First insight',
      id: 'insight-id-1',
      icon: 'ic:outline-people',
      statusDescription: 'Insights',
      color: 'blue',
      ctaLabel: 'IT Analysts',
    },
    sx: {
      minWidth: '210px',
    },
  },
};

export const StrategyStoryRender = (props) => {
  const theme = useTheme();

  const themeProps = {
    chipSx: {
      backgroundColor: theme.palette.chart.violet[9],
      color: theme.palette.chart.violet[5],
      fontWeight: theme.typography.fontWeightMedium,
      fontSize: theme.spacing(1.25),
      lineHeight: theme.spacing(1.5),
    },
    sx: {
      height: '100%',
    },
    iconSx: { color: theme.palette.chart.violet[7] },
  };
  return (
    <Box width={'30%'}>
      <ProjectInsights {...props} {...themeProps}>
        <ProgressTracker confidence={'high'} effort={'low'} />
      </ProjectInsights>
    </Box>
  );
};

export const ChatInsightsStrategy: Story = {
  args: {
    hideActionButton: true,
    size: ProjectInsightsSize.SMALL,
    cardData: {
      title: 'Run a New Pulse Check',
      id: 'insight-id-1',
      description:
        'Run a new pulse check to get an updated assessment of the current perception on the Data Migration project.',
      icon: 'material-symbols:lan-outline',
      statusDescription: 'Mitigation Strategy',
    },
  },
  render: (args: IProjectInsights) => <StrategyStoryRender {...args} />,
};

export const ChatInsightsCopilot: Story = {
  args: {
    size: ProjectInsightsSize.SMALL,
    useCopilotStyle: true,
    cardData: {
      title: 'Most impacted stakeholder group',
      id: 'insight-copilot-id-1',
      icon: 'ic:outline-people',
      iconColor: 'blue',
      statusDescription: 'Insights',
      color: 'purple',
      ctaLabel: 'IT Analysts',
      actionButtonTitle: 'Review',
    },
    sx: {
      width: '210px',
    },
    ctaLabelSx: {
      fontSize: '16px',
      fontStyle: 'normal',
      fontWeight: '400',
      lineHeight: '20px',
    },
    actionButtonIcon: 'mdi:arrow-forward',
  },
};
