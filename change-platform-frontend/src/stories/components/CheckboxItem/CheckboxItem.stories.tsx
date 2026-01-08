// storybook
import type { Meta, StoryObj } from '@storybook/react';
// mui
import { Grid } from '@mui/material';
// component
import CheckboxItem from 'src/stories/components/CheckboxItem/CheckboxItem';

const meta: Meta = {
  title: 'Input/CheckboxItem',
  component: CheckboxItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = (args) => (
  <Grid container rowSpacing={2.5}>
    <CheckboxItem {...args} />
  </Grid>
);

Default.args = {
  initialChecked: true,
  handleCheckboxClick: () => {
    alert('Clicked checkbox');
  },
  label: 'label',
  activeColumnId: 'columnId',
};
