// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useEffect, useState } from 'react';

// mui
import { Stack } from '@mui/material';

// component
import Slider from '@/stories/components/Slider/Slider';

// data
import {
  impactValue,
  sliderData,
  valueLabelFormat,
} from 'src/stories/components/Slider/Slider.data';

const meta = {
  title: 'Display/Slider',
  component: Slider,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof Slider>;

const StoryRender = ({ ...args }) => {
  const [value, setValue] = useState<number>(args.value);

  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number' && newValue !== value) {
      setValue(newValue);
    }
  };

  useEffect(() => {
    setValue(args.value);
  }, [args.value]);

  return (
    <Stack justifyContent="center" alignItems="center">
      <Slider
        {...args}
        value={value}
        handleChange={handleChange}
        marks
        minValue={10}
        maxValue={100}
        steps={10}
        isCustomSlider={false}
      />
    </Stack>
  );
};

export const Default: Story = {
  args: { value: 30 },
  render: StoryRender,
};

const CustomStoryRender = ({ ...args }) => {
  const [value, setValue] = useState<number>(args.value);

  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setValue(newValue);
    }
  };

  const { averageScore } = impactValue(value);

  useEffect(() => {
    setValue(args.value);
  }, [args.value]);

  return (
    <Stack
      justifyContent="center"
      alignItems="center"
      sx={{ width: 400, height: 400, background: 'aliceblue' }}
    >
      <Slider
        {...args}
        value={averageScore}
        handleChange={handleChange}
        sliderData={sliderData}
        minValue={0.9}
        maxValue={5.1}
        valueLabelFormat={valueLabelFormat}
        steps={1}
        isCustomSlider
      />
    </Stack>
  );
};

export const CustomSlider: Story = {
  args: { value: 2 },
  render: CustomStoryRender,
};
