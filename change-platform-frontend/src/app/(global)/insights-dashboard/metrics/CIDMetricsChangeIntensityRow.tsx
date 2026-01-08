'use client';

// react
import { useEffect, useState } from 'react';

// @mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { CIDMetricsChangeIntensityTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsChangeIntensityTooltipContent';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

// mock
import {
  chatMetricsMessageChatRow,
  messageChatDisplayChatRow,
  messageModalDisplayChatRow,
} from 'src/_cmp_static/_metrics_panel/_change_intensity';
import { debounceTooltipTimeout } from 'src/_cmp_static/_metrics_panel/_insights_dashboard';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  ICardMetrics,
  ISelectedChatMessage,
  setCardMetricsMessage,
  setIsFabOpen,
  VaChatAccessDimension,
  VaChatCategory,
} from 'src/redux/slices/cid';

// hooks
import useAuth from 'src/hooks/useAuth';
import useDebounce from 'src/hooks/useDebounce';
import useRoles from 'src/hooks/useRoles';
import { dispatch } from 'src/redux/store';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

interface CIDMetricsChangeIntensityRowProps {
  label: string;
  shg: { name: any; id: string } | null;
  card: ICardMetrics;
  programIds: string[];
  sx?: SxProps;
}

export function CIDMetricsChangeIntensityRow({
  label,
  shg,
  card,
  programIds,
  sx,
}: CIDMetricsChangeIntensityRowProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));

  const [hoveredItem, setHoveredItem] = useState<string>('');
  const debouncedTooltip = useDebounce(hoveredItem, debounceTooltipTimeout);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isHoveringContainer, setIsHoveringContainer] = useState<boolean>(false);
  const [isHoveringTooltip, setIsHoveringTooltip] = useState<boolean>(false);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const hasValidShg = shg && shg.name;

  const hoverBackgroundColor =
    chatEnabled && hasValidShg ? theme.newPalette.surface[92] : theme.newPalette.surface[97];
  const activeBackgroundColor =
    chatEnabled && hasValidShg ? theme.newPalette.surface[82] : theme.newPalette.surface[97];
  const tabIndex = hasValidShg ? 0 : -1;

  const { isChatOpen, isFabOpen } = useSelector((state: TRootState) => state.cid);

  const stakeholderData = async (index) => {
    const cardRequest = {
      card,
      message: chatMetricsMessageChatRow(shg?.name ?? ''),
      messageModalDisplay: messageModalDisplayChatRow(shg?.name || ''),
      messageChatDisplay: messageChatDisplayChatRow(shg?.name || ''),
      vaChatRequest: {
        queryCategory: VaChatCategory.CHANGE_INTENSITY,
        dimensionName: shg?.name ?? '',
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
        pastPeriods: 2,
        futurePeriods: 9,
        level: 1, // changes for the bug-fix for BUG-35292 which uses cid/v1/change-intensity which always return L1 items
        query: chatMetricsMessageChatRow(shg?.name || ''),
        dimensionId: shg?.id ?? '',
      },
    } as ISelectedChatMessage;

    dispatch(setCardMetricsMessage(cardRequest));
    dispatch(setIsFabOpen(true));
  };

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

  const handleMouseEnter = (name: string) => {
    clearTimeout(timeoutId as NodeJS.Timeout);
    setHoveredItem(name);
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
    if (hasValidShg && chatEnabled) {
      stakeholderData(0);
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
  };

  return (
    <Box onMouseEnter={handleMouseEnterContainer} onMouseLeave={handleMouseLeaveContainer}>
      <CIDTooltip
        content={
          <CIDMetricsChangeIntensityTooltipContent
            groupName={shg?.name ?? ''}
            chatEnabled={chatEnabled}
            handleButtonClick={handleButtonClick}
          />
        }
        placement={'top'}
        open={showTooltip && debouncedTooltip === label}
        onMouseEnter={handleTooltipMouseEnter}
        onMouseLeave={handleTooltipMouseLeave}
      >
        <Stack
          key={shg?.id || `no-data-${label}`}
          tabIndex={tabIndex}
          direction="row"
          alignItems="center"
          columnGap={0.5}
          onMouseEnter={() => handleMouseEnter(label)}
          onClick={() => handleMouseEnter(label)}
          sx={{
            padding: theme.spacing(1, 3),
            width: '100%',
            height: 40,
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
            cursor: 'pointer',
            ...sx,
          }}
        >
          <Typography
            sx={{
              ...theme.typography.labelS,
              color: theme.palette.cmp.text35Medium,
              textAlign: 'start',
              textTransform: 'none',
              minWidth: 85,
            }}
          >
            {label}
          </Typography>
          <Typography
            sx={{
              ...theme.typography.labelSMedium,
              color: theme.palette.cmp.text20Primary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              WebkitLineClamp: 1,
              width: '100%',
            }}
          >
            {shg?.name || 'No data'}
          </Typography>
        </Stack>
      </CIDTooltip>
    </Box>
  );
}
