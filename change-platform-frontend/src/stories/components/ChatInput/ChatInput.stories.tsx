import type { Meta, StoryObj } from '@storybook/react';

import { useState } from 'react';

// component
import { ChatInput, ChatInputProps } from 'src/stories/components/ChatInput';

// types
import { Suggestion } from '@/app/(global)/insights-dashboard/chat/IntroMessage';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Input/ChatInput',
  component: ChatInput,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ChatInput>;

export default meta;
type Story = StoryObj<typeof ChatInput>;

const mockSuggestions = [
  { text: 'suggestion 1' },
  { text: 'suggestion 2' },
  { text: 'suggestion 3' },
];

function StoryRender(props: ChatInputProps) {
  const [inputValue, setInputValue] = useState<string>('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>(mockSuggestions);

  const handleSubmit = () => {
    console.log('submit', inputValue);
    setInputValue('');
    setSuggestions([]);
  };

  const handleNewPrompt = (prompt) => {
    console.log('new prompt', prompt);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setInputValue('');
      }}
    >
      <ChatInput
        {...props}
        inputValue={inputValue}
        setInputValue={setInputValue}
        handleInputChange={(event) => setInputValue(event.target.value)}
        handleSubmit={handleSubmit}
        suggestions={suggestions}
        handleNewPrompt={handleNewPrompt}
      />{' '}
    </form>
  );
}

export const Default: Story = {
  args: {},
  render: (args) => <StoryRender {...args} />,
};
