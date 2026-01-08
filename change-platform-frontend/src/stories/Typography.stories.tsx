import type { StoryObj } from '@storybook/react';
import { Box, Stack, Typography, useTheme } from '@mui/material';
import TextFieldAction from 'src/stories/components/TextFieldAction/TextFieldAction';

const meta = {
  title: 'Typography',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TextFieldAction>;

export const Example: Story = {
  args: {},
  render: () => {
    const theme = useTheme();
    return (
      <Stack>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.title.h1 }}>Title 1 - H1</Typography>
          <Typography sx={{ ...theme.newTypography.title.h2 }}>Title 2 - H2</Typography>
          <Typography sx={{ ...theme.newTypography.title.h3 }}>Title 3 - H3</Typography>
          <Typography sx={{ ...theme.newTypography.title.h4 }}>Title 4 - H4</Typography>
          <Typography sx={{ ...theme.newTypography.title.h5 }}>Title 5 - H5</Typography>
        </Box>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.body.regular.m }}>Body Regular M</Typography>
          <Typography sx={{ ...theme.newTypography.body.regular.s }}>Body Regular S</Typography>
        </Box>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.label.regular.l }}>Label Regular L</Typography>
          <Typography sx={{ ...theme.newTypography.label.regular.m }}>Label Regular M</Typography>
          <Typography sx={{ ...theme.newTypography.label.regular.s }}>Label Regular S</Typography>
        </Box>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.label.medium.xl }}>Label Medium XL</Typography>
          <Typography sx={{ ...theme.newTypography.label.medium.l }}>Label Medium L</Typography>
          <Typography sx={{ ...theme.newTypography.label.medium.m }}>Label Medium M</Typography>
          <Typography sx={{ ...theme.newTypography.label.medium.s }}>Label Medium S</Typography>
        </Box>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.label.semibold.m }}>Label Semibold M</Typography>
        </Box>
        <Box sx={{ backgroundColor: theme.palette.grey[350], padding: theme.spacing(2) }}>
          <Typography sx={{ ...theme.newTypography.caption.regular }}>Caption Regular</Typography>
          <Typography sx={{ ...theme.newTypography.caption.semibold }}>Caption Semibold</Typography>
        </Box>
      </Stack>
    );
  },
};
