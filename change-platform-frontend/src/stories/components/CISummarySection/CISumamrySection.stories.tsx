import type { Meta, StoryObj } from '@storybook/react';
import { ChangeImpactSummarySection } from 'src/stories/components/CISummarySection';
import {
  chartColors,
  chartData,
  defaultSx,
} from 'src/stories/components/CISummarySection/CISummarySection.data';

const meta = {
  title: 'Graphs/CISummarySection',
  component: ChangeImpactSummarySection,
  parameters: {
    layout: 'left',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ChangeImpactSummarySection>;

export default meta;
type Story = StoryObj<typeof ChangeImpactSummarySection>;

export const CISummaryComponent: Story = {
  args: {
    title: 'Sample Title',
    subheader: 'Sample Subheader',
    chartColors,
    chartData,
    sx: defaultSx,
    showNoData: false,
  },
};
