// storybook
import { useArgs } from '@storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useRef } from 'react';

// redux
import { Provider, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { store } from 'src/redux/store';

// mui
import { Stack } from '@mui/material';

// components
import { AddAttributeDropdown } from 'src/stories/components/DropdownButton/AddAtrributeDropdown';

const meta = {
  title: 'Buttons/DropdownButton/AddAttributeDropdown',
  component: AddAttributeDropdown,
  decorators: [
    (Story) => (
      <Provider store={store}>
        <Story />
      </Provider>
    ),
  ],
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AddAttributeDropdown>;

export default meta;
type Story = StoryObj<typeof AddAttributeDropdown>;

export const AddAttributeDropdownButton: Story = {
  render: (args) => {
    const [isOpenDropdowns, updateIsDropdown] = useArgs<{
      isOpenManageImpacts: boolean;
      isOpenFilter: boolean;
      isOpenAttribute: boolean;
    }>();

    const updateDropdown = () => {
      updateIsDropdown({ ...isOpenDropdowns, isOpenAttribute: !isOpenDropdowns.isOpenAttribute });
    };

    const changeImpactState = useSelector((state: TRootState) => state.changeImpact);
    const tableRef = useRef<HTMLDivElement | null>(null);

    return (
      <Stack ref={tableRef} alignItems="center" width={1000} spacing={1.25}>
        <AddAttributeDropdown
          title={args.title}
          blurEffect={args.blurEffect}
          handleClick={args.handleClick}
          state={changeImpactState}
          setIsOpenDropdowns={updateDropdown}
          isOpen={args.isOpen || isOpenDropdowns.isOpenAttribute}
          tableRef={tableRef.current}
        />
      </Stack>
    );
  },
};

AddAttributeDropdownButton.args = {
  title: 'Add Attributes',
  blurEffect: '',
  isOpen: false,
  handleClick: ([]) => {
    alert('Clicked');
  },
  icon: '',
};
