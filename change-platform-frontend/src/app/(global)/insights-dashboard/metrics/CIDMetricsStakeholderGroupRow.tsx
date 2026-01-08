'use client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { CIDMetricsStakeholderTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsStakeholderTooltipContent';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';
import { getMasterDataByProgram } from '@/app/(global)/insights-dashboard/util/GetStakeholderByProgram';

// types
import { IStakeholderGroup } from 'src/@types/metricsPanel/stakeholderGroups';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  ISelectedChatMessage,
  setCardMetricsMessage,
  setIsFabOpen,
  VaChatAccessDimension,
  VaChatCategory,
} from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

// hooks
import useDebounce from 'src/hooks/useDebounce';
import useRoles from 'src/hooks/useRoles';

// utils
import { getRiskLevelTheme } from 'src/app/(global)/insights-dashboard/util/GetRiskLevelTheme';

// Auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// static
import { debounceTooltipTimeout } from 'src/_cmp_static/_metrics_panel/_insights_dashboard';
import { noData } from 'src/_cmp_static/_metrics_panel/_stakeholder_groups';

interface CIDMetricsStakeholderGroupRowProps {
  stakeholderGroup: IStakeholderGroup;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  card: any;
  programIds: string[];
  sx?: SxProps;
}

export function CIDMetricsStakeholderGroupRow({
  stakeholderGroup,
  card,
  programIds,
  sx,
}: CIDMetricsStakeholderGroupRowProps) {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const [chatEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));

  const [hoveredItem, setHoveredItem] = useState<string>('');
  const debouncedTooltip = useDebounce(hoveredItem, debounceTooltipTimeout);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isHoveringContainer, setIsHoveringContainer] = useState<boolean>(false);
  const [isHoveringTooltip, setIsHoveringTooltip] = useState<boolean>(false);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const { id, title, priorityLevel } = stakeholderGroup;
  const hoverBackgroundColor = chatEnabled
    ? theme.newPalette.surface[92]
    : theme.newPalette.surface[97];
  const activeBackgroundColor = chatEnabled
    ? theme.newPalette.surface[82]
    : theme.newPalette.surface[97];
  const tabIndex = priorityLevel ? 0 : -1;

  const { isFabOpen, isChatOpen } = useSelector((state: TRootState) => state.cid);

  const stakeholderData = async (index) => {
    const cardRequest = {
      card,
      message: `How are ${title} stakeholders doing?`,
      messageModalDisplay: `You're opening an AI chat about focusing on the ${title} group.`,
      messageChatDisplay: `You started a chat about focusing on the ${title} group from the insights dashboard.`,
      vaChatRequest: {
        queryCategory: VaChatCategory.STAKE_HOLDER_GROUP,
        accessDimension: VaChatAccessDimension.STAKEHOLDER,
        dimensionName: title,
        query: `How are ${title} stakeholders doing?`,
        dimensionId: id,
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
    if (isFabOpen || isChatOpen) {
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
  }, [isFabOpen, isChatOpen]);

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
    if (chatEnabled) {
      stakeholderData(0);
      setShowTooltip(false);
      setIsHoveringTooltip(false);
      setIsHoveringContainer(false);
    }
  };

  return (
    <Box
      key={`stakeholder-group-${stakeholderGroup?.title}`}
      onMouseEnter={handleMouseEnterContainer}
      onMouseLeave={handleMouseLeaveContainer}
    >
      <CIDTooltip
        content={
          priorityLevel ? (
            <CIDMetricsStakeholderTooltipContent
              stakeholderGroup={stakeholderGroup}
              chatEnabled={chatEnabled}
              handleButtonClick={handleButtonClick}
            />
          ) : (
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
              <p style={{ color: '#333', margin: 1 }}>{title}</p>
            </div>
          )
        }
        placement={'top'}
        open={showTooltip && debouncedTooltip === title}
        onMouseLeave={handleTooltipMouseLeave}
        onMouseEnter={handleTooltipMouseEnter}
      >
        <Stack
          key={title}
          tabIndex={tabIndex}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          onMouseEnter={() => handleMouseEnter(title)}
          onClick={() => handleMouseEnter(title)}
          sx={{
            width: '100%',
            padding: theme.spacing(1, 3),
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
            borderRadius: '0',
            ...sx,
          }}
        >
          <Typography
            noWrap
            sx={{
              ...theme.newTypography.label.medium.s,
              color: theme.newPalette.grey[20],
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              WebkitLineClamp: 1,
              display: 'block',
              textAlign: 'left',
            }}
          >
            {title}
          </Typography>
          {priorityLevel ? (
            <Typography
              sx={{
                ...getRiskLevelTheme(priorityLevel, theme),
                borderRadius: theme.spacing(4),
                padding: theme.spacing(0.5, 1.25),
                ...theme.newTypography.caption.semibold,
                width: 64,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {priorityLevel}
            </Typography>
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
