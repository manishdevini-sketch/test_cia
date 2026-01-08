import type { Meta, StoryObj } from '@storybook/react';
import InteractiveCards, {
  IInteractiveCards,
  IInteractiveCardData,
  ProgramStatusRisk,
} from 'src/stories/components/Card/InteractiveCards';

const meta = {
  title: 'Card/InteractiveCards',
  component: InteractiveCards,
  tags: ['autodocs'],
} satisfies Meta<typeof InteractiveCards>;

export default meta;
type Story = StoryObj<typeof InteractiveCards>;

const defaultCardData = [
  {
    title: 'Program Delay',
    description: 'Reduce predicted 5-month delay...',
    borderPillText: 'Recommended',
  },
  {
    title: 'Program Delay',
    description: 'Reduce predicted 6-month delay...',
    borderPillText: 'Important',
  },
  {
    title: 'Program Delay',
    description: 'Reduce predicted 7-month delay...',
  },
];

const riskCardData: Array<IInteractiveCardData> = [
  {
    title: 'Program Delay',
    borderPillText: 'Recommended',
    risk: ProgramStatusRisk.HIGH,
    description: 'Reduce predicted 5-month delay...',
    pillText: 'Delayed',
    pillColor: '#FFC9C0',
  },
  {
    title: 'Cloud Transformation',
    borderPillText: 'Important',
    description: 'Delay in planned change impacts and mitigations',
    pillText: 'Delayed',
    pillColor: '#FFC9C0',
    risk: ProgramStatusRisk.MEDIUM,
  },
  {
    title: 'HR Transformation',
    description: '90% mitigated impacts',
    pillText: 'On Track',
    pillColor: '#A8DBFF',
    risk: ProgramStatusRisk.LOW,
  },
];

const fourCardData = [
  {
    title: 'Program Delay',
    description: 'Reduce predicted 5-month delay...',
  },
  {
    title: 'Program Delay',
    description: 'Reduce predicted 6-month delay...',
  },
  {
    title: 'Program Delay',
    description: 'Reduce predicted 7-month delay...',
  },
];

export const Default: Story = {
  args: {
    itemsPerRow: 2,
    data: defaultCardData,
    clickable: true,
    showTick: true,
  },
  render: (args: IInteractiveCards) => <InteractiveCards {...args} />,
};

export const Risk: Story = {
  args: {
    itemsPerRow: 2,
    data: riskCardData,
    clickable: true,
    greyDescription: true,
  },
  render: (args: IInteractiveCards) => <InteractiveCards {...args} />,
};

export const FourGrid: Story = {
  args: {
    itemsPerRow: 4,
    data: fourCardData,
    clickable: false,
  },
  render: (args: IInteractiveCards) => <InteractiveCards {...args} />,
};
