'use client';

// mui
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { Stack, Typography, useTheme } from '@mui/material';

interface IMetricsChatButton {
  text: string;
  onClick?: () => void;
}

export function MetricsChatButton({ text, onClick }: IMetricsChatButton) {
  const theme = useTheme();

  return (
    <Stack
      direction={'row'}
      columnGap={0.25}
      sx={{
        padding: theme.spacing(0.5),
        margin: 0,
        borderRadius: theme.spacing(0.625),
        alignItems: 'center',
        color: theme.newPalette.blue[40],
        ':hover': {
          color: theme.newPalette.blue[40],
          cursor: 'pointer',
        },
        '&:focus-visible': {
          outline: `2px solid ${theme.newPalette.blue[50]}`,
          outlineOffset: '-2px',
        },
        maxWidth: 163,
      }}
      onClick={onClick}
      tabIndex={0}
    >
      <ForumOutlinedIcon
        sx={{
          width: '12px',
          height: '12px',
        }}
      />
      <Typography
        sx={{
          ...theme.newTypography.label.regular.s,
          fontWeight: theme.newTypography.fontWeightMedium,
          textTransform: 'none',
          width: '100%',
        }}
      >
        {text}
      </Typography>
    </Stack>
  );
}
