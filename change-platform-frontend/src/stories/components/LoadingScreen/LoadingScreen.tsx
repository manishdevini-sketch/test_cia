'use client';

// @mui
import { styled } from '@mui/material/styles';
import { Stack, LinearProgress, Box } from '@mui/material';

// react
import { useState, useEffect } from 'react';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  right: 0,
  bottom: 0,
  zIndex: 99999,
  width: '100%',
  height: '100%',
  position: 'fixed',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.newPalette.common.white,
}));

const AnimatedLinearProgress = styled(LinearProgress)(({ theme }) => ({
  width: '100%',
  height: '8px',
  position: 'relative',
  backgroundColor: theme.newPalette.surface[96],
  '& .MuiLinearProgress-bar': {
    backgroundColor: theme.newPalette.blue[50],
    animation: `loadingAnimation 1.5s ease-in-out infinite alternate`,
  },
  '@keyframes loadingAnimation': {
    '0%': {
      transform: 'translateX(-516px)', // This is where the animation starts, at 100px left
    },
    '50%': {
      transform: 'translateX(0)',
    },
    '100%': {
      transform: 'translateX(516px)', // This is where the animation ends, at 100px right
    },
  },
}));

const AnimationWrapper = styled('div')({
  opacity: 0,
  transform: 'translateY(-20px)',
  transition: 'opacity 0.5s ease, transform 0.5s ease',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
});

const fadeInStyle = {
  opacity: 1,
  transform: 'translateY(0)',
};

const fadeOutStyle = {
  opacity: 0,
  transform: 'translateY(20px)',
};

// ----------------------------------------------------------------------

export default function LoadingScreen() {
  const [fadeIn, setFadeIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  let style;

  if (fadeOut) {
    style = fadeOutStyle;
  } else if (fadeIn) {
    style = fadeInStyle;
  } else {
    style = undefined;
  }

  const minimumDisplayTime = 2000; // Minimum time to display the animation (2 seconds)

  useEffect(() => {
    setFadeIn(true);

    const fadeOutTimer = setTimeout(() => {
      setFadeOut(true); // Trigger fade-out animation
    }, minimumDisplayTime);

    return () => clearTimeout(fadeOutTimer); // Clean up the timer
  }, []);

  return (
    <RootStyle>
      <AnimationWrapper style={style}>
        <Stack sx={{ width: '274px' }}>
          <Box
            component="img"
            src="/assets/logos/reinvention-navigator-logo.svg"
            alt="reinvention-navigator-logo"
            sx={{
              height: 40,
              width: 'auto',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'visible',
            }}
          />
        </Stack>
        <Stack sx={{ width: '616px', mt: 7.25 }}>
          <AnimatedLinearProgress variant="determinate" value={50} />
        </Stack>
      </AnimationWrapper>
    </RootStyle>
  );
}
