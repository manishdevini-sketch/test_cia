// @mui
import { List, ListItem, Stack, Typography, useTheme } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';

// mock
import { stakeholderExperienceStatic } from 'src/_cmp_static/_cmp_stakeholder';

export const StakeholderExperienceGraphInfo = () => {
  const theme = useTheme();
  return (
    <InfoModal>
      <Stack rowGap={3.75}>
        <InfoModalHeader>
          <Typography gap={2} sx={theme.typography.infoModalHeadline}>
            {stakeholderExperienceStatic.experienceGraphInfo.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack rowGap={3}>
            <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
              {stakeholderExperienceStatic.experienceGraphInfo.description.firstDescription}
            </Typography>
            <Stack>
              <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
                {stakeholderExperienceStatic.experienceGraphInfo.list.description}
              </Typography>
              <List sx={{ listStyleType: 'disc', pl: 3 }}>
                {stakeholderExperienceStatic.experienceGraphInfo.list.items.map((item) => (
                  <ListItem
                    key={`InfoModal-${crypto.randomUUID()}`}
                    sx={{ display: 'list-item', paddingLeft: 0 }}
                  >
                    <Typography sx={theme.typography.infoModalDetail}>{item}</Typography>
                  </ListItem>
                ))}
              </List>
            </Stack>
            <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
              {stakeholderExperienceStatic.experienceGraphInfo.description.secondDescription}
            </Typography>
          </Stack>
        </InfoModalContent>
      </Stack>
    </InfoModal>
  );
};
