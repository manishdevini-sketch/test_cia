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
  getMaxCharLimit,
  NoData,
  TableRowStyle,
} from '@/app/(global)/insights-dashboard/chat/components/table/commonTableUtil';

import { currentMonthsAndNextFourMonthNumbers } from 'src/utils/generateMonthDates';

// type
import { CommsStakeholder } from 'src/@types/chat/commsStakeholders';

interface Props {
  commsStakeholder: CommsStakeholder;
  stakeholderGroupName: string;
}

export const CommsStakeholderTableRow = React.forwardRef<HTMLTableRowElement, Props>(
  ({ commsStakeholder, stakeholderGroupName }, ref) => {
    const { projectName, plannedMonth } = commsStakeholder;

    const theme = useTheme();
    const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

    const MAX_CHARACTER_LIMIT = getMaxCharLimit(isXLUp);
    const montharray = currentMonthsAndNextFourMonthNumbers;

    return (
      <TableRow key={projectName} sx={TableRowStyle} ref={ref}>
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
          {projectName && projectName.length > MAX_CHARACTER_LIMIT ? (
            <CIDTooltip
              placement={'top'}
              content={
                <Box sx={{ padding: theme.spacing(2), ...theme.vaTypography.label.l.medium }}>
                  {projectName}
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
                {projectName}
              </Typography>
            </CIDTooltip>
          ) : (
            projectName || <NoData />
          )}
        </TableCell>
        {montharray?.map((month) => {
          const monthNumber = parseInt(month, 10);
          const monthData = plannedMonth?.find((data) => Number(data.month) === monthNumber);
          return monthData ? (
            <TableCell
              key={month}
              sx={{
                paddingLeft: `${theme.spacing(1.1)} !important`,
              }}
            >
              <Stack spacing={1}>
                <Typography variant="body1">{monthData.noOfCommunication}</Typography>
              </Stack>
            </TableCell>
          ) : (
            <TableCell
              key={month}
              sx={{
                paddingLeft: `${theme.spacing(1.1)} !important`,
              }}
            >
              <NoData />
            </TableCell>
          );
        })}
      </TableRow>
    );
  }
);

CommsStakeholderTableRow.displayName = 'CommsStakeholderTableRow';
