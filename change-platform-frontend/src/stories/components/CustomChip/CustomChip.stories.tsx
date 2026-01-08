'use client';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// mui
import { useTheme } from '@mui/material';

// component
import { CustomChip } from 'src/stories/components/CustomChip/CustomChip';

// mock
import { getCommunicationStatusOption } from 'src/_cmp_mock';

const meta = {
  title: 'Display/CustomChip',
  component: CustomChip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CustomChip>;

export default meta;
type Story = StoryObj<typeof CustomChip>;

export const DefaultChip: Story = {
  args: {
    label: 'Some text',
  },
};

function ManyChipRender() {
  const theme = useTheme();
  const communicationsStatusOption = getCommunicationStatusOption(theme);

  return (
    <>
      {communicationsStatusOption.status.map((data) => (
        <CustomChip
          key={data.id}
          label={data.name}
          sx={{
            color: data.color,
            backgroundColor: data.backgroundColor,
            padding: '1px',
            marginLeft: '6px',
          }}
        />
      ))}
    </>
  );
}
export const ManyChips: Story = {
  args: {},
  render: (args) => <ManyChipRender {...args} />,
};
