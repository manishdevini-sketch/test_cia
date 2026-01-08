import type { Meta, StoryObj } from '@storybook/react';
import { ProgramProjectDropdown } from 'src/stories/components/DropdownButton';

// redux
import ReduxProvider from 'src/providers/ReduxProvider';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/DropdownButton/ProgramProjectDropdown',
  component: ProgramProjectDropdown,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ProgramProjectDropdown>;

export default meta;
type Story = StoryObj<typeof ProgramProjectDropdown>;

export const ProgramProjectDropdownButton: Story = {
  args: { title: 'Switch Program/Project' },
  render: (args) => (
    <ReduxProvider>
      <ProgramProjectDropdown {...args} />
    </ReduxProvider>
  ),
};

export const DisabledProgramProjectDropdownButton: Story = {
  args: { title: 'Switch Program/Project', disabled: true },
  render: (args) => (
    <ReduxProvider>
      <ProgramProjectDropdown {...args} />
    </ReduxProvider>
  ),
};
