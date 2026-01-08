import type { Meta, StoryObj } from '@storybook/react';
import LoadingScreen from 'src/stories/components/LoadingScreen/LoadingScreen';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

const meta = {
  title: 'Display/LoadingScreen',
  component: LoadingScreen,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <AuthProvider>
        <Story />
      </AuthProvider>
    ),
  ], // Add AuthProvider as a decorator
} satisfies Meta<typeof LoadingScreen>;

export default meta;
type Story = StoryObj<typeof LoadingScreen>;

export const DefaultLoadingScreen: Story = {
  render: () => <LoadingScreen />,
};
