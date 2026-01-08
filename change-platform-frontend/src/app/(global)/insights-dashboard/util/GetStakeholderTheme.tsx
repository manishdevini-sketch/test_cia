// mui
import { Stack } from '@mui/material';

// types
import { EntityRisk } from 'src/@types/metricsPanel/entityRisk';

export const getPriorityLevelTheme = (level, theme) => {
  let statusTheme;

  switch (level) {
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

export const getStakeholderPill = (level: EntityRisk, theme) => {
  const statusTheme = getPriorityLevelTheme(level, theme);
  return (
    <Stack
      direction={'row'}
      columnGap={0.5}
      sx={{
        ...statusTheme,
        height: '20px',
        width: '86px',
        display: 'flex',
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '10px',
        lineHeight: '12px',
        borderRadius: theme.spacing(4),
        padding: '4px 5px 4px 5px',
        ...theme.newTypography.label.semibold.s,
      }}
    >
      {level.toString()}
    </Stack>
  );
};
