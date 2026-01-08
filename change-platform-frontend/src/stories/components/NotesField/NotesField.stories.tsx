import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import NotesField from 'src/stories/components/NotesField/NotesField';
import ReduxProvider from 'src/providers/ReduxProvider';

const meta = {
  title: 'Input/NotesField',
  component: NotesField,
  tags: ['autodocs'],
} satisfies Meta<typeof NotesField>;

export default meta;
type Story = StoryObj<typeof NotesField>;

export const Notes: Story = {
  args: {
    entryText: 'Write your notes:',
    authorName: 'John Doe',
  },
  render: (args) => (
    <ReduxProvider>
      <NotesField {...args} />
    </ReduxProvider>
  ),
};
