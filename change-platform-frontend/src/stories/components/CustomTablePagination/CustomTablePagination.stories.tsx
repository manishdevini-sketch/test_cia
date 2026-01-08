'use client';

// react
import { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { CustomTablePagination } from 'src/stories/components/CustomTablePagination/CustomTablePagination';

const meta: Meta = {
  title: 'Table/CustomTablePagination',
  component: CustomTablePagination,
  tags: ['autodocs'],
  argTypes: {
    handleShowChange: {
      control: {
        type: 'text',
      },
    },
    handlePageChange: {
      control: {
        type: 'text',
      },
    },
    showResultPerPage: {
      control: {
        type: 'boolean',
      },
    },
  },
} satisfies Meta<typeof CustomTablePagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CustomTablePaginationDefault: Story = (args) => {
  const [pageValue, setPageValue] = useState(0);
  const [showValue, setShowValue] = useState(8);

  const { handleShowChange, handlePageChange, showResultPerPage } = args;

  const onShowChange = (event) => {
    const newNum = parseInt(event.target.value, 10);
    setShowValue(newNum);
    handleShowChange?.(event);
  };

  const onPageChange = (event, newPage) => {
    setPageValue(newPage);
    handlePageChange?.(event, newPage);
  };

  return (
    <CustomTablePagination
      {...args}
      showValue={showValue}
      handleShowChange={handleShowChange}
      pageValue={pageValue}
      handlePageChange={handlePageChange}
      rowSelectionValue={[...new Set([showValue, 8, 10, 25])]}
      showResultPerPage={showResultPerPage ?? true}
    />
  );
};

CustomTablePaginationDefault.args = {
  showValue: 8,
  handleShowChange: () => {},
  rowSelectionValue: [8, 10, 25],
  length: 15,
  pageValue: 1,
  handlePageChange: () => {},
  totalPage: 5,
  showResultPerPage: true,
};
