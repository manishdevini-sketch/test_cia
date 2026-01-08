import type { Meta, StoryObj } from '@storybook/react';
import { PageHeader } from 'src/stories/components/PageHeader';

const meta = {
  title: 'Display/PageHeader',
  component: PageHeader,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const PageHeaderExample: Story = {
  args: {
    title: 'Page Header Title',
    description:
      'This is your ideal Page Header. This is your ideal Page Header. This is your ideal Page Header. This is your ideal Page Header. This is your ideal Page Header',
  },
};
