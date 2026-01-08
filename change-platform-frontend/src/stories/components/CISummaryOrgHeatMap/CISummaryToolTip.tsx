'use client';

// react
import { ReactElement } from 'react';

// mui
import { styled, Tooltip, TooltipProps, tooltipClasses } from '@mui/material';
import { margin } from '@mui/system';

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
  [`& .${tooltipClasses.tooltip}`]: {
    padding: '16px',
    minWidth: '120px',
    maxWidth: '600px',
    borderRadius: '8px ',
    opacity: 0,
    backgroundColor: '#fff',
    color: '#58565D',
    marginLeft: '-80px !important',
    marginTop: '15px !important',
    boxShadow: '0px 4px 24px 4px rgb(0,0,0,0.12)',
  },
  [`& .${tooltipClasses.arrow}`]: {
    color: '#fff',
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
  width?: string;
}

export const CISummaryToolTip = ({ content, placement }: ICIDTooltipProps) => (
  <HtmlTooltip title={content} open placement={placement} arrow>
    <div />
  </HtmlTooltip>
);
