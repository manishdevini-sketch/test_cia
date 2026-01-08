// react
import * as React from 'react';

// @mui
import { Box, Fade, Stack, Theme, styled, useTheme } from '@mui/material';

// components
import { ReactPlayerProps } from 'react-player';

interface PlayerOverlayProps {
  light: boolean;
  playing?: boolean;
  theme: Theme;
}
const PlayerOverlayRoot = styled(Stack)<PlayerOverlayProps>(
  ({ theme, light, playing }: PlayerOverlayProps) => ({
    position: 'absolute',
    width: '100%',
    boxSizing: 'border-box',
    pointerEvents: 'none',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'end',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: light || playing ? 'transparent' : 'rgba(0, 0, 0, 0.2)',
    opacity: playing ? '0' : '1',
    transition: 'opacity 0.2s ease-in-out',
    borderTopLeftRadius: theme.spacing(1),
    borderTopRightRadius: theme.spacing(1),
    borderRadius: '8px',
  })
);

const OverlayInner = styled(Stack)<PlayerOverlayProps>(({ light, theme }: PlayerOverlayProps) => ({
  paddingLeft: light ? theme.spacing(6.25) : theme.spacing(3.125),
  paddingBottom: light ? theme.spacing(6.25) : theme.spacing(4.75),
  width: light ? 'auto' : '100%',
}));

const PlayerOverlay = (props: ReactPlayerProps) => {
  const { state } = props;
  const theme = useTheme();

  return (
    <PlayerOverlayRoot light={state.light} playing={state.playing} theme={theme}>
      <OverlayInner light={state.light} theme={theme}>
        <Fade in>
          <Box width="100%" height="100%" />
        </Fade>
      </OverlayInner>
    </PlayerOverlayRoot>
  );
};

export default PlayerOverlay;
