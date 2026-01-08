import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import FrequencySelector, {
  FrequencySelectorProps,
} from 'src/stories/components/Frequency/FrequencySelector';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Input/FrequencySelector',
  component: FrequencySelector,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof FrequencySelector>;

const frequencyOptions = [
  {
    id: 'frequency',
    options: [
      {
        id: '1',
        value: 1,
      },
      {
        id: '2',
        value: 2,
      },
      {
        id: '3',
        value: 3,
      },
    ],
  },
  {
    id: 'duration',
    options: [
      {
        id: 'week',
        value: 'week',
      },
      {
        id: 'month',
        value: 'month',
      },
      {
        id: 'year',
        value: 'year',
      },
    ],
  },
  {
    id: 'dayoftheweek',
    options: [
      {
        id: 'Monday',
        label: 'M',
        value: 'Monday',
        checked: false,
      },
      {
        id: 'Tuesday',
        label: 'T',
        value: 'Tuesday',
        checked: false,
      },
      {
        id: 'Wednesday',
        label: 'W',
        value: 'Wednesday',
        checked: false,
      },
      {
        id: 'Thursday',
        label: 'T',
        value: 'Thursday',
        checked: false,
      },
      {
        id: 'Friday',
        label: 'F',
        value: 'Friday',
        checked: false,
      },
      {
        id: 'Saturday',
        label: 'S',
        value: 'Saturday',
        checked: false,
      },
      {
        id: 'Sunday',
        label: 'S',
        value: 'Sunday',
        checked: false,
      },
    ],
  },
];

export interface SelectedOptions {
  selectedDropdown1: string;
  selectedDropdown2: string;
  selectedCheckboxes: string[];
}

export default meta;
type Story = StoryObj<typeof FrequencySelector>;

function StoryRender(props: FrequencySelectorProps) {
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({
    selectedDropdown1: '',
    selectedDropdown2: '',
    selectedCheckboxes: [],
  });

  return (
    <FrequencySelector
      {...props}
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
    />
  );
}

export const FreuquencySelectorExample: Story = {
  args: {
    frequencyTitle: 'Select frequency',
    frequencyOptions,
    handleFieldChange: () => {},
  },
  render: (args) => <StoryRender {...args} />,
};
