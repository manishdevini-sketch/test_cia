import type { Meta, StoryObj } from '@storybook/react';

// components
import { BulkUploadList } from 'src/stories/components/BulkUpload';

// mock
import { bulkUploadMethods } from 'src/_cmp_mock/_bulk_upload';

const meta = {
  title: 'BulkUpload/BulkUploadList',
  component: BulkUploadList,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof BulkUploadList>;

export default meta;
type Story = StoryObj<typeof BulkUploadList>;

export const BulkUploadListExample: Story = {
  args: {
    twice: false,
    bulkUploadActions: bulkUploadMethods.cards,
  },

  render: (args) => (
    <BulkUploadList
      {...args}
      sx={{
        'h3, > p': { display: 'none' },
        '> .MuiBox-root': { paddingLeft: '0', marginTop: '16px', gap: '16px' },
      }}
    />
  ),
};
