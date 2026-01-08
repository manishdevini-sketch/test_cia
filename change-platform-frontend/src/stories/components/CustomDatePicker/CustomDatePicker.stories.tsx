import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import CustomDatePicker, {
  CustomDatePickerProps,
} from 'src/stories/components/CustomDatePicker/CustomDatePicker';
// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Input/DatePicker',
  component: CustomDatePicker,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof CustomDatePicker>;

export default meta;
type Story = StoryObj<typeof CustomDatePicker>;

function StoryRender(props: CustomDatePickerProps) {
  const [selectedDate, setSelectedDate] = useState(undefined);
  const onDateChange = (date) => {
    if (date) {
      setSelectedDate(date);
    } else {
      setSelectedDate(undefined);
    }
  };
  return <CustomDatePicker {...props} selectedDate={selectedDate} onChange={onDateChange} />;
}

export const NoTitle: Story = {
  args: {},
  render: (args) => <StoryRender {...args} />,
};

export const WithTitle: Story = {
  args: {
    label: 'Title',
  },
  render: (args) => <StoryRender {...args} />,
};

export const ErrorNoMsg: Story = {
  args: {
    hasError: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const ErrorMsg: Story = {
  args: {
    errorMsg: 'End date can’t be before start date',
  },
  render: (args) => <StoryRender {...args} />,
};

export const View: Story = {
  args: {
    isView: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const Unselected: Story = {
  args: {
    isUnselected: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const DateFormat: Story = {
  args: {
    placeholder: 'DD/MM/YYYY',
    dateFormat: 'dd/MM/yyyy',
  },
  render: (args) => <StoryRender {...args} />,
};

export const Placeholder: Story = {
  args: {
    placeholder: 'Pick a date',
  },
};

export const MinDate: Story = {
  args: {
    minDate: new Date('10/10/2023'),
  },
  render: (args) => <StoryRender {...args} />,
};

export const MaxDate: Story = {
  args: {
    maxDate: new Date('01/01/2024'),
  },
  render: (args) => <StoryRender {...args} />,
};
