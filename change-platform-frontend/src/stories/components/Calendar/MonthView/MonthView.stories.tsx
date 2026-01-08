// storybook
import type { Meta, StoryObj } from '@storybook/react';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// components
import MonthView, { IMonthView } from 'src/stories/components/Calendar/MonthView/MonthView';
import NotistackProvider from 'src/components/NotistackProvider';

// @types
import { CommunicationsArray } from 'src/validator/communications/communications';
import { Priority, Status } from 'src/constants/communications';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

const meta: Meta = {
  title: 'Calendar/MonthView',
  component: MonthView,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <AuthProvider>
        <Provider store={store}>
          <NotistackProvider>
            <Story />
          </NotistackProvider>
        </Provider>
      </AuthProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<IMonthView>;

const generateMockEvents = (): CommunicationsArray => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const mockEvents: CommunicationsArray = [];
  for (let i = 1; i <= 10; i += 1) {
    const date = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-${i
      .toString()
      .padStart(2, '0')}`;
    mockEvents.push({
      id: '1',
      communicationId: 'C0-0001',
      title: `event ${i}`,
      date,
      communicationStatus: Status.Completed,
      channelMedium: '1',
      contentEventType: ['Video'],
      approver: '',
      contentSources: '',
      endDate: '',
      engagement: '0',
      frequency: '',
      internalExternal: '',
      languages: [],
      legalPOC: '',
      locations: [],
      owner: '',
      priority: Priority.Yes,
      senderOrganizer: '',
      stakeholderGroups: [],
      subtitle: '',
      workstreams: [],
      changeImpacts: [],
      persona: [],
      projectId: '',
      projectName: '',
    });
  }

  return mockEvents;
};

export const DefaultMonthView: Story = {
  args: {
    defaultEventsCallback: generateMockEvents,
    programId: '1',
    projectId: '2',
  },
};
