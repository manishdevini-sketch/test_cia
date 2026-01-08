import type { Meta, StoryObj } from '@storybook/react';
import ProgressCard from 'src/stories/components/Card/ProgressCard';

// mock
import { mockProjects } from 'src/_cmp_mock';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Card/ProjectCard',
  component: ProgressCard,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
} satisfies Meta<typeof ProgressCard>;

export default meta;
type Story = StoryObj<typeof ProgressCard>;

export const ProgressCardDefault: Story = {
  render: () => (
    <ProgressCard
      id={mockProjects[0].id}
      displayName={mockProjects[0].name}
      status={mockProjects[0].status}
      level={mockProjects[0].level}
      type={'project'}
      lastEdited={mockProjects[0].lastEdited}
      progress={mockProjects[0].progress}
    />
  ),
};
