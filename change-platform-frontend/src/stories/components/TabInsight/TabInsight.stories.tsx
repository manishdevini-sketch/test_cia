import React from 'react';
import { Meta, StoryObj } from '@storybook/react';
import TabInsight from 'src/stories/components/TabInsight/TabInsight';
import { MostSignificantCI } from '@/stories/components/MostSignificantCI';

const meta: Meta<typeof TabInsight> = {
  title: 'Components/TabInsight',
  component: TabInsight,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof TabInsight>;

const tabs = [
  { label: 'Group', content: 'Stakeholders Content' },
  { label: 'Change Impacts', content: 'Change Impact' },
  { label: 'Communications', content: 'Communications Content' },
];

export const Default: Story = (args) => <TabInsight {...args} tabs={tabs} />;
Default.args = {};
