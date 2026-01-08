// react
import React from 'react';

// mui
import { Box, Stack, Typography } from '@mui/material';

const MostSignificantCILoading = () => (
  <Stack spacing={2}>
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Typography variant="h3">Loading...</Typography>
    </Box>
  </Stack>
);

export default MostSignificantCILoading;
