import type { Meta, StoryObj } from '@storybook/react';
import { Grid } from '@mui/material';

import RadioButtonItem from 'src/stories/components/RadioButtonItem/RadioButtonItem';

const meta: Meta = {
  title: 'Input/RadioButtonItem',
  component: RadioButtonItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof RadioButtonItem>;

export default meta;
type Story = StoryObj<typeof RadioButtonItem>;

export const Default: Story = (args) => (
  <Grid container rowSpacing={2.5}>
    <RadioButtonItem {...args} />
  </Grid>
);
Default.args = {
  label: <p>{'Label'}</p>,
  isDisabled: false,
  hasError: false,
};
