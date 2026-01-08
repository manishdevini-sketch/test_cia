'use client';

// react
import * as React from 'react';
import { findDOMNode } from 'react-dom';
import { useCallback, useState } from 'react';

// @mui
import { IconButton, Slider, Stack, styled, Typography, useTheme } from '@mui/material';
import { FullscreenRounded } from '@mui/icons-material';

// components
import screenfull from 'screenfull';
import { Icon } from '@iconify/react';
import { ReactPlayerProps } from 'react-player';

const StyledPlayerControls = styled(Stack)(({ theme }) => ({
  position: 'absolute',
  padding: theme.spacing(1.25),
  boxSizing: 'border-box',
  bottom: 0,
  left: 0,
  width: '100%',
  backgroundColor: 'transparent',
  borderBottomLeftRadius: theme.spacing(1),
  borderBottomRightRadius: theme.spacing(1),
  opacity: 0,
  transition: 'opacity 0.2s ease-in-out',

  '.video-player__slider': {
    color: theme.palette.cmp.videoSliderGrey,
    boxSizing: 'border-box',

    '&--seek': {
      marginLeft: theme.spacing(1.5),
      marginRight: theme.spacing(1.5),
    },

    '&--sound': {
      width: '100px',
    },

    '.MuiSlider-track': {
      border: 'none',
      backgroundColor: theme.palette.grey[0],
    },

    '.MuiSlider-thumb': {
      backgroundColor: theme.palette.grey[0],

      '&:before': {
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.4)',
      },
      '&.Mui-focusVisible': {
        outline: `2px solid ${theme.palette.action.focus}`,
        outlineOffset: theme.spacing(1),
        borderRadius: theme.shape.borderRadius,
      },

      '&:hover, &.Mui-active': {
        boxShadow: 'none',
      },
    },
  },
}));

const StyledSlider = styled(Slider)({});

type SeekSliderProps = {
  minDuration?: number;
  maxDuration: number;
  step: number;
  value: number | number[];
  handleSeek: (_event: Event, newValue: number | number[]) => void;
  valueLabelFormat: string | ((value: number, index: number) => React.ReactNode) | undefined;
};

const SeekSlider = ({
  minDuration = 0,
  maxDuration,
  step,
  value,
  handleSeek,
  valueLabelFormat,
}: SeekSliderProps) => {
  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const newValue = Array.isArray(value) ? value.map((v) => v + direction) : value + direction;
      handleSeek(event, newValue);
    }
  };

  return (
    <StyledSlider
      aria-label="Time"
      className={'video-player__slider video-player__slider--seek'}
      min={minDuration}
      max={maxDuration}
      step={step}
      value={value}
      onChange={handleSeek}
      onKeyDown={handleKeyDown}
      valueLabelDisplay="auto"
      valueLabelFormat={valueLabelFormat}
      style={{ zIndex: 2 }}
    />
  );
};

function formatVideoPlayedProgress(duration: number) {
  const min = Math.floor(duration / 60);
  const sec = Math.floor(duration - min * 60);
  const formatted = [min, sec].map((n) => (n < 10 ? `0${n}` : n)).join(':'); // format - mm:ss
  return formatted;
}

