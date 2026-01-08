// react
import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Stack } from '@mui/material';

// components
import { CIStakeholderPerceptionGraphFilter } from 'src/stories/components/CIStakeholderPerception';

// mock
import { programOrganizationOptions } from 'src/_cmp_mock';

const meta = {
  title: 'Graphs/CIStakeholderPerception/CIStakeholderPerceptionGraphFilter',
  component: CIStakeholderPerceptionGraphFilter,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CIStakeholderPerceptionGraphFilter>;

export default meta;
type Story = StoryObj<typeof CIStakeholderPerceptionGraphFilter>;

export const ProgramStakeholderPerceptionGraphWithFilterStory: Story = (args) => {
  const { rowGap } = args;
  return (
    <Stack rowGap={rowGap}>
      <CIStakeholderPerceptionGraphFilter {...args} />
    </Stack>
  );
};

ProgramStakeholderPerceptionGraphWithFilterStory.args = {
  organizationOptions: programOrganizationOptions,
  programId: '895D390A-0478-4529-A997-3104AA425848',
  rowGap: 4,
};
