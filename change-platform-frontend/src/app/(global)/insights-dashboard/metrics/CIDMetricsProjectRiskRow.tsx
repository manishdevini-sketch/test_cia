'use client';

// react
import { useEffect, useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  ICardMetrics,
  VaChatAccessDimension,
  VaChatCategory,
  setCardMetricsMessage,
  setIsFabOpen,
} from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

// mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { CIDMetricsProjectRiskTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsProjectRiskTooltipContent';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

// service
import { getRiskPill } from '@/app/(global)/insights-dashboard/util/GetRiskLevelTheme';

// hooks
import useDebounce from 'src/hooks/useDebounce';
import useRoles from 'src/hooks/useRoles';

// types
import { IEntityRisk } from 'src/@types/metricsPanel/entityRisk';

// static
import { debounceTooltipTimeout } from 'src/_cmp_static/_metrics_panel/_insights_dashboard';
import {
  chatMetricsMessage,
  messageChatDisplay,
  messageModalDisplay,
  noData,
} from 'src/_cmp_static/_metrics_panel/_program_project_risk';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

interface CIDMetricsProjectRiskRowProps {
  ps: IEntityRisk;
  sx: SxProps;
  isProgram: boolean;
  card: ICardMetrics;
}

export function CIDMetricsProjectRiskRow({
  ps,
  sx,
  isProgram,
  card,
}: CIDMetricsProjectRiskRowProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));

  const [hoveredItem, setHoveredItem] = useState<string>('');
  const debouncedTooltip = useDebounce(hoveredItem, debounceTooltipTimeout);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isHoveringContainer, setIsHoveringContainer] = useState<boolean>(false);
  const [isHoveringTooltip, setIsHoveringTooltip] = useState<boolean>(false);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const { name, riskProfileScore, riskProfileTrend, riskProfileLabel } = ps;
  const hoverBackgroundColor = riskProfileScore
    ? theme.newPalette.surface[92]
    : theme.newPalette.surface[97];
  const activeBackgroundColor = riskProfileScore
    ? theme.newPalette.surface[82]
    : theme.newPalette.surface[97];
  const tabIndex = riskProfileScore ? 0 : -1;

  const pill = getRiskPill({ trend: riskProfileTrend, label: riskProfileLabel }, theme);

  const { isChatOpen, isFabOpen } = useSelector((state: TRootState) => state.cid);

  useEffect(() => {
    if (!isHoveringContainer && !isHoveringTooltip && hoveredItem) {
      setShowTooltip(true);
      setHoveredItem('');
    }
  }, [isHoveringContainer, isHoveringTooltip]);

  useEffect(() => {
    if (isChatOpen || isFabOpen) {
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
  }, [isChatOpen, isFabOpen]);

  const handleMouseEnter = (title: string) => {
    clearTimeout(timeoutId as NodeJS.Timeout);
    setHoveredItem(title);
    const id = setTimeout(() => {
      setShowTooltip(true);
    }, 200);
    setTimeoutId(id);
  };

  const handleMouseLeaveContainer = () => {
    setIsHoveringContainer(false);
    setTimeout(() => {
      if (!isHoveringContainer && chatEnabled) {
        setShowTooltip(false);
        setHoveredItem('');
      }
    }, 100);
  };

  const handleMouseEnterContainer = () => {
    setIsHoveringContainer(true);
    if (hoveredItem) {
      setShowTooltip(true);
    }
  };

  const handleTooltipMouseEnter = () => {
    setIsHoveringTooltip(true);
    setShowTooltip(true);
    if (isChatOpen && chatEnabled) {
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
  };

  const handleTooltipMouseLeave = () => {
    setIsHoveringTooltip(false);
    setTimeout(() => {
      if (!isHoveringContainer && chatEnabled) {
        setShowTooltip(false);
        setHoveredItem('');
      }
    }, 100);
  };

  const handleButtonClick = () => {
    if (riskProfileScore && chatEnabled) {
      dispatch(
        setCardMetricsMessage({
          card,
          message: chatMetricsMessage(name),
          messageModalDisplay: messageModalDisplay(name, isProgram ? 'program' : 'project'),
          messageChatDisplay: messageChatDisplay(name, isProgram ? 'program' : 'project'),
          vaChatRequest: {
            queryCategory: isProgram ? VaChatCategory.PROGRAM_RISK : VaChatCategory.PROJECT_RISK,
            dimensionName: name,
            dimensionId: ps.id,
            accessDimension: isProgram
              ? VaChatAccessDimension.PROGRAM
              : VaChatAccessDimension.PROJECT,
            query: VaChatCategory
              ? `Show me a summary for the ${name} program`
              : `Show me a summary for the ${name} project`,
            isProgram,
          },
        })
      );
      setShowTooltip(false);
      setIsHoveringContainer(false);
      setIsHoveringTooltip(false);
    }
    dispatch(setIsFabOpen(true));
  };

  return (
    <Box onMouseEnter={handleMouseEnterContainer} onMouseLeave={handleMouseLeaveContainer}>
      <CIDTooltip
        content={
          riskProfileScore > 0 ? (
            <CIDMetricsProjectRiskTooltipContent
              riskInfo={ps}
              chatEnabled={chatEnabled}
              handleButtonClick={handleButtonClick}
            />
          ) : (
            // eslint-disable-next-line react/jsx-no-useless-fragment
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                margin: '20px',
                overflow: 'hidden',
                wordBreak: 'break-all',
                whiteSpace: 'normal',
              }}
            >
              <p style={{ color: '#333', margin: 1 }}>{name}</p>
            </div>
          )
        }
        placement={'top'}
        open={showTooltip && debouncedTooltip === ps.id}
        onMouseEnter={handleTooltipMouseEnter}
        onMouseLeave={handleTooltipMouseLeave}
      >
        <Stack
          key={name}
          direction={'row'}
          tabIndex={tabIndex}
          onMouseEnter={() => handleMouseEnter(ps.id)}
          onClick={() => handleMouseEnter(ps.id)}
          sx={{
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: theme.spacing(1, 3),
            '&:focus-visible': {
              outline: `2px solid ${theme.newPalette.blue[50]}`,
              outlineOffset: '-2px',
              background: theme.newPalette.surface[92],
            },
            '&:hover': {
              background: hoverBackgroundColor,
            },
            '&:active': {
              background: activeBackgroundColor,
            },
            borderRadius: '0',
            height: 40,
            cursor: riskProfileScore > 0 ? 'pointer' : 'default',
            ...sx,
          }}
        >
          <Typography
            noWrap
            sx={{
              ...theme.typography.labelSMedium,
              color: theme.palette.cmp.text20Primary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              WebkitLineClamp: 1,
              display: 'block',
              textAlign: 'left',
            }}
          >
            {name}
          </Typography>

          {/* severity and risk */}
          {riskProfileScore ? (
            pill
          ) : (
            <Typography
              noWrap
              sx={{
                ...theme.typography.labelSMedium,
                fontWeight: theme.typography.fontWeightRegular,
                color: theme.palette.cmp.text20Primary,
                textOverflow: 'ellipsis',
                textAlign: 'left',
                textTransform: 'none',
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
              {noData}
            </Typography>
          )}
        </Stack>
      </CIDTooltip>
    </Box>
  );
}
