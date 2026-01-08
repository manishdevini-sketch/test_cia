import React from 'react';

import Image from 'next/image';

// @mui
import { Grid, Typography, styled } from '@mui/material';

// mock
import { noTimelineContent } from 'src/_cmp_mock/_cmp_projects';

const CustomGrid = styled(Grid)(({ theme }) => ({
  display: 'flex',
  flexFlow: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(10),
  borderRadius: theme.palette.cmp.cardBorderRadius,
  background: theme.palette.cmp.lightGrey,
  rowGap: theme.spacing(2),
}));

const CustomImage = styled(Image)(({ theme }) => ({
  marginBottom: theme.spacing(2),
}));

const ProjectTimelineNoData = () => (
  <CustomGrid container>
    <CustomImage src={noTimelineContent.image} alt="No project timeline" width={170} height={105} />

    <Typography
      variant="body1"
      component="p"
      sx={(theme) => ({
        color: theme.palette.cmp.darkGrey,
        fontSize: '32px',
        lineHeight: '44px',
      })}
    >
      {noTimelineContent.title}
    </Typography>

    <Typography
      variant="body2"
      component="p"
      sx={(theme) => ({
        color: theme.palette.cmp.darkGrey,
        fontSize: '18px',
        lineHeight: '32px',
      })}
    >
      {noTimelineContent.description}
    </Typography>
  </CustomGrid>
);

export default ProjectTimelineNoData;
