// next, react
import { ChangeEvent, useEffect, useState } from 'react';

// mui
import { Input } from '@mui/material';

// stories and components
import type { Meta, StoryObj } from '@storybook/react';
import {
  PreventUnsavedStateLossLegacy,
  PreventUnsavedStateLossLegacyProps,
} from 'src/stories/components/PreventUnsavedStateLoss/PreventUnsavedStateLossLegacy';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Input/PreventUnsavedStateLossLegacy',
  component: PreventUnsavedStateLossLegacy,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof PreventUnsavedStateLossLegacy>;

export default meta;
type Story = StoryObj<typeof PreventUnsavedStateLossLegacy>;

function StoryRender(props: PreventUnsavedStateLossLegacyProps) {
  const [isDirty, setIsDirty] = useState(false);
  const [text, setText] = useState('');

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setText(e.currentTarget.value);
  };

  useEffect(() => {
    setIsDirty(text !== '');
  }, [text, setIsDirty]);

  return (
    <PreventUnsavedStateLossLegacy {...props} isDirty={isDirty}>
      <Input onChange={handleInputChange} value={text} placeholder="Write something here" />
      First enter text, then refresh the page to view the unsaved changes behavior.
    </PreventUnsavedStateLossLegacy>
  );
}

export const PreventUnsavedStateLossLegacyExample: Story = {
  args: {},
  render: (args) => <StoryRender {...args} />,
};
