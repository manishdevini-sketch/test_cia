// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import ViewBy from 'src/stories/components/ViewBy/ViewBy';

const meta = {
  title: 'Components/ViewBy',
  component: ViewBy,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ViewBy>;

export default meta;
type Story = StoryObj<typeof ViewBy>;

export const Default: Story = {
  args: {
    titles: ['Title 1', 'Title 2', 'Title 3'],
    activeIndex: 0,
    handleClick: (index: number) => {
      // eslint-disable-next-line no-console
      console.log(index);
    },
  },
};
