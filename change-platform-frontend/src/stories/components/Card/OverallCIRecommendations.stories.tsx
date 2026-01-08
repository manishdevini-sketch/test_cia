import type { Meta, StoryObj } from '@storybook/react';
import OverallCIRecommendation from 'src/stories/components/Card/OverallCIRecommendations';
import { overallCIRecommendationData } from 'src/_cmp_mock';

const meta = {
  title: 'Card/OverallCIRecommendation',
  component: OverallCIRecommendation,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    programId: {
      control: 'text',
    },
    title: {
      control: 'text',
    },
    icon: {
      control: 'text',
    },
    iconColor: {
      control: 'text',
    },
    recommendationButtonTitle: {
      control: 'text',
    },
    recommendation: {
      control: 'text',
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof OverallCIRecommendation>;

export default meta;
type Story = StoryObj<typeof OverallCIRecommendation>;

const cardData = {
  programId: '1',
  title: overallCIRecommendationData.title,
  icon: overallCIRecommendationData.icon,
  iconColor: overallCIRecommendationData.iconColor,
  buttonTitle: overallCIRecommendationData.buttonTitle,
  recommendation: overallCIRecommendationData.recommendation,
};

export const OverallCIRecommendationDefault: Story = {
  args: {
    programId: cardData.programId,
    title: cardData.title,
    icon: cardData.icon,
    iconColor: cardData.iconColor,
    recommendationButtonTitle: cardData.buttonTitle,
    recommendation: cardData.recommendation,
  },
};
