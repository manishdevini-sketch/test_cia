import type { StoryObj } from '@storybook/react';

// components
import CategoryCard, { ICategoryCardProps } from 'src/stories/components/Card/CategoryCard';

const meta = {
  title: 'Card/CategoryCard',
  component: CategoryCard,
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
        pillText: 'string',
      },
    },
    selected: 'boolean',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CategoryCard>;

const defaultData: ICategoryCardProps = {
  cardData: {
    title: 'About Reinvention Navigator',
    description: 'Find out how RN can help your company grow',
    pillText: 'Go to category',
  },
  icon: 'material-symbols:menu-book',
};

export const Default: Story = {
  args: {
    cardData: defaultData.cardData,
    sx: {
      width: '320px',
      height: '298px',
    },
    icon: defaultData.icon,
  },
};
