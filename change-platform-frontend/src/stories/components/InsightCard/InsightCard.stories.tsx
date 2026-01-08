// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useState } from 'react';

// component
import { InsightCard } from '@/stories/components/InsightCard';
import {
  noDataMock,
  options,
  stakeholderData,
} from '@/stories/components/InsightCard/InsightCard.data';

// mui
import { Stack } from '@mui/material';

const meta: Meta = {
  title: 'Card/InsightCard',
  component: InsightCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

const InsightCardRenderer = ({
  selectedOptions,
  setSelectedOptions,
  defaultTimeframe,
  isSkeletonLoading,
  ...args
}) => {
  const handleSelectOnSelect = (id: string, value: string[]) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [id]: value,
    }));
    console.log(`Select changed for card ${id}:`, value);
  };

  return (
    <Stack sx={{ padding: 32, background: '#f5f5f5' }}>
      <Stack direction="row" columnGap={1.25}>
        {Object.keys(selectedOptions).map((id) => {
          const selectedTimeframe = selectedOptions[id]?.[0] || defaultTimeframe;
          const insightData = stakeholderData[selectedTimeframe]?.find((d) => d.id === id);

          return insightData ? (
            <InsightCard
              handleExploreMore={setSelectedOptions}
              id={''}
              label={''}
              key={insightData.id}
              insight={insightData}
              {...args}
              options={options}
              selectedOptions={selectedOptions[id] || []}
              handleSelectOnSelect={(value) => handleSelectOnSelect(insightData.id, value)}
              sx={{ backgroundColor: '#FFFFFF' }}
              link="/"
              isSkeletonLoading={isSkeletonLoading}
            />
          ) : null;
        })}
      </Stack>
    </Stack>
  );
};

const StoryRenderDefault = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: string[] }>({
    '1': ['thisMonth'], // Default selection per card
    '2': ['thisMonth'],
  });

  return (
    <InsightCardRenderer
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
      defaultTimeframe="thisMonth"
      {...args}
      isSkeletonLoading
    />
  );
};

export const InsightCardDefault: Story = {
  args: {
    tooltipText: 'This is a tooltip',
  },
  render: StoryRenderDefault,
};

const StoryRenderWithLongTitle = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: string[] }>({
    '1': ['nextMonth'], // Default selection per card
    '2': ['nextMonth'],
  });

  return (
    <InsightCardRenderer
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
      defaultTimeframe="nextMonth"
      {...args}
      isSkeletonLoading
    />
  );
};

export const InsightCardWithTooltip: Story = {
  args: {
    tooltipText: 'This is a tooltip',
  },
  render: StoryRenderWithLongTitle,
};

const StoryRenderNoData = ({ ...args }) => {
  const handleEmailClick = () => {
    console.log('Email clicked!');
  };

  return (
    <Stack direction="row" columnGap={1.25}>
      {noDataMock?.map((data) => (
        <InsightCard
          handleExploreMore={handleEmailClick}
          id={''}
          label={''}
          key={data.id}
          {...args}
          errorTitle={data.title}
          handleEmailClick={handleEmailClick}
          sx={{ backgroundColor: '#f5f5f5' }}
        />
      ))}
    </Stack>
  );
};

export const InsightCardServerError: Story = {
  args: {
    tooltipText: 'This is a tooltip',
  },
  render: StoryRenderNoData,
};

const StoryRenderInsufficientData = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: string[] }>({
    '1': ['previousMonth'], // Default selection per card
    '2': ['previousMonth'],
  });

  return (
    <InsightCardRenderer
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
      defaultTimeframe="previousMonth"
      {...args}
      isSkeletonLoading
    />
  );
};

export const InsightCardInsufficientData: Story = {
  args: {
    tooltipText: 'This is a tooltip',
  },
  render: StoryRenderInsufficientData,
};

const StoryRenderNoImpact = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: string[] }>({
    '1': ['overAll'], // Default selection per card
    '2': ['overAll'],
  });

  return (
    <InsightCardRenderer
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
      defaultTimeframe="overAll"
      {...args}
      isSkeletonLoading
    />
  );
};

export const InsightCardNoImpact: Story = {
  args: {
    tooltipText: 'This is a tooltip',
  },
  render: StoryRenderNoImpact,
};

const StoryRenderLoading = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: string[] }>({
    '1': ['thisMonth'], // Default selection per card
    '2': ['thisMonth'],
  });

  return (
    <InsightCardRenderer
      selectedOptions={selectedOptions}
      setSelectedOptions={setSelectedOptions}
      defaultTimeframe="thisMonth"
      {...args}
      isSkeletonLoading={false}
    />
  );
};

export const InsightCardLoading: Story = {
  args: {
    tooltipText: 'This is a tooltip',
    isSkeletonLoading: false,
  },
  render: StoryRenderLoading,
};
