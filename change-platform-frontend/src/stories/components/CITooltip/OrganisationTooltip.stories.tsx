import type { Meta, StoryObj } from '@storybook/react';
import OrganisationTooltip from 'src/stories/components/CITooltip/OrganisationTooltip';

const meta = {
  title: 'Components/CITooltip/OrganisationTooltip',
  component: OrganisationTooltip,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof OrganisationTooltip>;

export default meta;
type Story = StoryObj<typeof OrganisationTooltip>;

export const Default: Story = {
  args: {
    row: {
      peopleavg: 1,
      processavg: 2,
      technologyavg: 3,
      commscount: 4,
      perception: 5,
      CIs: 6,
      employees: 7,
    },
    switchType: 'Stakeholder group',
  },
};
