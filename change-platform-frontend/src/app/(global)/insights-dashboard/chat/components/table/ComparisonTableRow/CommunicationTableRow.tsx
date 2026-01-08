'use client';

// react
import React from 'react';

// mui
import {
  TableCell,
  TableRow,
  Typography,
  useTheme,
  Box,
  useMediaQuery,
  Stack,
} from '@mui/material';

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
import { CommunicationsComparison } from 'src/@types/chat/communicationComparison';

interface Props {
  communication: CommunicationsComparison;
}

export const CommunicationTableRow = React.forwardRef<HTMLTableRowElement, Props>(
  ({ communication }, ref) => {
    const { thisMonthComms, enterpriseCommsByProgram, totalNumOfCIWithoutComms } = communication;

    const theme = useTheme();
    const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));
    const isLgUp = useMediaQuery(theme.breakpoints.up('lg'));
    const isMDown = useMediaQuery(theme.breakpoints.down('lg'));

    const MAX_CHARACTER_LIMIT = getMaxCharLimit(isXLUp);

    const programData = enterpriseCommsByProgram?.[0];

    return (
      <TableRow key={programData?.programName} sx={TableRowStyle} ref={ref}>
        <TableCell
          sx={{
            ...theme.vaTypography.label.l.xlarge,
            backgroundColor: theme.newPalette.surface[97],
            position: 'sticky',
            left: 0,
            overflowWrap: 'anywhere',
            zIndex: 1,
            paddingRight: `${theme.spacing(1.25)} !important`,
          }}
        >
          {programData?.programName && programData.programName.length > MAX_CHARACTER_LIMIT ? (
            <CIDTooltip
              placement={'top'}
              content={
                <Box sx={{ padding: theme.spacing(2), ...theme.vaTypography.label.l.medium }}>
                  {programData.programName}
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
                {programData.programName}
              </Typography>
            </CIDTooltip>
          ) : (
            programData.programName || <NoData />
          )}
        </TableCell>
        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.2)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData.plannedCommsThisMonth ? (
            <Typography variant="body1" align="left">
              {programData.plannedCommsThisMonth}
            </Typography>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.2)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData.unmitigatedCIThismonth !== undefined &&
          programData.unmitigatedCIThismonth !== null ? (
            <Stack flexDirection={'column'}>
              <Typography sx={{ ...theme.vaTypography.label.m.regular }}>
                {programData.unmitigatedCIThismonth}%
              </Typography>
              <Box sx={{ position: 'relative' }}>
                <BorderLinearProgress
                  variant="determinate"
                  value={programData.unmitigatedCIThismonth}
                  sx={{ mr: theme.spacing(2) }}
                />
              </Box>
            </Stack>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.1)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData?.groupWithMostCommsThisMonth && programData.numOfCommsThisMonthGroup ? (
            <Stack flexDirection={'column'}>
              <Typography variant="body1" align="left">
                {`${programData.groupWithMostCommsThisMonth}`}
              </Typography>
              <Typography variant="body1" align="left">
                {`(${programData.numOfCommsThisMonthGroup || 0})`}
              </Typography>
            </Stack>
          ) : (
            <NoData />
          )}
        </TableCell>

        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.1)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData.PlannedCommsNextMonth ? (
            <Typography variant="body1" align="left">
              {programData.PlannedCommsNextMonth}
            </Typography>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.1)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData.unmitigatedCINextMonth !== undefined &&
          programData.unmitigatedCINextMonth !== null ? (
            <Stack flexDirection={'column'}>
              <Typography sx={{ ...theme.vaTypography.label.m.regular }}>
                {programData.unmitigatedCINextMonth}%
              </Typography>
              <BorderLinearProgress
                variant="determinate"
                value={programData.unmitigatedCINextMonth}
                sx={{ mr: theme.spacing(2) }}
              />
            </Stack>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={
            isXLUp
              ? { padding: `${theme.spacing(1.1)} !important` }
              : isLgUp
                ? { padding: `${theme.spacing(1)} !important` }
                : isMDown
                  ? { padding: `${theme.spacing(1)} !important` }
                  : { padding: `${theme.spacing(1)} !important` }
          }
        >
          {programData?.groupwithMostcommsNextMonth && programData?.numOfCommsNextMonthGroup ? (
            <Stack flexDirection={'column'}>
              <Typography variant="body1" align="left">
                {`${programData.groupwithMostcommsNextMonth}`}
              </Typography>
              <Typography variant="body1" align="left">
                {` (${programData.numOfCommsNextMonthGroup || 0})`}
              </Typography>
            </Stack>
          ) : (
            <NoData />
          )}
        </TableCell>
      </TableRow>
    );
  }
);
/* additional space for alignment */
CommunicationTableRow.displayName = 'CommunicationTableRow';
