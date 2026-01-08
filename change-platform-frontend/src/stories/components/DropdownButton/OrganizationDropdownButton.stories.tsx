import type { Meta, StoryObj } from '@storybook/react';
import OrganizationDropdownButton from 'src/stories/components/DropdownButton/OrganizationDropdownButton';
import { organizationFilterOptions } from 'src/stories/components/DropdownButton/DropdownButton.data';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/DropdownButton/OrganizationDropdownButton',
  component: OrganizationDropdownButton,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'left',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof OrganizationDropdownButton>;

export default meta;
type Story = StoryObj<typeof OrganizationDropdownButton>;

export const OrganizationButton: Story = {
  args: {
    title: 'Organization',
    buttonText: 'Show 110 Results',
    filterOptions: organizationFilterOptions,
    handleButtonClick: () => {
      alert('Clicked');
    },
  },
};
