'use-client';

// mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// components
import { IStakeholderGroup } from 'src/@types/metricsPanel/stakeholderGroups';
import { learnMoreInChatLabel } from 'src/_cmp_static/_metrics_panel/_change_intensity';
import { getRiskLevelTheme } from 'src/app/(global)/insights-dashboard/util/GetRiskLevelTheme';
import CardText from '@/app/(global)/insights-dashboard/metrics/shared/CIDCardText';
import { MetricsChatButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsChatButton';
import { Iconify } from '@/stories/components/Iconify';
import { Tooltip } from '@/stories/components/Tooltip';

// types
import { MetricsPriorityLevel } from 'src/@types/metricsPanel/metricsPriorityLevels';

// static text
import {
  changeIntensityLabel,
  estNumEmplLabel,
  influenceLabel,
  noData,
  priortyLevelLabel,
  projectsFormattedLabel,
} from 'src/_cmp_static/_metrics_panel/_stakeholder_groups';

// utils
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';

interface CIDMetricsStakeholderTooltipContentProps {
  stakeholderGroup: IStakeholderGroup;
  chatEnabled: boolean;
  handleButtonClick: () => void;
}

export const CIDMetricsStakeholderTooltipContent = ({
  stakeholderGroup,
  chatEnabled,
  handleButtonClick,
}: CIDMetricsStakeholderTooltipContentProps) => {
  const {
    title,
    priorityLevel,
    changeIntensity,
    influence,
    numberOfEmployees,
    projects,
    projectCount,
  } = stakeholderGroup;
  const theme = useTheme();
  const numEmployeesStrValue = numberOfEmployees || noData;

  const truncatedTitle = (projectTitle: string) =>
    projectTitle.length > 35 ? (
      <Tooltip title={projectTitle} filteredPlacement="top-end" arrow size="extra-small">
        {shortenToDisplayLength(projectTitle, 35)}
      </Tooltip>
    ) : (
      projectTitle
    );

  let riskArrowIcon;
  const iconSize = { width: 16.5, height: 14.5 };
  if (priorityLevel === MetricsPriorityLevel.HIGH) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-up'} />;
  } else if (priorityLevel === MetricsPriorityLevel.MEDIUM) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-neutral'} />;
  } else if (priorityLevel === MetricsPriorityLevel.LOW) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  } else {
    riskArrowIcon = null;
  }

  return (
    <Stack
      direction="column"
      justifyContent="center"
      alignContent="flex-start"
      rowGap={1}
      sx={{ padding: theme.spacing(2), width: 254 }}
    >
      <Typography
        sx={{
          color: theme.newPalette.grey[20],
          ...theme.newTypography.label.medium.m,
        }}
      >
        {title}
      </Typography>
      <Stack direction="column" justifyContent="center" rowGap={2}>
        <Stack>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ borderBottom: `1px solid ${theme.newPalette.grey[70]}`, height: 42 }}
          >
            <Typography
              sx={{
                ...theme.newTypography.label.medium.s,
                color: theme.newPalette.grey[40],
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                WebkitLineClamp: 1,
              }}
            >
              {priortyLevelLabel}
            </Typography>
            <Typography
              sx={{
                width: 76,
                height: 20,
                borderRadius: theme.spacing(4),
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                ...getRiskLevelTheme(priorityLevel || noData, theme),
                ...theme.newTypography.caption.semibold,
              }}
            >
              {priorityLevel || noData}
              {riskArrowIcon}
            </Typography>
          </Stack>
          <CardText label={changeIntensityLabel} value={changeIntensity || noData} />
          <CardText label={influenceLabel} value={influence || noData} />
          <CardText
            label={estNumEmplLabel}
            value={numEmployeesStrValue}
            sx={{ height: 58 }}
            labelSx={{ maxWidth: 160 }}
          />
          <Stack
            direction="column"
            rowGap={1}
            alignItems="flex-start"
            justifyContent="center"
            sx={{ borderBottom: `1px solid ${theme.newPalette.grey[90]}`, height: 147 }}
          >
            <Typography
              sx={{
                ...theme.newTypography.label.regular.s,
                color: theme.newPalette.grey[40],
              }}
            >
              {projectsFormattedLabel(projects.length, projectCount)}
            </Typography>
            <Box>
              {projects.map((project) => (
                <Typography
                  key={`stakeholder-group-tooltip-project-${project}`}
                  sx={{
                    ...theme.newTypography.label.medium.s,
                    color: theme.newPalette.grey[40],
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    WebkitLineClamp: 1,
                    marginBottom: theme.spacing(0.5),
                  }}
                >
                  {truncatedTitle(project)}
                </Typography>
              ))}
              {projects.length === 0 && (
                <Typography
                  sx={{
                    ...theme.newTypography.label.medium.s,
                    color: theme.newPalette.grey[40],
                  }}
                >
                  {noData}
                </Typography>
              )}
            </Box>
          </Stack>
        </Stack>
        {chatEnabled && (
          <MetricsChatButton text={learnMoreInChatLabel} onClick={handleButtonClick} />
        )}
      </Stack>
    </Stack>
  );
};
