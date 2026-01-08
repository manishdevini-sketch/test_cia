'use client';

// react
import { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// components
import MegaMenu from 'src/stories/components/MegaMenu/MegaMenu';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

// mock
import { mockProgramsProjects } from 'src/_cmp_mock';

// mui
import { Stack } from '@mui/material';

// validator
import { MegaMenuProgramArray } from 'src/validator/program';

export default {
  title: 'Navigation/MegaMenu',
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  component: MegaMenu,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <AuthProvider>
        <Story />
      </AuthProvider>
    ),
  ],
} as Meta;

type Story = StoryObj<typeof MegaMenu>;

export const Default: Story = {
  args: {},
  render: function Render(args) {
    const [activeProgram, setActiveProgram] = useState<string>('');
    const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

    const handleMouseEnter = (id: string) => {
      setActiveProgram(id);
    };

    const toggleDrawer = () => {
      if (setIsDrawerOpen) {
        setIsDrawerOpen(!isDrawerOpen);
      }
    };

    const handleDrawerClose = () => {
      setIsDrawerOpen(false);
    };

    return (
      <AuthProvider>
        <Provider store={store}>
          <Stack sx={{ width: '800px' }}>
            <MegaMenu
              {...args}
              handleClose={handleDrawerClose}
              toggleDrawer={toggleDrawer}
              handleMouseEnter={handleMouseEnter}
              programs={mockProgramsProjects as MegaMenuProgramArray}
              activeProgram={activeProgram}
            />
          </Stack>
        </Provider>
      </AuthProvider>
    );
  },
};
