// mui
import { Stack, Theme } from '@mui/material';

// component
import { Iconify } from '@/stories/components/Iconify';

// types
import { EntityRisk } from 'src/@types/metricsPanel/entityRisk';

export const getRiskLevelTheme = (riskLevel, theme) => {
  let statusTheme;

  switch (riskLevel) {
    case EntityRisk.HIGH_RISK:
      statusTheme = {
        backgroundColor: theme.newPalette.alert[90],
        color: theme.newPalette.alert[100],
      };
      break;
    case EntityRisk.MEDIUM_RISK:
      statusTheme = {
        backgroundColor: theme.newPalette.warning.yellow[90],
        color: '#75561A', // hardcoded until palette update
      };
      break;
    case EntityRisk.LOW_RISK:
    default:
      statusTheme = {
        backgroundColor: theme.newPalette.success[90],
        color: theme.newPalette.success[30],
      };
      break;
  }
  return statusTheme;
};

export const getRiskArrowIcon = (riskProfileTrend) => {
  let riskArrowIcon;
  const iconSize = { width: '16px', height: '16px' };
  if (riskProfileTrend > 0) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-up'} />;
  } else if (riskProfileTrend < 0) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  } else {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  }
  return riskArrowIcon;
};

interface RiskProfileProps {
  trend: number;
  label: EntityRisk;
}

export const getRiskPill = (props: RiskProfileProps, theme: Theme) => {
  const { trend, label } = props;
  const statusTheme = getRiskLevelTheme(label, theme);
  const riskArrowIcon = getRiskArrowIcon(trend);
  return (
    <Stack
      direction={'row'}
      columnGap={0.5}
      sx={{
        ...statusTheme,
        height: 20,
        width: 76,
        display: 'flex',
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        lineHeight: '12px',
        borderRadius: theme.spacing(4),
        padding: theme.spacing(0.5, 1.25),
        ...theme.newTypography.label.semibold.s,
        fontSize: '10px',
      }}
    >
      {label}
      {riskArrowIcon}
    </Stack>
  );
};
