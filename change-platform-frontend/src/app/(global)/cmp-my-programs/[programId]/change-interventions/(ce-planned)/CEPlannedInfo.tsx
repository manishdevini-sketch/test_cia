// mui
import { Box, List, ListItem, Stack, styled, Typography, useTheme } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from '@/stories/components/InfoModal/InfoModal';

const StyledTypography = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.neutrals[20],
  ...theme.newTypography.label.regular.m,
}));

export const CEPlannedInfo = ({ data }) => {
  const theme = useTheme();
  return (
    <InfoModal>
      <Stack rowGap={3.75}>
        <InfoModalHeader>
          <Typography
            sx={{ color: theme.newPalette.neutrals[20], ...theme.typography.infoModalHeadline }}
          >
            {data.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack>
            <StyledTypography>{data.description}</StyledTypography>
            <StyledTypography>{data.subDescription}</StyledTypography>
            <List sx={{ listStyleType: 'disc', pl: 3, pb: 4 }}>
              {data.list.map((item) => (
                <ListItem
                  key={`InfoModal-${crypto.randomUUID()}`}
                  sx={{
                    display: 'list-item',
                    paddingLeft: 0,
                    color: theme.newPalette.neutrals[20],
                  }}
                >
                  <Typography sx={{ ...theme.typography.infoModalDetail }}>
                    <Box component="span" sx={{ ...theme.typography.infoModalLevel }}>
                      {item.level}
                    </Box>{' '}
                    {item.detail}
                  </Typography>
                </ListItem>
              ))}
            </List>
            <StyledTypography>{data.secondDescription}</StyledTypography>
          </Stack>
        </InfoModalContent>
      </Stack>
    </InfoModal>
  );
};
