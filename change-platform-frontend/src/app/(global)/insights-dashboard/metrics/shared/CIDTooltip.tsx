'use client';

// react
import { ReactElement } from 'react';

// mui
import {
  Box,
  SxProps,
  Tooltip,
  TooltipProps,
  alpha,
  styled,
  tooltipClasses,
  useTheme,
} from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

type TooltipPlacement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end'
  | 'left-start'
  | 'left-end'
  | 'right-start'
  | 'right-end';

const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.newPalette.common.white,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    padding: '0',
    maxWidth: 256,
    boxShadow: `0px 4px 24px 4px ${alpha(theme.newPalette.common.black, 0.12)}`,
    ...theme.newTypography.label.medium.s,
  },
}));

interface ICIDTooltipProps {
  content: ReactElement;
  children?: ReactElement;
  placement: TooltipPlacement;
  disableTooltip?: boolean;
  arrowColor?: string;
  enterDelay?: number;
  exitDelay?: number;
  backgroundColor?: string;
  enableDuringChat?: boolean;
  open?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClick?: () => void;
  sx?: SxProps;
}

export const CIDTooltip = ({
  content,
  children,
  placement,
  disableTooltip = false,
  arrowColor,
  enterDelay = 500,
  exitDelay = 0,
  backgroundColor,
  enableDuringChat = false,
  open,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onClick,
  sx,
}: ICIDTooltipProps) => {
  const theme = useTheme();
  const isChatOpen = useSelector((state: TRootState) => state.cid.isChatOpen);
  const optionalProps = open === undefined ? {} : { open };

  return !disableTooltip && (!isChatOpen || enableDuringChat) ? (
    <HtmlTooltip
      arrow
      title={content}
      placement={placement}
      enterDelay={enterDelay}
      enterNextDelay={500}
      leaveDelay={exitDelay}
      {...optionalProps}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={onClick}
      slotProps={{
        popper: {
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [0, -6],
              },
            },
          ],
        },
      }}
      sx={{
        pointerEvents: 'auto',
        '& .MuiTooltip-arrow': {
          color: arrowColor || '',
          '&:before': {
            border: `1px solid`,
            borderColor: arrowColor || theme.newPalette.surface[92],
          },
        },
        [`& .${tooltipClasses.tooltip}`]: {
          backgroundColor: backgroundColor || theme.newPalette.common.white,
          color: alpha(theme.newPalette.common.black, 0.87),
          border: `1px solid`,
          borderColor: backgroundColor || theme.newPalette.surface[92],
          ...sx,
        },
      }}
    >
      {children || (
        // eslint-disable-next-line react/jsx-no-useless-fragment
        <></>
      )}
    </HtmlTooltip>
  ) : (
    <Box sx={{ width: 'fit-content' }}>{children}</Box>
  );
};
