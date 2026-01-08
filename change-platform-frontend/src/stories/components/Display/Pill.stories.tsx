// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { Pill, SIZES } from '@/stories/components/Display';

const meta = {
  title: 'Display/Pill',
  component: Pill,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Pill>;

export default meta;
type Story = StoryObj<typeof Pill>;

export const Default: Story = {
  args: {
    label: 'Deployment',
  },
};

export const VeryHigh: Story = {
  args: {
    label: 'Very High',
    size: SIZES.MEDIUM,
  },
};

export const High: Story = {
  args: {
    label: 'High',
    size: SIZES.MEDIUM,
  },
};

export const Medium: Story = {
  args: {
    label: 'Medium',
    size: SIZES.MEDIUM,
  },
};

export const Low: Story = {
  args: {
    label: 'Low',
    size: SIZES.MEDIUM,
  },
};

export const VeryLow: Story = {
  args: {
    label: 'Very Low',
    size: SIZES.MEDIUM,
  },
};

export const BlueMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'blue',
    textColor: 'pillBlue',
  },
};

export const SuccessMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'success',
    textColor: 'green',
  },
};

export const WarningMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'warning',
    textColor: 'brown',
  },
};

export const AlertMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'alert',
    textColor: 'lightRed',
  },
};

export const GrapeMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'lightGrape',
    textColor: 'grape',
  },
};

export const PurpleMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'lightPurple',
    textColor: 'purple',
  },
};

export const TealMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'lightTeal',
    textColor: 'teal',
  },
};

export const SelectMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'select',
    textColor: 'grey',
  },
};

export const WhiteMediumPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'white',
    textColor: 'grey',
  },
};

export const PillWithStartIcon: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'blue',
    textColor: 'pillBlue',
    startIcon: 'ic:baseline-plus',
  },
};

export const PillWithEndIcon: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'blue',
    textColor: 'pillBlue',
    endIcon: 'ic:baseline-plus',
  },
};

export const PillWithStartAndEndIcon: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.MEDIUM,
    pillColor: 'blue',
    textColor: 'pillBlue',
    startIcon: 'ic:baseline-plus',
    endIcon: 'ic:baseline-plus',
  },
};

export const BlueSmallPill: Story = {
  args: {
    label: 'Deployment',
    size: SIZES.SMALL,
    pillColor: 'blue',
    textColor: 'pillBlue',
  },
};
