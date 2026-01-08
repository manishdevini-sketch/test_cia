import type { Meta, StoryObj } from '@storybook/react';

// components
import LogoACNandChangeHub from 'src/stories/components/Logo/LogoACNandChangeHub';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

const meta = {
  title: 'Display/LogoACNandChangeHub',
  component: LogoACNandChangeHub,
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
  ],
} satisfies Meta<typeof LogoACNandChangeHub>;

export default meta;
type Story = StoryObj<typeof LogoACNandChangeHub>;

export const CIDLogo: Story = {
  args: {
    type: 'cid',
  },
  render: (args) => <LogoACNandChangeHub {...args} />,
};

export const CPLogo: Story = {
  args: {
    type: 'cp',
  },
  render: (args) => <LogoACNandChangeHub {...args} />,
};
