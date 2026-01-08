// storybook
import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Typography, Stack } from '@mui/material';

// component
import SampleForm from '@/stories/components/Form/SampleForm';

const meta = {
  title: 'Utilities/Form',
  component: SampleForm,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'left',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SampleForm>;

export default meta;
type Story = StoryObj<typeof SampleForm>;

export const FormValidationSample: Story = {
  render: () => (
    <Stack spacing={2}>
      <Typography>Note: This only for the Form Validation Sample using Zod Schema.</Typography>
      <SampleForm />
    </Stack>
  ),
};
