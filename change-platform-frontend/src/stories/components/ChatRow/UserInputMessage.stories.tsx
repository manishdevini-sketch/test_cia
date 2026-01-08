// react
import type { Meta, StoryObj } from '@storybook/react';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// component
import {
  UserInputMessage,
  UserInputMessageProps,
} from '@/stories/components/ChatRow/UserInputMessage';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/UserInputMessage',
  component: UserInputMessage,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof UserInputMessage>;

export default meta;
type Story = StoryObj<typeof UserInputMessage>;

function StoryRender(props: UserInputMessageProps) {
  return (
    <Provider store={store}>
      <UserInputMessage {...props} message={'This is a test question?'} profilePicUrl={''} />
    </Provider>
  );
}

export const ConversationExample: Story = {
  args: {},
  render: (args) => <StoryRender {...args} />,
};
