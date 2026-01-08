'use client';

import { Iconify } from '@/stories/components/Iconify';
// mui
import {
  useTheme,
  LinearProgress,
  linearProgressClasses,
  styled,
  Typography,
  SxProps,
  useMediaQuery,
  Stack,
} from '@mui/material';

// type
import { EntityRisk } from 'src/@types/metricsPanel/entityRisk';

// constant
import {
  ComparisonFieldCommunication,
  ComparisonFieldProgramProject,
  ComparisonFieldStakeholder,
  ComparisionFieldCommsStakeholder,
} from 'src/constants/insightsDashboard';

import { monthNames } from 'src/utils/generateMonthDates';

export const getProgramProjectFieldWidth = (
  fieldName: ComparisonFieldProgramProject,
  isXLUp: boolean
) => {
  switch (fieldName) {
    case ComparisonFieldProgramProject.riskProfile:
      return 140;
    case ComparisonFieldProgramProject.businessImpactRisk:
      return 145;
    case ComparisonFieldProgramProject.averageAnticipatedPerception:
      return 170;
    case ComparisonFieldProgramProject.unmitigatedChangeImpacts:
      return isXLUp ? 236 : 170;
    case ComparisonFieldProgramProject.totalPercentOfChangeImpacts:
      return isXLUp ? 220 : 208;
    default:
      return 'auto';
  }
};

export const getCommsStakeholderFieldWidth = (
  fieldName: typeof ComparisionFieldCommsStakeholder,
  isXLUp: boolean
) => (monthNames.includes(fieldName) && isXLUp ? 160 : 218);

export const getStakeholderFieldWidth = (
  fieldName: ComparisonFieldStakeholder,
  isXLUp: boolean
) => {
  switch (fieldName) {
    case ComparisonFieldStakeholder.priority:
      return isXLUp ? 130 : 154;
    case ComparisonFieldStakeholder.estNumberOfEmployees:
      return isXLUp ? 188 : 168;
    case ComparisonFieldStakeholder.changeIntensity:
    case ComparisonFieldStakeholder.influence:
      return 130;
    case ComparisonFieldStakeholder.unmitigatedChangeImpacts:
      return 236;
    default:
      return 'auto';
  }
};

export const getCommunicationFieldWidth = (
  fieldName: ComparisonFieldCommunication,
  isXLUp: boolean
) => {
  switch (fieldName) {
    case ComparisonFieldCommunication.enterpriseCommsByProgram:
      return 184;
    case ComparisonFieldCommunication.plannedCommsThisMonth:
    case ComparisonFieldCommunication.plannedCommsNextMonth:
      return 174;
    case ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth:
    case ComparisonFieldCommunication.changeImpactsWithoutCommsNextMonth:
      return 217;
    case ComparisonFieldCommunication.groupWithMostCommsThisMonth:
    case ComparisonFieldCommunication.GroupwithMostCommsNextMonth:
      return 194;
    default:
      return 'auto';
  }
};

export const getCommunicationProgramFieldWidth = (fieldName: ComparisonFieldCommunication) => {
  switch (fieldName) {
    case ComparisonFieldCommunication.commsByProgramProject:
      return 246;
    case ComparisonFieldCommunication.plannedCommsThisMonth:
      return 166;
    case ComparisonFieldCommunication.plannedCommsNextMonth:
      return 166;
    case ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth:
      return 300;
    case ComparisonFieldCommunication.GroupwithMostCommsNextMonth:
      return 366;
    default:
      return 'auto';
  }
};

export const getProgramProjectMaxWidth = (
  fieldName: ComparisonFieldProgramProject,
  currentBreakpoint?: string
) => {
  switch (fieldName) {
    case ComparisonFieldProgramProject.riskProfile:
      return 140;
    case ComparisonFieldProgramProject.businessImpactRisk:
      return 145;
    case ComparisonFieldProgramProject.averageAnticipatedPerception:
      return 170;
    case ComparisonFieldProgramProject.unmitigatedChangeImpacts:
      return currentBreakpoint === 'xl' ? 236 : 170;
    case ComparisonFieldProgramProject.totalPercentOfChangeImpacts:
      return currentBreakpoint === 'xl' ? 220 : 208;
    default:
      return currentBreakpoint === 'md' ? 258 : currentBreakpoint === 'lg' ? 320 : 'auto';
  }
};

export const getStakeholderMaxWidth = (
  fieldName: ComparisonFieldStakeholder,
  currentBreakpoint?: string
) => {
  switch (fieldName) {
    case ComparisonFieldStakeholder.priority:
      return currentBreakpoint === 'lg' ? 154 : currentBreakpoint === 'md' ? 154 : 130;
    case ComparisonFieldStakeholder.estNumberOfEmployees:
      return currentBreakpoint === 'lg' ? 168 : currentBreakpoint === 'md' ? 168 : 188;
    case ComparisonFieldStakeholder.changeIntensity:
      return currentBreakpoint === 'lg' ? 130 : currentBreakpoint === 'md' ? 130 : 130;
    case ComparisonFieldStakeholder.influence:
      return currentBreakpoint === 'lg' ? 130 : currentBreakpoint === 'md' ? 130 : 130;
    case ComparisonFieldStakeholder.unmitigatedChangeImpacts:
      return currentBreakpoint === 'lg' ? 236 : currentBreakpoint === 'md' ? 236 : 236;
    default:
      return currentBreakpoint === 'md'
        ? 236
        : currentBreakpoint === 'lg'
          ? 236
          : currentBreakpoint === 'xl'
            ? 408
            : 'auto';
  }
};
export const getCommsStakeholderMaxWidth = (
  fieldName: typeof ComparisionFieldCommsStakeholder,
  currentBreakpoint?: string
) => (currentBreakpoint === 'lg' ? 200 : currentBreakpoint === 'md' ? 180 : 154);

