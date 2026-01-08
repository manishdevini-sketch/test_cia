import type { Meta, StoryObj } from '@storybook/react';
import { InsightScan } from 'src/stories/components/InsightScan/InsightScan';

const meta: Meta = {
  title: 'Graphs/InsightScan',
  component: InsightScan,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof InsightScan>;

export default meta;

type Story = StoryObj<typeof InsightScan>;

const input = {
  dots: [
    { x: 40, y: 60 },
    { x: 50, y: 62 },
    { x: 60, y: 60 },
    { x: 70, y: 72 },
    { x: 72, y: 77 },
    { x: 73, y: 75 },
    { x: 82, y: 90 },
  ],
  marker: { x: 70, y: 70 },
};

export const Default: Story = {
  args: {
    ...input,
  },
};
