import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Grid } from '@mui/material';

// components
import { IFeedbackButton } from 'src/stories/components/Button/FeedbackButton';
import { FeedbackButton } from 'src/stories/components/Button';

const meta = {
  title: 'Buttons/FeedbackButton/FeedbackButton',
  component: FeedbackButton,
  tags: ['autodocs'],
} satisfies Meta<typeof FeedbackButton>;

export default meta;
type StoryAtomic = StoryObj<typeof FeedbackButton>;

const feedbackButtonsData = [
  {
    icon: 'mdi:thumbs-up-outline',
    onClick: () => alert('clicked button up'),
  },
  {
    icon: 'mdi:thumbs-down-outline',
    onClick: () => alert('clicked button down'),
  },
];

const FeedbackButtonsStoryRender = (props: IFeedbackButton) => (
  <Grid container gap={1.5}>
    <FeedbackButton {...props} {...feedbackButtonsData[0]} />
    <FeedbackButton {...props} {...feedbackButtonsData[1]} />
  </Grid>
);

export const FeedbackCustom: StoryAtomic = {
  args: {},
  render: (args: IFeedbackButton) => <FeedbackButtonsStoryRender {...args} />,
};
