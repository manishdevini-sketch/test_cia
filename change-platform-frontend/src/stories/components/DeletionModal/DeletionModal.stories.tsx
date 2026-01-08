'use client';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useState } from 'react';

// mui
import { Box } from '@mui/material';

// static
import {
  deleteModalHeader,
  discardDescription,
  discardModalHeader,
  modalButtonTitle,
} from 'src/_cmp_static';

// components
import { FilledButton } from 'src/stories/components/Button';
import DeletionModal, {
  DeletionModalProps,
} from 'src/stories/components/DeletionModal/DeletionModal';

export default {
  title: 'Modal/DeletionModal',
  component: DeletionModal,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    numItems: {
      control: { type: 'number', min: 2 },
    },
  },
} as Meta;

type Story = StoryObj<typeof DeletionModal>;

const testData = {
  id: 'F4D834C8-108E-4849-861F-CCBA6A40A9C4',
  name: 'Phase1',
  startDate: '2023-01-01',
  endDate: '2025-12-31',
  milestones: [
    {
      id: 'FE74E969-47E4-477B-B243-24C99C0683CB',
      name: 'one2',
      eventDate: '2025-12-31',
    },
  ],
};
const title = 'test program 1234';

export const Default: Story = {
  args: {
    header: `${deleteModalHeader} ${title}`,
    body: `You are choosing to delete this ${title} program. Doing so will eliminate it from this program. Be sure to double-check before deleting.`,
    isDiscard: false,
  },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const handleClose = () => {
      setIsOpen(false);
    };

    const handleDelete = () => {
      setIsOpen(false);
    };

    return (
      <Box>
        <FilledButton onClick={() => setIsOpen(!isOpen)}>{modalButtonTitle.delete}</FilledButton>
        <DeletionModal
          header={args.header}
          body={args.body}
          open={isOpen}
          closeModal={handleClose}
          handleClick={handleDelete}
          isDiscard={args.isDiscard}
        />
      </Box>
    );
  },
};

export const DeletePhase: Story = {
  args: {
    header: `Are you sure you want to delete the ${testData.name} phase and its related milestones?`,
    body: `You are choosing to delete this phase. You are also deleting ALL of its related milestones. Be sure to double-check before deleting.`,
    isDiscard: false,
  },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const handleClose = () => {
      setIsOpen(false);
    };

    const handleDelete = () => {
      setIsOpen(false);
    };

    return (
      <Box>
        <FilledButton onClick={() => setIsOpen(!isOpen)}>phase/milestone</FilledButton>
        <DeletionModal
          header={args.header}
          body={args.body}
          open={isOpen}
          closeModal={handleClose}
          handleClick={handleDelete}
          isDiscard={args.isDiscard}
        />
      </Box>
    );
  },
};

export const DiscardModal: Story = {
  args: {
    header: discardModalHeader,
    body: discardDescription,
    isDiscard: true,
  },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const handleClose = () => {
      setIsOpen(false);
    };

    const handleDiscard = () => {
      setIsOpen(false);
    };

    return (
      <Box>
        <FilledButton onClick={() => setIsOpen(!isOpen)}>{modalButtonTitle.discard}</FilledButton>
        <DeletionModal
          header={args.header}
          body={args.body}
          open={isOpen}
          closeModal={handleClose}
          handleClick={handleDiscard}
          isDiscard={args.isDiscard}
        />
      </Box>
    );
  },
};

export const MultiItems = (args: DeletionModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { numItems } = args;
  return (
    <>
      <DeletionModal
        numItems={numItems ?? 2}
        open={isOpen}
        closeModal={() => {
          setIsOpen(false);
        }}
        handleClick={() => {
          setIsOpen(false);
        }}
      />
      <FilledButton
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        numItems: {numItems ?? 2}
      </FilledButton>
    </>
  );
};

export const OneItem = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <DeletionModal
        numItems={1}
        open={isOpen}
        closeModal={() => {
          setIsOpen(false);
        }}
        handleClick={() => {
          setIsOpen(false);
        }}
      />
      <FilledButton
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        numItems: 1
      </FilledButton>
    </>
  );
};

export const NoNumberItems = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <DeletionModal
        numItems={0}
        open={isOpen}
        closeModal={() => {
          setIsOpen(false);
        }}
        handleClick={() => {
          setIsOpen(false);
        }}
      />
      <FilledButton
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        numItems: 0
      </FilledButton>
    </>
  );
};
