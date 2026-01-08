// storybook
import { impactDescription, impactMultiDescription } from '@/stories/components/Slider/Slider.data';
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useEffect, useState } from 'react';

// components
import SuggestedActionSections from 'src/stories/components/CISummarySection/SuggestedActionSections';

// data
import {
  impactedLabel,
  impactValue,
  sliderData,
  valueLabelFormat,
} from 'src/stories/components/Slider';

const meta = {
  title: 'Display/SuggestedActionSections',
  component: SuggestedActionSections,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SuggestedActionSections>;

export default meta;
type Story = StoryObj<typeof SuggestedActionSections>;

const StoryRender = ({ ...args }) => {
  const [value, setValue] = useState<number>(args.value);

  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setValue(newValue);
    }
  };

  useEffect(() => {
    setValue(args.value);
  }, [args.value]);

  const { averageScore, impactLevel } = impactValue(value);

  return (
    <SuggestedActionSections
      {...args}
      value={averageScore}
      handleChange={handleChange}
      sliderData={sliderData}
      minValue={0.9}
      maxValue={5.1}
      steps={1}
      valueLabelFormat={valueLabelFormat}
      isCustomSlider
      impactLevel={impactLevel}
      impactedLabel={impactedLabel}
    />
  );
};

export const SuggestedActionDefault: Story = {
  args: { value: 2 },
  render: StoryRender,
};

const CustomStoryRender = ({ ...args }) => {
  const [value, setValue] = useState<number>(args.value);

  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setValue(newValue);
    }
  };

  useEffect(() => {
    setValue(args.value);
  }, [args.value]);

  const { averageScore, impactLevel } = impactValue(value);

  const impactLabel = `The impact of this project on People is ${impactLevel}. Consider ${impactDescription(impactLevel)}`;

  return (
    <SuggestedActionSections
      {...args}
      value={averageScore}
      handleChange={handleChange}
      sliderData={sliderData}
      minValue={0.9}
      maxValue={5.1}
      steps={1}
      valueLabelFormat={valueLabelFormat}
      isCustomSlider
      impactLevel={impactLevel}
      impactedLabel={impactLabel}
    />
  );
};

export const CustomSuggestedAction: Story = {
  args: { value: 4 },
  render: CustomStoryRender,
};

const CustomStoryRenderMultiData = ({ ...args }) => {
  const [value, setValue] = useState<number>(args.value);
  const [category, setCategory] = useState<string>(args.category);

  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setValue(newValue);
    }
  };

  useEffect(() => {
    setValue(args.value);
    setCategory(args.category);
  }, [args.value, args.category]);

  const { averageScore, impactLevel } = impactValue(value);

  const impactLabel = impactMultiDescription(category, impactLevel);

  return (
    <SuggestedActionSections
      {...args}
      value={averageScore}
      handleChange={handleChange}
      sliderData={sliderData}
      minValue={0.9}
      maxValue={5.1}
      steps={1}
      valueLabelFormat={valueLabelFormat}
      isCustomSlider
      impactLevel={impactLevel}
      impactedLabel={impactLabel}
    />
  );
};

export const CustomSuggestedActionMultiData: Story = {
  args: { value: 1 },
  render: CustomStoryRenderMultiData,
};
