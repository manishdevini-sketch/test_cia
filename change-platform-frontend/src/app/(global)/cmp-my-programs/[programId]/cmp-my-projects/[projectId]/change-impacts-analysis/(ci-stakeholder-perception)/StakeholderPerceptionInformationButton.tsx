// @mui
import { Box, List, ListItem, Stack, Typography, useTheme } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';

// mock
import { cIInfoModalData, customNote } from 'src/_cmp_static';

function StakeholderPerceptionInformationButton() {
  const theme = useTheme();
  return (
    <InfoModal>
      <Stack rowGap={3.75}>
        <InfoModalHeader>
          <Typography gap={2} sx={{ pr: 2, ...theme.typography.infoModalHeadline }}>
            {cIInfoModalData?.cIPerceptionInfo?.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <Typography sx={{ pr: 2, ...theme.typography.headlineLabelSemiboldMedium }}>
              {cIInfoModalData?.cIPerceptionInfo?.description}
            </Typography>
            <List sx={{ listStyleType: 'disc', pl: 3 }}>
              {cIInfoModalData?.cIPerceptionInfo?.list.map((item) => (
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
            <Typography sx={theme.typography.infoModalDetail}>
              <Box component="span" sx={theme.typography.infoModalLevel}>
                {customNote.level}
              </Box>{' '}
            </Typography>
            <Typography sx={theme.typography.infoModalDetail}>
              {customNote.detail}
            </Typography>


          </Stack>
        </InfoModalContent>
      </Stack>
    </InfoModal>
  );
}

export default StakeholderPerceptionInformationButton;
