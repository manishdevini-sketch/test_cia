import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';
import { PageFooter } from 'src/stories/components/PageFooter';
import { store } from 'src/redux/store';

// components

const meta = {
  title: 'Display/PageFooter',
  component: PageFooter,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof PageFooter>;

export default meta;
type Story = StoryObj<typeof PageFooter>;

export const PageFooterExample: Story = {
  render: () => (
    <Provider store={store}>
      <PageFooter />
    </Provider>
  ),
};
