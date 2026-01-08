import { Meta, StoryObj } from '@storybook/react';
import {
  UploadSummaryError,
  IUploadSummaryError,
  UploadConstants,
} from 'src/stories/components/BulkUpload';

const meta: Meta = {
  title: 'BulkUpload/UploadSummaryError',
  component: UploadSummaryError,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<IUploadSummaryError>;

export const GenericError: Story = {
  args: {
    errorMessage: UploadConstants.UPLOAD_SUMMARY_GENERIC_ERROR_MSG,
  },
};

export const FileSizeError: Story = {
  args: {
    errorMessage: UploadConstants.UPLOAD_SUMMARY_SIZE_ERROR_MSG,
  },
};
