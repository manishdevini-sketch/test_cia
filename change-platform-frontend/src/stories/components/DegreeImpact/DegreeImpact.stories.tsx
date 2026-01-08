/* eslint-disable react/destructuring-assignment */
import type { Meta, StoryObj } from '@storybook/react';

// Material-UI
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

import { DegreeImpact } from 'src/stories/components/DegreeImpact/DegreeImpact';

const meta: Meta = {
  title: 'Display/DegreeImpact',
  component: DegreeImpact,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

const StoryRender = (args) => (
  <Provider store={store}>
    <DegreeImpact {...args} />
  </Provider>
);

export const Default: Story = {
  args: {},
  render: StoryRender,
};