export const getCommunicationMaxWidth = (
  fieldName: ComparisonFieldCommunication,
  currentBreakpoint?: string
) => {
  switch (fieldName) {
    case ComparisonFieldCommunication.enterpriseCommsByProgram:
      return 184;
    case ComparisonFieldCommunication.plannedCommsThisMonth:
    case ComparisonFieldCommunication.plannedCommsNextMonth:
      return 174;
    case ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth:
    case ComparisonFieldCommunication.changeImpactsWithoutCommsNextMonth:
      return 217;
    case ComparisonFieldCommunication.groupWithMostCommsThisMonth:
    case ComparisonFieldCommunication.GroupwithMostCommsNextMonth:
      return 194;
    default:
      return 'auto';
  }
};

export const getCommunicationProgramMaxWidth = (fieldName: ComparisonFieldCommunication) => {
  switch (fieldName) {
    case ComparisonFieldCommunication.commsByProgramProject:
      return 136;
    case ComparisonFieldCommunication.plannedCommsThisMonth:
      return 166;
    case ComparisonFieldCommunication.plannedCommsNextMonth:
      return 166;
    case ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth:
      return 300;
    case ComparisonFieldCommunication.groupWithMostCommsThisMonth:
      return 228;
    default:
      return 'auto';
  }
};

export const NoData = () => {
  const theme = useTheme();

  return (
    <Typography
      sx={{ color: theme.newPalette.neutrals[60], ...theme.vaTypography.label.m.regular }}
    >
      No data
    </Typography>
  );
};

export const getMaxCharLimit = (isXLUp: boolean) => (isXLUp ? 109 : 47);

// styles
export const BorderLinearProgress = styled(LinearProgress)(({ theme, value = 0 }) => ({
  height: 8,
  borderRadius: 32,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.newPalette.neutrals[90],
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 32,
    backgroundColor:
      value <= 25 ? theme.newPalette.success[50] : theme.newPalette.warning.yellow[50],
  },
}));

export const TableRowStyle: SxProps = () => {
  const theme = useTheme();

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  return {
    position: 'relative',
    height: isXLUp ? 86 : 76,
    maxHeight: isXLUp ? 86 : 76,
    backgroundColor: theme.newPalette.surface[97],
    minWidth: isXLUp ? 'auto' : '1170px',
    border: 'none',
    outline: 'none',
    td: {
      padding: theme.spacing(2, 0, 2, 0),
      paddingX: theme.spacing(1),
      [theme.breakpoints.up('xl')]: {
        '&:first-of-type': {
          paddingLeft: theme.spacing(4),
        },
        '&:last-of-type': {
          paddingRight: theme.spacing(4),
        },
        lineHeight: '26px',
      },
      [theme.breakpoints.up('lg')]: {
        '&:first-of-type': {
          paddingLeft: theme.spacing(3),
        },
        '&:last-of-type': {
          paddingRight: theme.spacing(3),
        },
      },
      [theme.breakpoints.down('lg')]: {
        lineHeight: '18px',
      },
      ...theme.vaTypography.label.m.xlarge,
      '&:first-of-type': {
        borderRadius: '16px 0 0 16px',
        color: theme.newPalette.texts[20],
      },
      '&:last-of-type': {
        borderRadius: '0 16px 16px 0',
      },
    },
  };
};

export const getTrendIcon = (trend) => {
  let icon;
  const iconSize = { width: '16px', height: '16px' };
  if (trend > 0) {
    icon = <Iconify sx={iconSize} icon={'mdi:trending-up'} />;
  } else if (trend < 0) {
    icon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  } else {
    icon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  }
  return icon;
};

export const getPillLevelTheme = (level, theme) => {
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

interface PillComparisonProps {
  label: EntityRisk;
  trend?: number;
  sx?: SxProps;
}

export const PillComparison = ({ label, trend = undefined, sx }: PillComparisonProps) => {
  const theme = useTheme();
  const statusTheme = getPillLevelTheme(label, theme);
  const trendIcon = trend !== undefined ? getTrendIcon(trend) : null;
  return (
    <Stack
      direction={'row'}
      columnGap={0.5}
      sx={{
        ...statusTheme,
        ...theme.newTypography.label.semibold.s,
        fontSize: '12px',
        lineHeight: '16px',
        fontWeight: 600,
        height: '28px',
        width: '93px',
        display: 'flex',
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: theme.spacing(4),
        padding: theme.spacing(0.75, 1.5),
        marginLeft: `${theme.spacing(-1)} !important`,
        ...sx,
      }}
    >
      {label}
      {trendIcon}
    </Stack>
  );
};
