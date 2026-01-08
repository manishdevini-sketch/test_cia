// mui
import { CircularProgress, Stack, useTheme } from '@mui/material';

// component
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

export const ChatInputLoadingSpinner = ({ setRef }) => {
  const theme = useTheme();
  return (
    <CIDTooltip
      enableDuringChat
      content={
        <Stack
          sx={{
            backgroundColor: theme.palette.grey[2000],
            padding: '4px 16px 4px 16px',
            borderRadius: '4px',
            color: theme.palette.grey[0],
            border: 'none',
          }}
        >
          Responding, please wait
        </Stack>
      }
      placement={'top'}
      enterDelay={100}
      exitDelay={100}
      arrowColor={theme.palette.grey[2000]}
    >
      <Stack
        tabIndex={0}
        ref={setRef}
        sx={{
          display: 'flex',
          marginY: 'auto',
          marginX: 'auto',
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.action.focus}`,
            outlineOffset: '5px',
            borderRadius: '50%',
          },
        }}
      >
        <CircularProgress
          sx={{
            color: theme.newPalette.grape[95],
          }}
          size={28}
        />
      </Stack>
    </CIDTooltip>
  );
};
