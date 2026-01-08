import type { StoryObj } from '@storybook/react';
import BulletedListCard from 'src/stories/components/Card/BulletedListCard';

const meta = {
  title: 'Card/BulletedListCard',
  component: BulletedListCard,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    title: {
      control: 'text',
    },
    subtitle: {
      control: 'text',
    },
    icon: {
      control: 'text',
    },
    iconColor: {
      control: 'text',
    },
    listData: {
      control: 'array',
    },
    actionText: {
      control: 'text',
    },
    cardWidth: {
      control: 'text',
    },
  },

  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof BulletedListCard>;

const cardData = {
  title: 'Set Title Here',
  subtitle: 'Subtitle',
  icon: 'ic:outline-fitness-center',
  iconColor: '#3280FC',
  listData: ['Test 1', 'Test 2', 'Test Red', 'Test Blue'],
  actionText: 'With this data, I am able to take action!',
  cardWidth: '541px',
};

export const BulletedListCardDefault: Story = {
  args: {
    title: cardData.title,
    subtitle: cardData.subtitle,
    icon: cardData.icon,
    iconColor: cardData.iconColor,
    listData: cardData.listData,
    actionText: cardData.actionText,
    cardWidth: cardData.cardWidth,
  },
};
