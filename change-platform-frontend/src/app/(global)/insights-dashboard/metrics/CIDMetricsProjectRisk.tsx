'use client';

// react
import { useEffect, useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';

// mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// custom hooks
import usePrograms from 'src/hooks/backend/usePrograms';
import { useFullDivider } from 'src/hooks/useFullDivider';
import useRoles from 'src/hooks/useRoles';

// components
import { CIDMetricsProjectRiskRow } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsProjectRiskRow';
import { AskCorbisButton } from '@/app/(global)/insights-dashboard/metrics/shared/AskCorbisButton';
import { CIDMetricsNoData } from '@/app/(global)/insights-dashboard/metrics/shared/CIDMetricsNoData';
import { MetricsContainer } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsContainer';
import { MetricsSubHeader } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsSubHeader';
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from 'src/stories/components/SkeletonLoading/SkeletonLoading';

// mock
import { tooltipAriaLabel } from 'src/_cmp_static/_metrics_panel/_program_project_risk';
import {
  messageChatDisplay as programChatMessageDisplay,
  chatMetricsMessage as programChatMetricsMessage,
  description as programDescription,
  messageModalDisplay as programMessageModalDisplay,
  noRiskDescription as programNoRiskDescription,
  title as programTitle,
  tooltip as programTooltip,
} from 'src/_cmp_static/_metrics_panel/_program_risk';
import {
  mockProjectRiskProfilesError,
  messageChatDisplay as projectChatMessageDisplay,
  chatMetricsMessage as projectChatMetricsMessage,
  description as projectDescription,
  messageModalDisplay as projectMessageModalDisplay,
  noRiskDescription as projectNoRiskDescription,
  title as projectTitle,
  tooltip as projectTooltip,
} from 'src/_cmp_static/_metrics_panel/_project_risk';

// types
import { ProjectProgramRisk } from 'src/@types/metricsPanel/programProjectRisk';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// constants
import { Status } from 'src/constants/projects';

export function compareRiskProfiles(r1, r2) {
  if (r1.riskProfileScore !== r2.riskProfileScore) {
    return r2.riskProfileScore - r1.riskProfileScore;
  }
  if (r1.riskProfileTrend !== r2.riskProfileTrend) {
    return r2.riskProfileTrend - r1.riskProfileTrend;
  }
  return r1.name && r2.name ? r1.name.localeCompare(r2.name) : 0;
}

export function CIDMetricsProjectRisk({
  riskProfiles,
  riskIsProgram,
  riskError,
}: ProjectProgramRisk) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));
  const MAX_PROFILES = 10;
  const { cardMetrics } = useSelector((state: TRootState) => state.cid);
  const isExpertViewEnabled = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const [isProgram, setIsProgram] = useState(false);

  useEffect(() => {
    const tempRiskIsProgram = riskIsProgram || false;
    if (tempRiskIsProgram !== isProgram) {
      setIsProgram(tempRiskIsProgram);
    }
  }, [riskIsProgram]);

  const card = cardMetrics[isProgram ? 1 : 0];

  const title = isProgram ? programTitle : projectTitle;
  const fullTitle = `${title} risk profile`;

  const chatMetricsMessage = isProgram ? programChatMetricsMessage : projectChatMetricsMessage;
  const messageModalDisplay = isProgram ? programMessageModalDisplay : projectMessageModalDisplay;
  const messageChatDisplay = isProgram ? programChatMessageDisplay : projectChatMessageDisplay;

  const [inErrorState] = useState<boolean>(mockProjectRiskProfilesError);
  const { showFullDivider } = useFullDivider();
  const numProfilesToShow =
    riskProfiles && riskProfiles?.length < MAX_PROFILES ? riskProfiles?.length : MAX_PROFILES;

  const inAltState = inErrorState || riskProfiles?.length === 0;
  const description = isProgram ? programDescription : projectDescription;
  const noDataDescription = isProgram ? programNoRiskDescription : projectNoRiskDescription;
  const keyPrefix = isProgram ? 'ProgramRow' : 'ProjectRow';
  const { programs } = usePrograms();

  const getProjectRiskWidgetObject = () => {
    // grab the first program in progress
    const inProgressProgram = programs?.find((p) => p.status === Status.InProgress);
    return {
      query: chatMetricsMessage,
      queryCategory: VaChatCategory.PROJECT_RISK,
      accessDimension: VaChatAccessDimension.PROGRAM,
      dimensionId: inProgressProgram?.id ?? '',
      dimensionName: inProgressProgram?.title ?? '',
    };
  };

  return riskProfiles || riskError ? (
    riskError || riskProfiles?.length === 0 ? (
      <CIDMetricsNoData
        card={card}
        title={fullTitle}
        noDataDescription={noDataDescription}
        isError={riskError}
        tooltipAriaLabel={tooltipAriaLabel}
        tooltipDescription={isProgram ? programTooltip : projectTooltip}
      />
    ) : (
      <MetricsContainer cardMetric={card} sx={{ paddingLeft: '0px', paddingRight: '0px' }}>
        <Stack sx={{ paddingLeft: theme.spacing(3), paddingRight: theme.spacing(3) }}>
          <MetricsTitle
            cardTitle={fullTitle}
            ariaLabel={tooltipAriaLabel}
            tooltipContent={isProgram ? programTooltip : projectTooltip}
          />
          {!isExpertViewEnabled && (
            <MetricsSubHeader
              subHeader={description}
              textColor={
                inAltState ? theme.palette.cmp.text35Medium : theme.palette.cmp.text20Primary
              }
            />
          )}
        </Stack>

        <Stack
          sx={{
            color: theme.palette.grey[1800],
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: theme.spacing(3.25),
            paddingLeft: theme.spacing(3),
            paddingRight: theme.spacing(3),
          }}
          key={'name'}
        >
          <Typography
            noWrap
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              overflow: 'hidden',
            }}
          >
            {title}
          </Typography>
          <Typography
            noWrap
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              overflow: 'hidden',
            }}
          >
            Risk profile
          </Typography>
        </Stack>

        <Stack direction={'column'}>
          {riskProfiles &&
            riskProfiles
              .sort(compareRiskProfiles)
              .slice(0, MAX_PROFILES)
              .map((ps, index) => (
                <Stack direction={'column'} key={`${keyPrefix + ps.id}`}>
                  <CIDMetricsProjectRiskRow
                    ps={ps}
                    sx={{
                      marginBottom: theme.spacing(0),
                    }}
                    isProgram={isProgram}
                    card={card}
                  />
                  {index < numProfilesToShow - 1 && (
                    <Box
                      sx={{
                        marginLeft: theme.spacing(showFullDivider(index) ? 0 : 3),
                        marginRight: theme.spacing(showFullDivider(index) ? 0 : 3),
                        height: '1px',
                        backgroundColor: theme.palette.grey[1550],
                      }}
                    />
                  )}
                </Stack>
              ))}
        </Stack>

        <AskCorbisButton
          metricsCard={card}
          metricsMessage={chatMetricsMessage}
          messageModalDisplay={messageModalDisplay}
          messageChatDisplay={messageChatDisplay}
          vaChatRequest={
            isProgram
              ? {
                  query: chatMetricsMessage,
                  queryCategory: VaChatCategory.PROGRAM_RISK,
                  accessDimension: VaChatAccessDimension.ENTERPRISE,
                }
              : getProjectRiskWidgetObject()
          }
          chatEnabled={chatEnabled}
        />
      </MetricsContainer>
    )
  ) : (
    <SkeletonLoading
      variant={SkeletonLoadingType.SIMPLE_CARD}
      sx={{ width: '100%', height: { md: '567px', lg: '551px' } }}
    />
  );
}
