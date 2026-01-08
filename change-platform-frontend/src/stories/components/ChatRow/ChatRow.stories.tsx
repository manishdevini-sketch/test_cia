// react
import type { Meta, StoryObj } from '@storybook/react';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// mui
import { Box } from '@mui/material';

// types
import {
  CHAT_ROLES,
  UIChatMessage,
  UIInsightItemProps,
  UIRecommendationItemProps,
  UIStrategyItemProps,
  UIActionItemProps,
  UIVisualizationProps,
  AXIS_TYPES,
} from 'src/@types/paretosChat';

// components
import { ChatRow } from 'src/stories/components/ChatRow';
import { ChatRowProps } from 'src/stories/components/ChatRow/ChatRow';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { FilledButton } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/ChatRow',
  component: ChatRow,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ChatRow>;

export default meta;
type Story = StoryObj<typeof ChatRow>;

const systemMessage: UIChatMessage = {
  id: '0',
  role: CHAT_ROLES.SYSTEM,
  content: 'You are ChatGPT, a large language model trained by OpenAI.',
};
const welcomeMessage: UIChatMessage = {
  id: '1',
  titleComponent: <SectionTitle title={'Good morning, John'} />,
  content:
    'There are four programs impacting 20,000 employees, with a collective goal to deliver $40M in business value by June 2025. Two (Automation and Cloud Transformation) are delayed, but the other two (HR Transformation and Business Process Transformation) are on track, with one mitigating 90% of impacts and the other completing go-live last week.',
  role: CHAT_ROLES.ASSISTANT,
};
const sampleMessage1: UIChatMessage = {
  id: '2',
  content: 'Can you guide me through the necessary steps to manage my change?',
  role: CHAT_ROLES.USER,
};
const sampleMessage2: UIChatMessage = {
  id: '3',
  content: 'That is a very good question. I would like to help you here.',
  role: CHAT_ROLES.ASSISTANT,
};

// To-Do: Missing mock data to able see the graph
const sampleChartVisualization: UIVisualizationProps = {
  dataset: [
    {
      x: '',
      y: 0,
    },
  ],
  type: 'none',
  xAxisType: AXIS_TYPES.STRING,
  xKey: 'x',
  xLabel: 'default',
  yAxisType: AXIS_TYPES.NUMBER,
  yKey: 'y',
  yLabel: 'default',
};

const sampleRecommendations: UIRecommendationItemProps[] = [
  {
    text: 'Text A',
    title: 'Title A',
  },
  {
    text: 'Text B',
    title: 'Title B',
  },
  {
    text: 'Text C',
    title: 'Title C',
  },
  {
    text: 'Text D',
    title: 'Title D',
  },
  {
    text: 'Text E',
    title: 'Title E',
  },
];

const sampleInsights: UIInsightItemProps[] = [
  {
    text: 'Text A',
    title: 'Title A',
    recommended: true,
  },
  {
    text: 'Text B',
    title: 'Title B',
    recommended: false,
  },
];

const sampleStrategies: UIStrategyItemProps[] = [
  {
    title: 'Title A',
    text: 'Text A',
    effort: 'LOW',
    confidence: 'LOW',
  },
  {
    title: 'Title B',
    text: 'Text B',
    effort: 'MEDIUM',
    confidence: 'MEDIUM',
  },
  {
    title: 'Title C',
    text: 'Text C',
    effort: 'HIGH',
    confidence: 'HIGH',
  },
];

const sampleActions: UIActionItemProps[] = [
  {
    title: 'Title A',
    text: 'Text A',
    recommended: true,
  },
  {
    title: 'Title B',
    text: 'Text B',
    recommended: false,
  },
];

const sampleWithChartVisualization: UIChatMessage = {
  id: '1',
  content: 'Here is the chart visualization:',
  role: CHAT_ROLES.ASSISTANT,
  visualization: sampleChartVisualization,
};