type PlayButtonProps = {
  isPlaying: boolean;
  onClick: () => void;
};

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.common.white,
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.palette.action.focus}`,
  },
}));

const PlayButton = ({ isPlaying, onClick }: PlayButtonProps) => {
  const theme = useTheme();
  const white = theme.palette.grey[0];

  return (
    <StyledIconButton onClick={onClick} sx={{ color: white }}>
      {isPlaying ? (
        <Icon icon={'material-symbols:pause-circle-outline'} color={white} width="24" />
      ) : (
        <Icon icon={'formkit:playcircle'} color={white} width="24" />
      )}
    </StyledIconButton>
  );
};

type FullScreenButtonProps = {
  onClick: () => void;
};

const FullScreenButton = ({ onClick }: FullScreenButtonProps) => {
  const theme = useTheme();
  const white = theme.palette.grey[0];

  const StyledIconButton = styled(IconButton)({
    color: white,
    '&.Mui-focusVisible': {
      outline: `2px solid ${theme.palette.action.focus}`,
    },
  });

  return (
    <StyledIconButton onClick={onClick} sx={{ mb: 1 }}>
      <FullscreenRounded />
    </StyledIconButton>
  );
};

type DurationTimerProps = {
  formatVideoPlayedProgress: (duration: number) => string;
  playedSeconds: number;
};

const DurationTimer = ({ formatVideoPlayedProgress, playedSeconds }: DurationTimerProps) => {
  const theme = useTheme();
  const white = theme.palette.grey[0];

  const StyledTypography = styled(Typography)({
    ...theme.typography.graphTextExtraSmall,
    color: white,
  });

  return (
    <Stack spacing={2} direction="row" alignItems="center" justifyContent="center" sx={{ mb: 1 }}>
      <StyledTypography variant="subtitle1">
        {formatVideoPlayedProgress(playedSeconds)}
      </StyledTypography>
    </Stack>
  );
};

const PlayerControls = (props: ReactPlayerProps) => {
  const { state, dispatch, wrapperRef, playerRef } = props;
  const theme = useTheme();
  const white = theme.palette.grey[0];
  const [volumePopoverOpen, setVolumePopoverOpen] = useState(false);
  const handleVolumeChange = (event: Event, newValue: number | number[]) => {
    event.preventDefault();
    dispatch({ type: 'VOLUME', payload: (newValue as number) / 100 });
    if (state.volume === 0) {
      dispatch({ type: 'TOGGLE_MUTE', payload: true });
    }
    dispatch({ type: 'TOGGLE_MUTE', payload: false });
  };

  const handleVolumeButtonClick = () => {
    setVolumePopoverOpen(!volumePopoverOpen);
  };

  const handleFullscreen = () => {
    screenfull.toggle(findDOMNode(wrapperRef.current) as Element);
  };

  const handleSeek = (_event: Event, newValue: number | number[]) => {
    playerRef.current.seekTo(newValue as number);
  };

  const renderVolumeControl = useCallback(
    () => (
      <Stack direction="row" sx={{ position: 'relative' }}>
        <StyledIconButton sx={{ mb: 1, px: 1 }} onClick={handleVolumeButtonClick}>
          {state.volume === 0 ? (
            <Icon icon="mdi:mute" color={white} width="24" />
          ) : (
            <Icon icon="ic:round-volume-up" color={white} width="24" />
          )}
        </StyledIconButton>
        <Slider
          aria-label="Volume"
          className={'video-player__slider video-player__slider--seek'}
          orientation="horizontal"
          max={100}
          step={1}
          value={Math.round(state.volume * 100)}
          valueLabelDisplay="auto"
          onChange={handleVolumeChange}
          sx={{
            position: 'absolute',
            bottom: `calc(50% + 16px)`,
            left: '0%',
            width: '80px',
            mx: 1,
            display: volumePopoverOpen ? 'inherit' : 'none',
            '& .MuiSlider-thumb': {
              color: white,
            },
            '& .MuiSlider-track': {
              color: white,
            },
          }}
        />
      </Stack>
    ),
    [state, volumePopoverOpen]
  );

  return (
    <StyledPlayerControls className={'video-player__controls'}>
      <Stack direction="row" alignItems="center" sx={{ paddingX: theme.spacing(1) }}>
        <PlayButton isPlaying={state.playing} onClick={() => dispatch({ type: 'TOGGLE_PLAY' })} />
        <SeekSlider
          maxDuration={state.duration}
          step={0.01}
          value={state.progress.playedSeconds}
          handleSeek={handleSeek}
          valueLabelFormat={`${formatVideoPlayedProgress(
            state.progress.playedSeconds
          )} / ${formatVideoPlayedProgress(state.duration)}`}
        />
        {renderVolumeControl()}
        <DurationTimer
          formatVideoPlayedProgress={() => formatVideoPlayedProgress(state.progress.playedSeconds)}
          playedSeconds={state.progress.playedSeconds}
        />
        <FullScreenButton onClick={handleFullscreen} />
      </Stack>
    </StyledPlayerControls>
  );
};

export default PlayerControls;
