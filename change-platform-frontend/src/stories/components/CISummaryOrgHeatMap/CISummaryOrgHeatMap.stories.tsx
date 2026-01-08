// storybook
import CISummaryOrgHeatMap from '@/stories/components/CISummaryOrgHeatMap/CISummaryOrgHeatMap';
import type { Meta, StoryObj } from '@storybook/react';
import mockData from 'src/stories/components/CISummaryOrganization/mockdat.json';

// components

const meta = {
  title: 'Components/CISummaryOrgHeatMap',
  component: CISummaryOrgHeatMap,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CISummaryOrgHeatMap>;

export default meta;
type Story = StoryObj<typeof CISummaryOrgHeatMap>;

export const Default: Story = {
  args: {
    switchType: 'Stakeholder group',
    data: mockData.Organization.L4,
  },
};
