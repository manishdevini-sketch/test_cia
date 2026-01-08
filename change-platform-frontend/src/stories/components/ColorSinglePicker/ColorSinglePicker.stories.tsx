// mui
import { Stack } from '@mui/material';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useState } from 'react';

// Comp
import ColorSinglePicker from 'src/stories/components/ColorSinglePicker/ColorSinglePicker';

// static
import { getColorOptions } from 'src/_cmp_static/_calendar';

const meta = {
  title: 'Display/ColorSinglePicker',
  component: ColorSinglePicker,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ColorSinglePicker>;

export default meta;
type Story = StoryObj<typeof ColorSinglePicker>;

export const DefaultColorSinglePicker: Story = {
  render: () => {
    const colorOptions = getColorOptions();

    const [value, setValue] = useState(colorOptions[0]);

    const handleChangeValue = (event) => {
      setValue(event.target.value);
    };

    return (
      <Stack spacing={3} sx={{ p: 3 }}>
        <ColorSinglePicker
          onClick={(e) => {
            const inputElement = e.target as HTMLInputElement;
            alert(`Selected value: ${inputElement.value}`);
          }}
          colors={colorOptions}
          value={value}
          onChange={handleChangeValue}
        />
      </Stack>
    );
  },
};
