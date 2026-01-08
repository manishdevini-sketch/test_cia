'use client';

// react
import { useState } from 'react';

// lodash
import startCase from 'lodash/startCase';

// @mui
import { Typography, Stack, useTheme, SxProps, styled } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { Pill } from '@/stories/components/Display';
import { CircularProgressWithLabel } from 'src/stories/components/CircularProgressWithLabel';

// utils
import { Status } from 'src/constants/projects';
import { formatDate } from 'src/utils/formatTime';
import dateFormats from 'src/theme/dates';

interface ProgressCardProps {
  type: string;
  status: string;
  displayName: string;
  id: string;
  level?: string;
  progress: number;
  lastEdited: string;
  handleClick?: (newId: string, status: Status, type: string) => void;
  sx?: SxProps;
}

export default function ProgressCard({
  type,
  status,
  displayName,
  id,
  level,
  progress,
  lastEdited,
  handleClick,
  sx,
}: ProgressCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const theme = useTheme();
  const {
    newTypography,
    newPalette: { common, neutrals, surface },
  } = theme;

  const StyledSubTitle = styled(Typography)({
    width: '100%',
    bottom: 0,
    marginBottom: theme.spacing(4),
    wordWrap: 'break-word',
    ...theme.newTypography.body.regular.s,
    lineHeight: theme.spacing(2.75),
    fontStyle: 'normal',
    color: theme.newPalette.primary.text,
  });

  return (
    <Stack
      direction="column"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(!isHovered)}
      padding={theme.spacing(4)}
      borderRadius={theme.spacing(4)}
      flexGrow={1}
      marginBottom={theme.spacing(0.5)}
      sx={{
        flexFlow: 'wrap',
        background: surface[96],
        ...sx,
        width: '100%',
      }}
    >
      <Stack direction="column">
        {status !== Status.Draft && (
          <Pill label={startCase(level) ?? ''} sx={{ alignSelf: 'start', mb: 3 }} />
        )}
        <Stack rowGap={2}>
          <Typography
            component="h2"
            sx={{
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              wordBreak: 'break-all',
              overflowWrap: 'break-word',
              lineHeight: theme.spacing(5),
              fontSize: theme.spacing(4.5),
              fontStyle: 'normal',
              color: theme.newPalette.primary.text,
            }}
          >
            {displayName}
          </Typography>
          <StyledSubTitle>
            Last modified on, {formatDate(lastEdited, dateFormats.default)}
          </StyledSubTitle>
        </Stack>
      </Stack>
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          order: 1,
          alignSelf: 'flex-end',
          width: '100%',
        }}
      >
        {(progress as number) >= 0 && status !== Status.Draft && level !== '' && (
          <CircularProgressWithLabel
            value={progress as number}
            foregroundcolor={neutrals[50]}
            backgroundcolor={common.white}
            size={50}
            style={{ transform: 'scaleX(-1 1) rotate(-90deg' }}
            sxlabel={{
              fontWeight: newTypography.progress.bold,
            }}
          />
        )}

        <OutlinedButton
          icon={'material-symbols:arrow-right-alt'}
          onClick={() => {
            handleClick?.(id as string, status as Status, type as string);
          }}
          aria-label={`Click button to view ${type}`}
        >
          {status === Status.Incomplete ? `Complete ${type} Setup` : `View ${type}`}
        </OutlinedButton>
      </Stack>
    </Stack>
  );
}
