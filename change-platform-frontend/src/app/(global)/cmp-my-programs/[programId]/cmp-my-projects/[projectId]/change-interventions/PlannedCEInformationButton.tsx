// @mui
import { Typography, Stack, useTheme } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';

// mock
import { PlannedCEInfo } from 'src/_cmp_mock';

export const PlannedCEInformationButton = () => {
  const theme = useTheme();
  return (
    <InfoModal>
      <Stack rowGap={3.75}>
        <InfoModalHeader>
          <Typography gap={2} sx={theme.typography.infoModalHeadline}>
            {PlannedCEInfo.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <Typography
              sx={{ pb: 4, ...theme.typography.surfaceTextDefault, whiteSpace: 'pre-line' }}
            >
              {PlannedCEInfo.description.firstDescription}
            </Typography>
          </Stack>
        </InfoModalContent>
      </Stack>
    </InfoModal>
  );
};

export default PlannedCEInformationButton;
