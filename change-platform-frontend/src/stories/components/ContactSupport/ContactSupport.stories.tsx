'use client';

// storybook
import type { Meta } from '@storybook/react';

// components
import { ContactSupport } from 'src/stories/components/ContactSupport/ContactSupport';

const meta = {
  title: 'Buttons/TextLink',
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  component: ContactSupport,
  tags: ['autodocs'],
} satisfies Meta<typeof ContactSupport>;

export default meta;

export const FooterContactSupport = {
  args: { clientName: 'Accenture' },
};
