import type { Meta, StoryObj } from '@storybook/react';

import Error, { ErrorProps } from 'src/stories/components/Error/Error';

const meta = {
  title: 'Display/Error',
  component: Error,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Error>;

export default meta;
type Story = StoryObj<typeof Error>;

function StoryRender(props: ErrorProps) {
  return (
    <Error title={props.title} description={props.description} buttonText={props.buttonText} />
  );
}

export const ErrorDefault: Story = {
  args: {
    title: 'Something went wrong, please go back and try again',
    description: (
      <span>
        If the error persists, some possible reasons are the page that you were trying to access
        does not exist or you do not have access. Please contact{''}{' '}
        <a href="mailto:support@accenture.com">support@accenture.com</a> or your admin for further
        information.
      </span>
    ),
    buttonText: 'Restart your journey',
  },
  render: (args) => <StoryRender {...args} />,
};
