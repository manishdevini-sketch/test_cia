import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Image from 'src/stories/components/Image/Image';

// mock
import { background } from 'src/_cmp_static/_cmp_login';

const meta: Meta = {
  title: 'Display/Image',
  component: Image,
  tags: ['autodocs'],
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ImageExample: Story = (args) => <Image {...args} />;

ImageExample.args = {
  sx: { width: '75%', height: 'fit-content' },
  src: background.backgroundImage,
  alt: background.backgroundImageAlt,
};
