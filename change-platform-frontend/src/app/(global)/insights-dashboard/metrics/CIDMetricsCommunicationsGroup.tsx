'use client';

// react
import { useEffect, useState } from 'react';

// redux
import { TRootState } from 'src/redux/rootReducer';
import {
  ICardMetrics,
  setCardMetricsMessage,
  ISelectedChatMessage,
  setIsFabOpen,
  VaChatAccessDimension,
  VaChatCategory,
} from 'src/redux/slices/cid';
import { dispatch, useSelector } from 'src/redux/store';

// mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { CIDMetricsCommunicationsGroupTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsCommunicationsGroupTooltipContent';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

// static content
import {
  chatMetricsMessage,
  messageChatDisplay,
  messageModalDisplay,
  noCommunications,
} from 'src/_cmp_static/_metrics_panel/_communications';
import { debounceTooltipTimeout } from 'src/_cmp_static/_metrics_panel/_insights_dashboard';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// custom hooks
import useDebounce from 'src/hooks/useDebounce';
import useRoles from 'src/hooks/useRoles';

interface CIDMetricsCommunicationsGroupProps {
  label: string;
  shg: { id: string; name: string } | null;
  clientUId: string;
  sx: SxProps;
  card: ICardMetrics;
  programIds: string[];
}

export function CIDMetricsCommunicationsGroup({
  label,
  shg,
  sx,
  clientUId,
  card,
  programIds,
}: CIDMetricsCommunicationsGroupProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));

  const [hoveredItem, setHoveredItem] = useState<string>('');
  const debouncedTooltip = useDebounce(hoveredItem, debounceTooltipTimeout);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isHoveringContainer, setIsHoveringContainer] = useState<boolean>(false);
  const [isHoveringTooltip, setIsHoveringTooltip] = useState<boolean>(false);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const hoverBackgroundColor =
    chatEnabled && shg ? theme.newPalette.surface[92] : theme.newPalette.surface[97];
  const activeBackgroundColor =
    chatEnabled && shg ? theme.newPalette.surface[82] : theme.newPalette.surface[97];
  const tabIndex = shg ? 0 : -1;

  const { isChatOpen, isFabOpen } = useSelector((state: TRootState) => state.cid);

  const stakeholderData = async (index) => {
    const cardRequest = {
      card,
      message: chatMetricsMessage(shg?.name ?? ''),
      messageModalDisplay: messageModalDisplay(shg?.name ?? ''),
      messageChatDisplay: messageChatDisplay(shg?.name ?? ''),
      vaChatRequest: {
        queryCategory: VaChatCategory.COMMUNICATIONS,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
        clientId: clientUId,
        dimensionName: shg?.name ?? '',
        query: chatMetricsMessage(shg?.name ?? ''),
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
    if (shg?.name !== '' && chatEnabled) {
      stakeholderData(0);
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
    dispatch(setIsFabOpen(true));
  };

  return (
    <Box onMouseEnter={handleMouseEnterContainer} onMouseLeave={handleMouseLeaveContainer}>
      <CIDTooltip
        content={
          <CIDMetricsCommunicationsGroupTooltipContent
            groupName={(shg && shg?.name) ?? ''}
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
          key={shg?.name}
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
            {label}:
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
            {shg?.name ?? noCommunications}
          </Typography>
        </Stack>
      </CIDTooltip>
    </Box>
  );
}
