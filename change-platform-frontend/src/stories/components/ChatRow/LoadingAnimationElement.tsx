'use client';

import { Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

const INTERVAL_MS = 400;

export default function LoadingAnimationElement() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prevVal) => (prevVal + 1) % 3);
    }, INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <Stack direction="row" sx={{ paddingTop: '16px', paddingLeft: '5px' }}>
      <Typography
        data-testid="loading-dot"
        sx={{
          height: '6px',
          width: '6px',
          backgroundColor: activeIndex === 0 ? '#D3CCFF' : '#8F66FF',
          borderRadius: '50%',
        }}
      >
        &nbsp;
      </Typography>
      <Typography
        data-testid="loading-dot"
        sx={{
          height: '6px',
          width: '6px',
          backgroundColor: activeIndex === 1 ? '#D3CCFF' : '#8F66FF',
          borderRadius: '50%',
          marginX: '5px',
        }}
      >
        &nbsp;
      </Typography>
      <Typography
        data-testid="loading-dot"
        sx={{
          height: '6px',
          width: '6px',
          backgroundColor: activeIndex === 2 ? '#D3CCFF' : '#8F66FF',
          borderRadius: '50%',
        }}
      >
        &nbsp;
      </Typography>
    </Stack>
  );
}
