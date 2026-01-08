'use client';

// mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// components
import CardText from '@/app/(global)/insights-dashboard/metrics/shared/CIDCardText';
import { IEntityRisk } from 'src/@types/metricsPanel/entityRisk';
import { Iconify } from 'src/stories/components/Iconify';

// utils
import { getRiskLevelTheme } from '@/app/(global)/insights-dashboard/util/GetRiskLevelTheme';

// static text
import { MetricsChatButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsChatButton';
import {
  avgAnticipatedPerceptionStaticLabel,
  businessImpactRiskStaticLabel,
  changeImpactsWithoutCommsStaticLabel,
  learnMoreInChatLabel,
  noData,
  percentOfTotalChangeImpactsStaticLabel,
  riskProfileStaticLabel,
} from 'src/_cmp_static/_metrics_panel/_program_project_risk';

interface ICIDMetricsProjectRiskTooltipContentProps {
  riskInfo: IEntityRisk;
  chatEnabled: boolean;
  handleButtonClick: () => void;
}

export const CIDMetricsProjectRiskTooltipContent = ({
  riskInfo,
  chatEnabled,
  handleButtonClick,
}: ICIDMetricsProjectRiskTooltipContentProps) => {
  const {
    name,
    riskProfileLabel,
    riskProfileScore,
    riskProfileTrend,
    businessImpactRisk,
    averageAnticipatedPerception,
    unmitigatedChangeImpacts,
    totalChangeImpacts,
  } = riskInfo;
  const theme = useTheme();
  const riskProfileScoreStr = `${riskProfileScore}/100`;
  let riskArrowIcon;
  const iconSize = { width: '16.5px', height: '14.5px' };
  const unmitigatedChangeImpactsPercent =
    unmitigatedChangeImpacts !== null && unmitigatedChangeImpacts !== undefined
      ? `${unmitigatedChangeImpacts}%`
      : noData;
  const totalChangeImpactsPercent =
    totalChangeImpacts !== null && totalChangeImpacts !== undefined
      ? `${totalChangeImpacts}%`
      : noData;

  if (riskProfileTrend > 0) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-up'} />;
  } else if (riskProfileTrend < 0) {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-down'} />;
  } else {
    riskArrowIcon = <Iconify sx={iconSize} icon={'mdi:trending-neutral'} />;
  }

  return (
    <Stack
      direction="column"
      justifyContent="center"
      alignContent="flex-start"
      rowGap={2}
      sx={{ padding: theme.spacing(2), width: 254 }}
    >
      <Stack direction="column" justifyContent="center" rowGap={1}>
        <Typography
          sx={{
            color: theme.newPalette.grey[20],
            ...theme.newTypography.label.medium.m,
          }}
        >
          {name}
        </Typography>
        <Stack>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ borderBottom: `1px solid ${theme.newPalette.grey[70]}`, height: 42 }}
          >
            <Box>
              <Typography
                sx={{
                  color: theme.newPalette.grey[20],
                  ...theme.newTypography.label.medium.m,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  WebkitLineClamp: 1,
                }}
              >
                {riskProfileStaticLabel}
              </Typography>
              <Typography
                sx={{ ...theme.newTypography.caption.regular, color: theme.newPalette.grey[40] }}
              >
                {riskProfileScoreStr}
              </Typography>
            </Box>
            <Typography
              sx={{
                width: 76,
                height: 20,
                borderRadius: theme.spacing(4),
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                ...getRiskLevelTheme(riskProfileLabel, theme),
                ...theme.newTypography.caption.semibold,
              }}
            >
              {riskProfileLabel}
              {riskArrowIcon}
            </Typography>
          </Stack>
          <CardText label={businessImpactRiskStaticLabel} value={businessImpactRisk || noData} />
          <CardText
            label={avgAnticipatedPerceptionStaticLabel}
            value={averageAnticipatedPerception || noData}
          />
          <CardText
            label={changeImpactsWithoutCommsStaticLabel}
            value={unmitigatedChangeImpactsPercent}
            sx={{ height: 52 }}
          />
          <CardText
            label={percentOfTotalChangeImpactsStaticLabel}
            value={totalChangeImpactsPercent}
          />
        </Stack>
      </Stack>
      {chatEnabled && <MetricsChatButton text={learnMoreInChatLabel} onClick={handleButtonClick} />}
    </Stack>
  );
};
