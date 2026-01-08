import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ModHistoryField from 'src/stories/components/ModHistoryField/ModHistoryField';
import ReduxProvider from 'src/providers/ReduxProvider';

const meta = {
  title: 'Input/ModHistoryField',
  component: ModHistoryField,
  tags: ['autodocs'],
} satisfies Meta<typeof ModHistoryField>;

export default meta;
type Story = StoryObj<typeof ModHistoryField>;

export const ModificationHistoryField: Story = {
  args: {
    entryText: 'Last 5 Modifications:',
    authorName: 'John Doe',
  },
  render: (args) => (
    <ReduxProvider>
      <ModHistoryField {...args} />
    </ReduxProvider>
  ),
};
