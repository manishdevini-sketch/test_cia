// @mui
import { Box, Typography, Stack, useTheme, List, ListItem } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';

export const StakeholderPrioInfo = ({ data }) => {
  const theme = useTheme();
  return (
    <InfoModal>
      <Stack rowGap={3.75}>
        <InfoModalHeader>
          <Typography gap={2} sx={theme.typography.infoModalHeadline}>
            {data.prioritizationGraphInfo.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
              {data.prioritizationGraphInfo.description.firstDescription}
            </Typography>
            <List sx={{ listStyleType: 'disc', pl: 3, pb: 4 }}>
              {data.prioritizationGraphInfo.list.firstList.map((item) => (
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
          <Stack>
            <Typography sx={{ pr: 2, ...theme.typography.headlineLabelSemiboldMedium }}>
              {data.prioritizationGraphInfo.description.secondDescription}
            </Typography>
            <div style={{ marginTop: '2px' }}></div>
            <Typography sx={{ pr: 2, ...theme.typography.headlineLabelSemiboldMedium }}>
              {data.prioritizationGraphInfo.description.thirdDescription}
            </Typography>
            <ListItem key={`InfoModal-${crypto.randomUUID()}`} sx={{ paddingLeft: 0 }}>
              <Typography sx={theme.typography.infoModalDetail}>
                <Box component="span" sx={theme.typography.infoModalLevel}>
                  {data.prioritizationGraphInfo.description.note}
                </Box>{' '}
                {data.prioritizationGraphInfo.description.noteDescription}
              </Typography>
            </ListItem>
            <List sx={{ listStyleType: 'disc', pl: 3 }}>
              {data.prioritizationGraphInfo.list.secondList.map((item) => (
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
      </Stack>
    </InfoModal>
  );
};
