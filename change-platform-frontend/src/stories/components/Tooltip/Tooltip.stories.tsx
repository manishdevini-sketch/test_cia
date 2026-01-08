// Tooltip.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';

// @mui
import { IconButton, Typography } from '@mui/material';

// component
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';
import { Iconify } from 'src/stories/components/Iconify';
import { Pill } from '@/stories/components/Display';

// test-library
// eslint-disable-next-line import/no-extraneous-dependencies
import { userEvent as userStoryEvent, within } from '@storybook/testing-library';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/Tooltip',
  component: Tooltip,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
  argTypes: {},
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

const SampleChildIcon = () => (
  <IconButton aria-label="Tooltip">
    <Iconify color={'#919EAB'} icon={'mdi:info-circle-outline'} width={18} height={18} />
  </IconButton>
);

const SampleChildText = () => <Typography>Hover over me</Typography>;

export const LargeTooltip: Story = {
  args: {
    title: 'Tooltip text',
    description: 'Tooltip text',
    iconContent: 'mdi:info-circle-outline',
    buttonLabel: 'Button',
    placement: 'bottom-start',
    size: 'large',
    children: SampleChildIcon(),
    onButtonClick: () => null,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const tooltipTrigger = canvas.getByLabelText('Tooltip');
    // Click interaction withiin the tooltip
    userStoryEvent.click(tooltipTrigger);
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    // Hover interaction withiin the tooltip
    userStoryEvent.hover(tooltipTrigger);
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    // keyboard interaction within the tooltip
    userStoryEvent.type(tooltipTrigger, '{enter}');
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    // Mouse interaction withiin the tooltip
    userStoryEvent.unhover(tooltipTrigger);
  },
};

export const MediumTooltip: Story = {
  args: {
    title: 'Tooltip text',
    iconContent: 'mdi:info-circle-outline',
    description: 'Tooltip text',
    placement: 'bottom-start',
    children: SampleChildIcon(),
    size: 'medium',
    arrow: false,
  },
};

export const MediumTooltipWithSlotPlaceholder: Story = {
  args: {
    title: 'Tooltip text',
    iconContent: 'mdi:info-circle-outline',
    description: 'Tooltip text',
    placement: 'bottom-start',
    children: SampleChildIcon(),
    slotPlaceholder: <Pill label={'Deployment'} pillColor="blue" textColor="pillBlue" />,
    size: 'medium',
  },
};

export const SmallTooltip: Story = {
  args: {
    title: 'Tooltip text',
    description: 'Tooltip text',
    placement: 'bottom-start',
    children: SampleChildIcon(),
    size: 'small',
  },
};

export const ExtraSmallTooltip: Story = {
  args: {
    title: 'Tooltip text',
    placement: 'bottom-start',
    children: SampleChildIcon(),
    size: 'extra-small',
  },
};

export const SmallTooltipWithTextChild: Story = {
  args: {
    title: 'Tooltip text',
    description: 'Tooltip text',
    placement: 'bottom-start',
    children: SampleChildText(),
    size: 'small',
  },
};
