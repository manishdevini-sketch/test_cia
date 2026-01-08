// mui
import { Stack, Typography, useTheme, Grid } from '@mui/material';

// mock
import { videoHeading, videoFeedbackPrompt, videoFeedbackButtonsData } from 'src/_cmp_static';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { VideoPlayer } from 'src/stories/components/VideoPlayer';
import { ActionLineButton } from 'src/stories/components/Button';

export default function VideoMessage() {
  const theme = useTheme();

  return (
    <Stack direction="column" rowGap={theme.spacing(2)}>
      <Stack direction={'row'}>
        <Typography variant="h4">{videoHeading}</Typography>
        <Iconify icon={'material-symbols:info-outline'} color={theme.palette.cmp.darkGrey} />
      </Stack>
      <VideoPlayer
        url={
          // Replace with the actual video explainer file
          'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8'
        }
        sx={{ pb: theme.spacing(4) }}
      />
      <Typography sx={{ paddingTop: theme.spacing(2) }}>{videoFeedbackPrompt}</Typography>

      <Grid container gap={1.25}>
        {videoFeedbackButtonsData.map((data) => (
          <ActionLineButton {...data} key={data.title} />
        ))}
      </Grid>
    </Stack>
  );
}
