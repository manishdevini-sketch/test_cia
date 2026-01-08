import { useArgs } from '@storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react';

// components
import { ActionsDropdown } from 'src/stories/components/DropdownButton';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export

const meta = {
  title: 'Buttons/DropdownButton/ActionsDropdown',
  component: ActionsDropdown,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ActionsDropdown>;

export default meta;
type Story = StoryObj<typeof ActionsDropdown>;

export const ActionsDropdownButton: Story = {
  render: (args) => {
    const [isOpenDropdowns, setIsOpenDropdowns] = useArgs<{
      isOpenManageImpacts: false;
      isOpenFilter: false;
      isOpenAttribute: false;
    }>();

    const setOpen = (evnt) => {
      setIsOpenDropdowns(evnt);
    };

    return (
      <ActionsDropdown
        title={args.title}
        isOpen={isOpenDropdowns?.isOpenManageImpacts! || args.isOpen}
        setIsOpenDropdowns={setOpen}
        altTrailingIcon
        showPlusIcon={false}
        elementsData={[
          { title: 'Manage data', onClick: () => alert('Clicked') },
          { title: 'Export data', onClick: () => alert('Clicked') },
        ]}
      />
    );
  },
};

ActionsDropdownButton.args = {
  title: 'Actions',
  isOpen: false,
};

export const ActionsDropdownButtonPlus: Story = {
  render: (args) => {
    const [isOpenDropdowns, setIsOpenDropdowns] = useArgs<{
      isOpenManageImpacts: false;
      isOpenFilter: false;
      isOpenAttribute: false;
    }>();

    const setOpen = (evnt) => {
      setIsOpenDropdowns(evnt);
    };

    return (
      <ActionsDropdown
        title={args.title}
        isOpen={isOpenDropdowns?.isOpenManageImpacts! || args.isOpen}
        setIsOpenDropdowns={setOpen}
        elementsData={[{ title: 'Manage Impact', onClick: () => alert('Clicked') }]}
      />
    );
  },
};

ActionsDropdownButtonPlus.args = {
  title: 'Actions',
  isOpen: false,
};
