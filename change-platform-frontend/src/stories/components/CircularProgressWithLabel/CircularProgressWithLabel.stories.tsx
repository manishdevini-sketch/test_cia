import type { Meta, StoryObj } from '@storybook/react';
import { CircularProgressWithLabel } from 'src/stories/components/CircularProgressWithLabel';

const meta = {
  title: 'Graphs/CircularProgressWithLabel',
  component: CircularProgressWithLabel,
  tags: ['autodocs'],
} satisfies Meta<typeof CircularProgressWithLabel>;

export default meta;
type Story = StoryObj<typeof CircularProgressWithLabel>;

export const DefaultCircularProgress: Story = {
  render: () => <CircularProgressWithLabel value={70} />,
};
