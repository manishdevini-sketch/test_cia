'use client';

// react
import React from 'react';

// mui
import { TableCell, TableRow, Typography, useTheme, Box, useMediaQuery } from '@mui/material';

// components
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

// common table util
import {
  BorderLinearProgress,
  getMaxCharLimit,
  NoData,
  TableRowStyle,
} from '@/app/(global)/insights-dashboard/chat/components/table/commonTableUtil';

// type
import { ComparisonCommsProgramProject } from 'src/@types/chat/communicationComparison';

interface Props {
  communication: ComparisonCommsProgramProject;
}

export const CommunicationProgramProjectRow = React.forwardRef<HTMLTableRowElement, Props>(
  ({ communication }, ref) => {
    const {
      entityName,
      plannedComms,
      actualComms,
      unmitigatedComms,
      mostUsedChannel,
      numberofCommsChannel,
    } = communication;

    const theme = useTheme();
    const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

    const MAX_CHARACTER_LIMIT = getMaxCharLimit(isXLUp);

    return (
      <TableRow key={entityName} sx={TableRowStyle} ref={ref}>
        <TableCell
          sx={{
            ...theme.vaTypography.label.l.xlarge,
            backgroundColor: theme.newPalette.surface[97],
            position: 'sticky',
            left: 0,
            overflowWrap: 'anywhere',
            zIndex: 1,
          }}
        >
          {entityName && entityName.length > MAX_CHARACTER_LIMIT ? (
            <CIDTooltip
              placement={'top'}
              content={
                <Box sx={{ padding: theme.spacing(2), ...theme.vaTypography.label.l.medium }}>
                  {entityName}
                </Box>
              }
              enableDuringChat
            >
              <Typography
                sx={{
                  ...theme.vaTypography.label.l.xlarge,
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {entityName}
              </Typography>
            </CIDTooltip>
          ) : (
            entityName || <NoData />
          )}
        </TableCell>
        <TableCell
          sx={{
            paddingLeft: `${theme.spacing(1.1)} !important`,
          }}
        >
          {plannedComms ? <Typography variant="body1">{plannedComms}</Typography> : <NoData />}
        </TableCell>
        <TableCell
          sx={{
            paddingLeft: `${theme.spacing(1.1)} !important`,
          }}
        >
          {actualComms ? <Typography variant="body1">{actualComms}</Typography> : <NoData />}
        </TableCell>
        <TableCell
          sx={{
            paddingLeft: `${theme.spacing(1.1)} !important`,
          }}
        >
          {unmitigatedComms ? (
            <>
              <Typography variant="body1">
                {unmitigatedComms ? Math.round(Number(unmitigatedComms)) : 0}%
              </Typography>
              <BorderLinearProgress
                variant="determinate"
                value={Number(unmitigatedComms)}
                sx={{ mr: theme.spacing(2) }}
              />
            </>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={{
            paddingLeft: `${theme.spacing(1.3)} !important`,
          }}
        >
          {mostUsedChannel ? (
            <Box>
              <Typography variant="body1" align="left">
                {mostUsedChannel}
              </Typography>
              <Typography variant="body1" align="left">
                ({numberofCommsChannel})
              </Typography>
            </Box>
          ) : (
            <NoData />
          )}
        </TableCell>
      </TableRow>
    );
  }
);

CommunicationProgramProjectRow.displayName = 'CommunicationProgramProjectRow';
