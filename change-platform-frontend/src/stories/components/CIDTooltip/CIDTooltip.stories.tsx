import { Meta, StoryObj } from '@storybook/react';

// components
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';

// mui
import { Box } from '@mui/material';

const meta = {
  title: 'Display/CIDTooltip',
  component: CIDTooltip,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CIDTooltip>;

export default meta;

type Story = StoryObj<typeof CIDTooltip>;

export const Default: Story = {
  args: {
    content: <Box sx={{ padding: 2 }}>Tooltip content</Box>,
    children: <div>Hover over me</div>,
    placement: 'top',
    disableTooltip: false,
  },
  render: (args) => (
    <Provider store={store}>
      <CIDTooltip {...args} />
    </Provider>
  ),
};
