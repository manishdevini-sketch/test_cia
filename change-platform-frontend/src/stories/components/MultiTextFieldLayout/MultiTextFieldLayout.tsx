import React, { ReactNode } from 'react';
import { SxProps, Stack } from '@mui/material';

interface IMultiTextFieldLayout {
  children: ReactNode;
  sx?: SxProps;
}

const MultiTextFieldLayout = ({ children, sx }: IMultiTextFieldLayout) => (
  <Stack direction={{ sm: 'column', md: 'row' }} spacing={{ xs: 1, sm: 4, md: 12 }} sx={{ ...sx }}>
    {React.Children.map(children, (child) => (
      <>{child}</>
    ))}
  </Stack>
);

export default MultiTextFieldLayout;
