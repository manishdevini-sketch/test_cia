// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { BulkUploadAdminSelector } from '@/stories/components/BulkUploadV2';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// contexts
import { BulkUploadModalProvider, TopicsEnum } from 'src/contexts/BulkUploadModalContext';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadAdminSelector',
  component: BulkUploadAdminSelector,
  argTypes: {
    activePage: {
      control: {
        type: 'object',
      },
    },
  },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <BulkUploadModalProvider>
          <Story />
        </BulkUploadModalProvider>
      </Provider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof BulkUploadAdminSelector>;

export const DefaultState: Story = {
  render: () => <BulkUploadAdminSelector />,
};
