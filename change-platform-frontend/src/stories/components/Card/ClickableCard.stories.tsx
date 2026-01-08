import type { StoryObj } from '@storybook/react';

// components
import { ClickableCard } from 'src/stories/components/Card';
import { IClickableCardProps } from 'src/stories/components/Card/ClickableCard';

const meta = {
  title: 'Card/ClickableCard',
  component: ClickableCard,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    cardData: {
      control: {
        title: 'string',
        description: 'string',
        bodyPillText: 'string',
      },
    },
    selected: 'boolean',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ClickableCard>;

const defaultData: IClickableCardProps = {
  cardData: {
    title: 'Change intensity',
    description: 'High change intensity coming in October, which affects change resistance',
    bodyPillText: 'Recommended',
  },
};

export const Default: Story = {
  args: {
    cardData: defaultData.cardData,
    sx: {
      width: '210px',
    },
    selected: true,
  },
};
