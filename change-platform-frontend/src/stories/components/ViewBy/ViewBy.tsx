import { Stack } from '@mui/system';
import { Typography, useTheme } from '@mui/material';
import React from 'react';

import { SegmentedButton } from '@/stories/components/Button/SegmentedButton';

const ViewBy = ({ titles, activeIndex, handleClick }) => {
  const theme = useTheme();
  return (
    <Stack direction={'row'} alignItems={'center'} gap={1.75} justifyContent={'flex-start'}>
      <Typography
        sx={{
          ...theme.newTypography.label.regular.s,
          color: theme.newPalette.texts[20],
          paddingLeft: theme.spacing(0.5),
        }}
      >
        View by:
      </Typography>
      <SegmentedButton
        size="small"
        titles={titles}
        activeIndex={activeIndex}
        handleClick={handleClick}
        surface
      />
    </Stack>
  );
};

export default ViewBy;
