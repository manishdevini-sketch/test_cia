'use client';

// react
import React from 'react';

// mui
import { Grid, useTheme } from '@mui/material';

// components
import { ShadedBox } from 'src/stories/components/ShadedBox';
import { IShadedBox } from 'src/stories/components/ShadedBox/ShadedBox';

// icons
import ArcsInSquareIcon from 'src/icons/arcsInSquareIcon';
import AlignedArcsInSquareIcon from 'src/icons/alignedArcsInSquareIcon';
import TwistedSquareIcon from 'src/icons/twistedSquareIcon';

export default {
  title: 'Display/ShadedBox',
  component: ShadedBox,
  argTypes: {
    text: { control: 'text' },
    icon: { table: { disable: true } },
  },
  tags: ['autodocs'],
};

const Template = (args: IShadedBox) => <ShadedBox {...args} />;

export const Default = {
  args: {
    text: 'Writing emails',
    icon: <ArcsInSquareIcon />,
  },
  render: (args) => {
    const theme = useTheme();
    return <Template backgroundColor={theme.newPalette.blue[95]} {...args} />;
  },
};

export const Three = {
  args: {},
  render: () => {
    const theme = useTheme();
    const buttons = [
      {
        text: 'Writing emails',
        icon: <ArcsInSquareIcon />,
        backgroundColor: theme.newPalette.blue[95],
      },
      {
        text: 'Create presentations',
        icon: <TwistedSquareIcon />,
        backgroundColor: theme.newPalette.purple[95],
      },
      {
        text: 'Schedule meetings',
        icon: <AlignedArcsInSquareIcon />,
        backgroundColor: theme.newPalette.teal[90],
      },
    ];
    return (
      <Grid container spacing={1.25}>
        {buttons.map((button, index) => (
          <Grid item key={index}>
            <ShadedBox
              key={index}
              text={button.text}
              icon={button.icon}
              backgroundColor={button.backgroundColor}
            />
          </Grid>
        ))}
      </Grid>
    );
  },
};
