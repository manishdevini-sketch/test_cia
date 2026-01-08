import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Grid } from '@mui/material';

// components
import { IActionLineButton } from 'src/stories/components/Button/ActionLineButton';
import { ActionLineButton, SelectableActionLineButton } from 'src/stories/components/Button';

const meta = {
  title: 'Buttons/ActionLineButton',
  component: ActionLineButton,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ActionLineButton>;

export default meta;
type Story = StoryObj<typeof ActionLineButton>;

const linkButtonData = {
  title: 'Go to this chart in the Change Platform',
  icon: 'material-symbols:open-in-new',
  onClick: () => {
    alert('Clicked');
  },
};
const exploreButtonData = {
  title: 'Explore other topics',
  icon: 'ic:baseline-search',
  onClick: () => {
    alert('Clicked');
  },
};
const feedbackButtonsData = [
  {
    title: 'Yes, I agree.',
    icon: 'mdi:thumbs-up-outline',
    onClick: () => {
      alert('Thumb Up clicked');
    },
  },
  {
    title: 'No, I do not agree.',
    icon: 'mdi:thumbs-down-outline',
    onClick: () => {
      alert('Thumb down clicked');
    },
  },
];
const suggestionButtonsData = [
  {
    title: 'Get the management summary',
    icon: 'gg:list',
    onClick: () => {
      alert('Suggestion button clicked');
    },
  },
  {
    title: 'Hop directly to the most urgent topic',
    icon: 'material-symbols:warning-outline',
    onClick: () => {
      alert('Suggestion button clicked');
    },
  },
  {
    title: `Let's continue getting to know each other`,
    icon: 'ic:outline-message',
    onClick: () => {
      alert('Suggestion button clicked');
    },
  },
];

export const Link: Story = {
  args: linkButtonData,
  render: (args: IActionLineButton) => <ActionLineButton {...args} />,
};

export const Explore: Story = {
  args: exploreButtonData,
  render: (args: IActionLineButton) => <ActionLineButton {...args} />,
};

const FeedbackButtonsStoryRender = (props: IActionLineButton) => (
  <Grid container gap={1.25}>
    <ActionLineButton {...props} {...feedbackButtonsData[0]} />
    <ActionLineButton {...props} {...feedbackButtonsData[1]} />
  </Grid>
);

export const Feedback: Story = {
  args: {},
  render: (args: IActionLineButton) => <FeedbackButtonsStoryRender {...args} />,
};

const SuggestionButtonsStoryRender = (props: IActionLineButton) => (
  <Grid container gap={1.25} sx={{ maxWidth: '650px' }}>
    <ActionLineButton {...props} {...suggestionButtonsData[0]} />
    <ActionLineButton {...props} {...suggestionButtonsData[1]} />
    <ActionLineButton {...props} {...suggestionButtonsData[2]} />
  </Grid>
);

export const Suggestion: Story = {
  args: {},
  render: (args: IActionLineButton) => <SuggestionButtonsStoryRender {...args} />,
};

const SelectableSuggestionButtonsStoryRender = (props: IActionLineButton) => (
  <Grid container gap={1.25} sx={{ maxWidth: '650px' }}>
    <SelectableActionLineButton
      actionLineButtons={[
        { ...props, ...suggestionButtonsData[0] },
        { ...props, ...suggestionButtonsData[1] },
        { ...props, ...suggestionButtonsData[2] },
      ]}
    />
  </Grid>
);

export const SelectableSuggestion: Story = {
  args: {},
  render: (args: IActionLineButton) => <SelectableSuggestionButtonsStoryRender {...args} />,
};
