// react
import React, { forwardRef } from 'react';

// @mui
import { Box, SxProps, BoxProps } from '@mui/material';

// ----------------------------------------------------------------------
interface Props extends BoxProps {
  sx?: SxProps;
  ref?: React.Ref<HTMLDivElement>;
}
const AccentureLogo = forwardRef(({ sx }: Props, ref) => {
  const logo = (
    <Box
      ref={ref}
      component="img"
      alt="Accenture"
      src="/assets/logos/Accenture.svg"
      sx={{ width: 120, height: 31, ...sx }}
    />
  );
  return logo;
});

export default AccentureLogo;