const sampleWithRecommendations: UIChatMessage = {
  id: '1',
  content: 'Here are five recommendations:',
  role: CHAT_ROLES.ASSISTANT,
  recommendations: sampleRecommendations,
};

const sampleWithInsights: UIChatMessage = {
  id: '1',
  content: 'Here are two insights:',
  role: CHAT_ROLES.ASSISTANT,
  insights: sampleInsights,
};

const sampleWithStrategies: UIChatMessage = {
  id: '1',
  content: 'Here are three strategies:',
  role: CHAT_ROLES.ASSISTANT,
  strategies: sampleStrategies,
};

const sampleWithActions: UIChatMessage = {
  id: '1',
  content: 'Here are two actions:',
  role: CHAT_ROLES.ASSISTANT,
  actions: sampleActions,
};

const sampleWithEmail: UIChatMessage = {
  id: '1',
  content: 'Here is an email:',
  role: CHAT_ROLES.ASSISTANT,
  email: 'test@accenture.com',
};

const sampleWithInteractive: UIChatMessage = {
  id: '1',
  content: 'Here is an interactive element:',
  role: CHAT_ROLES.ASSISTANT,
  interactiveElement: <FilledButton>An example button</FilledButton>,
};

function StoryRender(props: ChatRowProps) {
  const messages = [systemMessage, welcomeMessage, sampleMessage1, sampleMessage2];

  return (
    <Provider store={store}>
      {messages.map((message) => (
        <ChatRow {...props} key={message.id} message={message} />
      ))}
    </Provider>
  );
}

export const ConversationExample: Story = {
  args: {},
  render: (args) => <StoryRender {...args} />,
};

function WelcomeMessageRender(props: ChatRowProps) {
  const messages = [welcomeMessage];

  return (
    <Provider store={store}>
      {messages.map((message) => (
        <ChatRow key={message.id} {...props} message={message} />
      ))}
    </Provider>
  );
}
export const WelcomeMessage: Story = {
  args: {},
  render: (args) => <WelcomeMessageRender {...args} />,
};

function StoryChartVisualizationRender(props: ChatRowProps) {
  const messages = [sampleWithChartVisualization];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const ChartVisualization: Story = {
  args: {},
  render: (args) => <StoryChartVisualizationRender {...args} />,
};

function StoryRecommendationsRender(props: ChatRowProps) {
  const messages = [sampleWithRecommendations];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Recommendations: Story = {
  args: {},
  render: (args) => <StoryRecommendationsRender {...args} />,
};

function StoryInsightsRender(props: ChatRowProps) {
  const messages = [sampleWithInsights];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Insights: Story = {
  args: {},
  render: (args) => <StoryInsightsRender {...args} />,
};

function StoryStrategiesRender(props: ChatRowProps) {
  const messages = [sampleWithStrategies];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Strategies: Story = {
  args: {},
  render: (args) => <StoryStrategiesRender {...args} />,
};

function StoryActionsRender(props: ChatRowProps) {
  const messages = [sampleWithActions];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Actions: Story = {
  args: {
    // eslint-disable-next-line no-alert
    onActionClick: () => alert('Clicked action'),
  },
  render: (args) => <StoryActionsRender {...args} />,
};

function StoryEmailRender(props: ChatRowProps) {
  const messages = [sampleWithEmail];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Email: Story = {
  args: {
    // eslint-disable-next-line no-alert
    onActionClick: () => alert('Clicked email'),
  },
  render: (args) => <StoryEmailRender {...args} />,
};

function StoryInteractiveRender(props: ChatRowProps) {
  const messages = [sampleWithInteractive];

  return (
    <Provider store={store}>
      <Box sx={{ width: '700px' }}>
        {messages.map((message) => (
          <ChatRow key={message.id} {...props} message={message} />
        ))}
      </Box>
    </Provider>
  );
}

export const Interactive: Story = {
  args: {},
  render: (args) => <StoryInteractiveRender {...args} />,
};
