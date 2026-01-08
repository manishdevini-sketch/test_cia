import type { Meta, StoryObj } from '@storybook/react';
import ProjectInsights, {
  ProjectInsightsSize,
} from 'src/stories/components/ProjectInsights/ProjectInsights';
import ChatCopilotGrid, {
  IChatCopilotGrid,
} from 'src/stories/components/ChatBotApp/containers/ChatCopilotGrid';

const meta = {
  title: 'ChatBotApp/Container/ChatCopilotGrid',
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  component: ChatCopilotGrid,
  tags: ['autodocs'],
} satisfies Meta<typeof ChatCopilotGrid>;

export default meta;
type Story = StoryObj<typeof ChatCopilotGrid>;

const ctaLabelSx = {
  fontSize: '16px',
  fontStyle: 'normal',
  fontWeight: '400',
  lineHeight: '20px',
};

const sx = {
  width: '210px',
  height: '100%',
};

const cardData = [
  {
    title: 'Most impacted stakeholder group',
    id: 'insight-copilot-id-1',
    icon: 'ic:outline-people',
    iconColor: 'blue',
    statusDescription: 'Insights',
    color: 'purple',
    ctaLabel: 'IT Analysts',
    actionButtonTitle: 'Review',
  },
  {
    title: 'Highest change impact this month',
    id: 'insight-copilot-id-2',
    icon: 'ic:info',
    iconColor: 'blue',
    statusDescription: 'Insights',
    color: 'purple',
    ctaLabel: 'Design & Develop',
    actionButtonTitle: 'Review',
  },
  {
    title: 'Needs attention',
    id: 'insight-copilot-id-3',
    icon: 'ic:trending-up',
    iconColor: 'blue',
    statusDescription: 'Insights',
    color: 'purple',
    ctaLabel: 'Change Network',
    actionButtonTitle: 'Review',
  },
];

export const Default: Story = {
  args: {
    itemsPerRow: 3,
  },
  render: (args: IChatCopilotGrid) => (
    <ChatCopilotGrid {...args}>
      {cardData.map((card, index) => (
        <ProjectInsights
          hideActionButton={false}
          size={ProjectInsightsSize.SMALL}
          useCopilotStyle
          cardData={card}
          sx={sx}
          ctaLabelSx={ctaLabelSx}
          actionButtonIcon={'mdi:arrow-forward'}
        />
      ))}
    </ChatCopilotGrid>
  ),
};
