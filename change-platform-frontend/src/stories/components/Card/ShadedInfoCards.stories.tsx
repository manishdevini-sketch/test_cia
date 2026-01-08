import { Grid, useTheme } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react';
import { ShadedInfoCards } from 'src/stories/components/Card';
import { IShadedInfoCards } from 'src/stories/components/Card/ShadedInfoCards';

const meta = {
  title: 'Card/ShadedInfoCards',
  component: ShadedInfoCards,
  tags: ['autodocs'],
} satisfies Meta<typeof ShadedInfoCards>;

export default meta;
type Story = StoryObj<typeof ShadedInfoCards>;

const projectsCardData = {
  title: 'Projects',
  description: 'How is the overall projects status?\n\nWhat is the project with the highest risk?',
  icon: '/assets/icons/cards/whirl-icon.svg',
  onClick: () => {},
};
const stakeholdersCardData = {
  title: 'Stakeholders',
  description:
    'What Stakeholder Group has the most negative Employee Sentiment?\n\nWhich Stakeholder Group needs to be prioritized?',
  icon: '/assets/icons/cards/circular-discs-icon.svg',
  onClick: () => {},
};
const changeImpactsCardData = {
  title: 'Change Impacts',
  description: `What Project/Stakeholder Group has the highest Change Intensity?\n\nWhat Project/Stakeholder Group has the most unmitigated Change Impacts?`,
  icon: '/assets/icons/cards/cuboid-icon.svg',
  onClick: () => {},
};
export const Projects: Story = {
  args: projectsCardData,
  render: (args: IShadedInfoCards) => <ShadedInfoCards {...args} />,
};

const FeedbackCardsStoryRender = (props: IShadedInfoCards) => {
  const theme = useTheme();

  return (
    <Grid container spacing={1.25}>
      <Grid item xs={4}>
        <ShadedInfoCards {...props} {...projectsCardData} />
      </Grid>
      <Grid item xs={4}>
        <ShadedInfoCards
          {...props}
          {...stakeholdersCardData}
          sx={{
            backgroundColor: theme.palette.cmp.secondaryGrape90,
          }}
        />
      </Grid>
      <Grid item xs={4}>
        <ShadedInfoCards
          {...props}
          {...changeImpactsCardData}
          sx={{
            backgroundColor: theme.palette.cmp.teal[100],
          }}
        />
      </Grid>
    </Grid>
  );
};

export const SeveralCards: Story = {
  args: {},
  render: (args: IShadedInfoCards) => <FeedbackCardsStoryRender {...args} />,
};
