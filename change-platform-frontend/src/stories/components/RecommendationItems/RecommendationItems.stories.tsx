// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { RecommendationItems } from 'src/stories/components/RecommendationItems/RecommendationItems';

// mock
const infoField =
  'For high-priority stakeholders, consider the following interventions to provide targeted support and ensure successful change adoption:';
const mockRecommendationCards = [
  {
    title: 'Align and solicit feedback',
    text: 'Keep stakeholders informed of change progress, potential risks, achievements, and success stories.',
  },
  {
    title: 'Leverage the change community',
    text: 'Offer training and resources to empower change champions in their roles, enhancing their ability to lead change effectively.',
  },
  {
    title: 'Shape the stakeholder vision',
    text: 'Use InsightScan to gather insights into team and organization culture drivers, and get AI-based recommendations with actionable steps.',
  },
];

const meta: Meta = {
  title: 'Display/RecommendationItems',
  component: RecommendationItems,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof RecommendationItems>;

export const ThreeCards: Story = {
  args: {
    infoField,
    recommendations: mockRecommendationCards,
  },
};

export const TwoCards: Story = {
  args: {
    infoField,
    recommendations: mockRecommendationCards.slice(0, -1),
  },
};

export const OneCard: Story = {
  args: {
    infoField,
    recommendations: mockRecommendationCards.slice(0, -2),
  },
};
