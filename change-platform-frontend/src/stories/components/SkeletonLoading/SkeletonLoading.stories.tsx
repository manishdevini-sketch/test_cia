'use client';

// mui
import { Box, Button, Grid } from '@mui/material';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { ReactNode, useEffect, useState } from 'react';

// component
import { ProgressCard } from 'src/stories/components/Card';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import {
  SkeletonLoadingProps,
  SkeletonLoadingType,
} from 'src/stories/components/SkeletonLoading/SkeletonLoading';

const meta = {
  title: 'Display/SkeletonLoading',
  component: SkeletonLoading,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SkeletonLoading>;

export default meta;
type Story = StoryObj<typeof SkeletonLoading>;

const StoryRender = ({ children, ...props }: SkeletonLoadingProps & { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const toggleIsLoading = () => {
    setIsLoading((prevVal) => !prevVal);
  };

  useEffect(() => {
    if (isLoading) {
      setTimeout(() => {
        setIsLoading(false);
      }, 5000);
    }
  }, [isLoading]);

  return (
    <Box p={10}>
      {props.crossFadeChildren ? (
        <SkeletonLoading {...props}>{isLoading ? null : children}</SkeletonLoading>
      ) : isLoading ? (
        <SkeletonLoading {...props} />
      ) : (
        <Box>{children}</Box>
      )}

      <Button
        onClick={toggleIsLoading}
        sx={{ margin: '10px', padding: 0, backgroundColor: 'lightgray', color: 'black' }}
      >
        {isLoading ? 'Stop' : 'Load'}
      </Button>
    </Box>
  );
};

export const SectionTitle: Story = {
  args: {
    variant: SkeletonLoadingType.SECTION_TITLE,
  },
  render: (args) => (
    <StoryRender {...args}>
      <Box>
        <h1>Sample Section Title</h1>
        This is the description
      </Box>
    </StoryRender>
  ),
};

export const Cards: Story = {
  args: {
    variant: SkeletonLoadingType.CARDS,
    sx: { height: '200px' },
  },
  render: (args) => (
    <StoryRender {...args}>
      <Grid container spacing={1.25}>
        <Grid item xs={4}>
          <ProgressCard
            type="project"
            status="In Progress"
            displayName="Some Card"
            lastEdited="12/05/2023"
            progress={20}
            id=""
          />
        </Grid>
        <Grid item xs={4}>
          <ProgressCard
            type="project"
            status="In Progress"
            displayName="Some Card"
            lastEdited="12/05/2023"
            progress={20}
            id=""
          />
        </Grid>
        <Grid item xs={4}>
          <ProgressCard
            type="project"
            status="In Progress"
            displayName="Some Card"
            lastEdited="12/05/2023"
            progress={20}
            id=""
          />
        </Grid>
      </Grid>
    </StoryRender>
  ),
};

export const Graph: Story = {
  args: {
    variant: SkeletonLoadingType.GRAPH,
  },
  render: (args) => (
    <StoryRender {...args}>
      <Box>
        <h1>Some graph should come here</h1>
      </Box>
    </StoryRender>
  ),
};

export const Table: Story = {
  args: {
    variant: SkeletonLoadingType.TABLE,
  },
  render: (args) => (
    <StoryRender {...args}>
      <Box>
        <h1>Some table should come here</h1>
      </Box>
    </StoryRender>
  ),
};

export const SimpleCard: Story = {
  args: {
    variant: SkeletonLoadingType.SIMPLE_CARD,
    sx: { height: '200px' },
  },
  render: (args) => (
    <StoryRender {...args}>
      <ProgressCard
        type="project"
        status="In Progress"
        displayName="Some Card"
        lastEdited="12/05/2023"
        progress={20}
        id=""
      />
    </StoryRender>
  ),
};

export const Calendar: Story = {
  args: {
    variant: SkeletonLoadingType.CALENDAR,
    sx: { height: '777px' },
  },
  render: (args) => (
    <StoryRender {...args}>
      <Box>
        <h1>Some calendar should come here</h1>
      </Box>
    </StoryRender>
  ),
};

export const CrossFadeChildContent: Story = {
  args: {
    variant: SkeletonLoadingType.SIMPLE_CARD,
    sx: { height: '270px' },
    crossFadeChildren: true,
  },
  render: (args) => (
    <StoryRender {...args}>
      <ProgressCard
        type="project"
        status="In Progress"
        displayName="Card will fade in"
        lastEdited="12/05/2023"
        progress={20}
        id=""
      />
    </StoryRender>
  ),
};
