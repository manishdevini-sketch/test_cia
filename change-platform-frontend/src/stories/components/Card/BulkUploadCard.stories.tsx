import type { Meta, StoryObj } from '@storybook/react';
import BulkUploadCard from 'src/stories/components/Card/BulkUploadCard';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Card/BulkUploadCard',
  component: BulkUploadCard,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
} satisfies Meta<typeof BulkUploadCard>;

export default meta;
type Story = StoryObj<typeof BulkUploadCard>;

const cardData = {
  id: 'bulk-upload-1',
  title: 'Download Template',
  description: (
    <>
      Get our latest Change Impact template, updated on <strong>May 30, 2023</strong>.
    </>
  ),
  icon: '/assets/icons/bulk-upload/download-icon.svg',
  link: 'www.accenture.com',
  actionButtonTitle: 'Download template',
};

export const BulkUploadCardDefault: Story = {
  render: () => <BulkUploadCard cardData={cardData} />,
};
