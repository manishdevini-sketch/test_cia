import type { Meta, StoryObj } from '@storybook/react';
import { UpcomingEventsCard } from 'src/stories/components/Card/UpcomingEventsCard';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Card/UpcomingEventsCard',
  component: UpcomingEventsCard,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
} satisfies Meta<typeof UpcomingEventsCard>;

export default meta;
type Story = StoryObj<typeof UpcomingEventsCard>;

const cardData = [
  {
    id: 'event-1',
    title: 'Communication Plan',
    startDate: '2023-04-18T06:48:47.733Z',
    icon: 'ph:laptop',
  },
  {
    id: 'event-2',
    title: 'Core Team Weekly Sync',
    startDate: '2023-04-19T09:48:47.733Z',
    icon: 'ph:laptop',
  },
  {
    id: 'event-3',
    title: 'North America Global Offsite',
    startDate: '2023-04-22T09:48:47.733Z',
    endDate: '2023-04-24T09:48:47.733Z',
    icon: 'icon-park-outline:connect',
  },
  {
    id: 'event-4',
    title: 'Publish Welcome Post',
    startDate: '2023-04-26T09:48:47.733Z',
    icon: 'mdi:message-outline',
  },
];

export const UpcomingEventsCardDefault: Story = {
  args: {
    cardData,
  },
  render: (args) => <UpcomingEventsCard sx={{ width: '150%' }} {...args} />,
};
