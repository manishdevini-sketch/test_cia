// mui
import { Stack, Typography, useTheme } from '@mui/material';

// component
import { MetricsChatButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsChatButton';

// static
import { learnMoreInChatLabel } from 'src/_cmp_static/_metrics_panel/_communications';

interface ICIDMetricsCommunicationsGroupTooltipContent {
  groupName: string;
  chatEnabled: boolean;
  handleButtonClick: () => void;
}

export const CIDMetricsCommunicationsGroupTooltipContent = ({
  groupName,
  chatEnabled,
  handleButtonClick,
}: ICIDMetricsCommunicationsGroupTooltipContent) => {
  const theme = useTheme();
  return groupName ? (
    <Stack
      direction="column"
      alignItems="flex-start"
      justifyContent="center"
      rowGap={1}
      sx={{
        width: 272,
        padding: theme.spacing(2),
      }}
    >
      <Typography
        sx={{
          color: theme.newPalette.grey[20],
          ...theme.newTypography.label.medium.m,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          WebkitLineClamp: 1,
        }}
      >
        {groupName}
      </Typography>
      {chatEnabled && <MetricsChatButton text={learnMoreInChatLabel} onClick={handleButtonClick} />}
    </Stack>
  ) : null;
};
