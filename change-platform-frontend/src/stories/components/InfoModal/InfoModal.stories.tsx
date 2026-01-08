import { Meta, StoryObj } from '@storybook/react';

// mui
import { Stack, Typography, useTheme, ListItem, List, Box } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';
import { ExperienceGraph } from 'src/stories/components/StakeholderExperienceGraph';

// mock
import { StakeholderPrioritizationInfo, experienceGraph } from 'src/_cmp_mock';

const meta: Meta = {
  title: 'Buttons/InfoModal',
  component: InfoModal,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const InfoModalDefault: Story = {
  args: {},
  render: (args) => {
    const theme = useTheme();
    return (
      <InfoModal>
        <InfoModalHeader>
          <Stack marginBottom={3.75}>
            <Typography gap={2} sx={theme.typography.infoModalHeadline}>
              {StakeholderPrioritizationInfo.intro}
            </Typography>
          </Stack>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
              {StakeholderPrioritizationInfo.description.firstDescription}
            </Typography>
            <List sx={{ listStyleType: 'disc', pl: 2, pb: 4 }}>
              {StakeholderPrioritizationInfo.list.firstList.map((item) => (
                <ListItem
                  key={`InfoModal-${crypto.randomUUID()}`}
                  sx={{ display: 'list-item', paddingLeft: 0 }}
                >
                  <Typography sx={theme.typography.infoModalDetail}>
                    <Box component="span" sx={theme.typography.infoModalLevel}>
                      {item.level}
                    </Box>{' '}
                    {item.detail}
                  </Typography>
                </ListItem>
              ))}
            </List>
          </Stack>
        </InfoModalContent>
      </InfoModal>
    );
  },
};

export const InfoModalHeaderDefault: Story = {
  args: {},
  render: (args) => {
    const theme = useTheme();
    return (
      <InfoModal>
        <InfoModalHeader>
          <Stack marginBottom={3.75}>
            <Typography gap={2} sx={theme.typography.infoModalHeadline}>
              {StakeholderPrioritizationInfo.intro}
            </Typography>
          </Stack>
        </InfoModalHeader>
      </InfoModal>
    );
  },
};

export const InfoModalContentDefault: Story = {
  args: {},
  render: (args) => {
    const theme = useTheme();
    return (
      <InfoModal>
        <InfoModalContent>
          <Stack>
            <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
              {StakeholderPrioritizationInfo.description.firstDescription}
            </Typography>
            <List sx={{ listStyleType: 'disc', pl: 2, pb: 4 }}>
              {StakeholderPrioritizationInfo.list.firstList.map((item) => (
                <ListItem
                  key={`InfoModal-${crypto.randomUUID()}`}
                  sx={{ display: 'list-item', paddingLeft: 0 }}
                >
                  <Typography sx={theme.typography.infoModalDetail}>
                    <Box component="span" sx={theme.typography.infoModalLevel}>
                      {item.level}
                    </Box>{' '}
                    {item.detail}
                  </Typography>
                </ListItem>
              ))}
            </List>
          </Stack>
        </InfoModalContent>
      </InfoModal>
    );
  },
};

export const InfoModalWithImageDefault: Story = {
  args: {},
  render: (args) => {
    const theme = useTheme();
    return (
      <InfoModal>
        <InfoModalHeader>
          <Stack marginBottom={3.75}>
            <Typography gap={2} sx={theme.typography.infoModalHeadline}>
              Stakeholder Experience Graph inside InfoModal example.
            </Typography>
          </Stack>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <ExperienceGraph data={experienceGraph} />
          </Stack>
        </InfoModalContent>
      </InfoModal>
    );
  },
};
