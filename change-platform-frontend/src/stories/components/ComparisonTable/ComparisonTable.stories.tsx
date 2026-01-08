// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { ComparisonTable } from 'src/app/(global)/insights-dashboard/chat/components/table/ComparisonTable';

// mock
import { mockChatExample } from 'src/_cmp_mock/_chat/_project_program_comparison';
import { mockChatStakeholderGroupExample } from 'src/_cmp_mock/_chat/_stakeholder_group_comparison';

const meta = {
  title: 'Display/ComparisonTable',
  component: ComparisonTable,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ComparisonTable>;

export default meta;
type Story = StoryObj<typeof ComparisonTable>;

export const ProgramTable: Story = {
  args: {
    comparison: mockChatExample.data.visualization.dataset.comparison,
    isProgram: true,
    isStakeholder: false,
  },
};

export const ProjectTable: Story = {
  args: {
    comparison: mockChatExample.data.visualization.dataset.comparison,
    isProgram: false,
    isStakeholder: false,
  },
};

export const StakeholderTable: Story = {
  args: {
    comparison: mockChatStakeholderGroupExample.data.visualization.dataset.comparison,
    isProgram: false,
    isStakeholder: true,
  },
};
