import { Box } from '@mui/material';
import { MetricsPriorityLevel } from 'src/@types/metricsPanel/metricsPriorityLevels';

// Utils
import { getRiskLevelTheme } from 'src/app/(global)/insights-dashboard/util/GetRiskLevelTheme';

const determineLAPriorityLevel = (score: number): string => {
  if (score < 4.25) {
    return MetricsPriorityLevel.LOW;
  }
  if (score >= 4.25 && score <= 7.5) {
    return MetricsPriorityLevel.MEDIUM;
  }
  return MetricsPriorityLevel.HIGH;
};

export function CIDMetricsLeadershipAlignmentPriorityLevel({ score, theme }) {
  const priorityLevel = determineLAPriorityLevel(score);
  return (
    <Box
      sx={{
        ...getRiskLevelTheme(priorityLevel, theme),
        width: '64px',
        height: '20px',
        display: 'flex',
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: theme.spacing(4),
        padding: '4px 10px',
        ...theme.newTypography.caption.semibold,
      }}
    >
      {priorityLevel}
    </Box>
  );
}
