import { useReducer, useRef } from 'react';

// redux
import { INITIAL_STATE, reducer } from 'src/stories/components/VideoPlayer/Player.reducer';

// @mui
import { alpha, styled } from '@mui/material';

// components
import ReactPlayer, { ReactPlayerProps } from 'react-player';
import PlayerControls from 'src/stories/components/VideoPlayer/PlayerControls';
import PlayerOverlay from 'src/stories/components/VideoPlayer/PlayerOverlay';

const StyledPlayer = styled('div')<ReactPlayerProps>(({ theme, state }) => {
  let controlsOpacity;
  if (state.light) {
    controlsOpacity = '0';
  } else if (state.playing) {
    controlsOpacity = '0';
  } else {
    controlsOpacity = '1';
  }
  return {
    position: 'relative',
    aspectRatio: '16/9',
    borderRadius: '8px',

    '& video, & .react-player__preview': {
      borderRadius: '8px',
    },

    '.react-player__preview:before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: `linear-gradient(to top, ${alpha(
        theme.newPalette.common.black,
        0.5
      )}, transparent)`,
    },

    '&:hover': {
      '.video-player__controls': {
        opacity: '1',
      },
    },

    '.video-player__controls': {
      opacity: controlsOpacity,
    },
  };
});

const VideoPlayer = (props: ReactPlayerProps) => {
  const { url } = props;
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const playerRef = useRef<ReactPlayer>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handlePreview = () => {
    dispatch({ type: 'PLAY' });
    dispatch({ type: 'LIGHT', payload: false });
  };

  const handlePause = () => {
    dispatch({ type: 'PAUSE' });
  };

  const handlePlay = () => {
    dispatch({ type: 'PLAY' });
  };

  const handleEnded = () => {
    // Reset to initial state
    dispatch({ type: 'RESET' });
  };

  const handleProgress = (progress: { playedSeconds: number }) => {
    dispatch({ type: 'SEEK', payload: progress.playedSeconds });
  };

  const handleDuration = (duration: number) => {
    dispatch({ type: 'DURATION', payload: duration });
  };

  const handleClick = () => {
    dispatch({ type: 'TOGGLE_PLAY' });
  };

  return (
    <StyledPlayer state={state} ref={wrapperRef}>
      <ReactPlayer
        ref={playerRef}
        url={url}
        width="100%"
        height="100%"
        controls={state.controls}
        loop={state.loop}
        muted={state.muted}
        playing={state.playing}
        playbackRate={state.playbackRate}
        volume={state.volume}
        onPlay={handlePlay}
        onEnded={handleEnded}
        onPause={handlePause}
        onDuration={handleDuration}
        onProgress={handleProgress}
        onClickPreview={handlePreview}
        onClick={handleClick}
      />
      <PlayerOverlay state={state} />
      {!state.controls && !state.light && (
        <PlayerControls
          state={state}
          dispatch={dispatch}
          playerRef={playerRef}
          wrapperRef={wrapperRef}
        />
      )}
    </StyledPlayer>
  );
};

export default VideoPlayer;
