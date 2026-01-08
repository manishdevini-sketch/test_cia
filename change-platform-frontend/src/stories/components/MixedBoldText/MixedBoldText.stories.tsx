import type { Meta, StoryObj } from '@storybook/react';
import MixedBoldText from 'src/stories/components/MixedBoldText/MixedBoldText';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/MixedBoldText',
  component: MixedBoldText,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof MixedBoldText>;

export default meta;
type Story = StoryObj<typeof MixedBoldText>;

export const FewBoldWords: Story = {
  args: {
    words: ['Showing ', `${12}`, ' of ', `${110}`, ' results'],
    wordsInBold: [1, 4],
  },
};
