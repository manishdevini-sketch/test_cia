import type { Meta, StoryObj } from '@storybook/react';
import { Grid, Typography, Box } from '@mui/material';
import { CustomDivider } from 'src/stories/components/CustomDivider';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/CustomDivider',
  component: CustomDivider,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof CustomDivider>;

export default meta;
type Story = StoryObj<typeof CustomDivider>;

export const CustomDividerDefault: Story = {
  render: () => (
    <Box sx={{ width: '100vh', height: '3px' }}>
      <CustomDivider />
    </Box>
  ),
};

export const CustomDividerWithText: Story = {
  render: () => (
    <Grid container direction="column" sx={{ width: '100vh' }}>
      <Grid container direction="row" alignItems="center">
        <Grid item xs={12}>
          <Typography>With text</Typography>
        </Grid>
      </Grid>
      <CustomDivider />
    </Grid>
  ),
};
