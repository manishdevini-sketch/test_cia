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
  PillComparison,
  TableRowStyle,
} from '@/app/(global)/insights-dashboard/chat/components/table/commonTableUtil';

// type
import { IEntityRiskChat } from 'src/@types/chat/programRisk';

interface Props {
  program: IEntityRiskChat;
}

export const ProgramProjectTableRow = React.forwardRef<HTMLTableRowElement, Props>(
  ({ program }, ref) => {
    const {
      id,
      name,
      riskProfile,
      businessImpactRisk,
      averageAnticipatedPerception,
      unmitigatedChangeImpacts,
      totalPercentOfChangeImpacts,
      totalNumOfChangeImpacts,
      totalNumOfChangeImpactsEnterprise,
      riskProfileTrend,
    } = program;

    const theme = useTheme();
    const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

    const MAX_CHARACTER_LIMIT = getMaxCharLimit(isXLUp);

    return (
      <TableRow
        key={id}
        sx={{
          '&:last-of-type': {
            paddingRight: '24px',
          },
          backgroundColor: theme.newPalette.surface[97],
          ...TableRowStyle,
        }}
        ref={ref}
      >
        <TableCell
          sx={{
            ...theme.vaTypography.label.l.xlarge,
            color: theme.newPalette.texts[20],
            backgroundColor: theme.newPalette.surface[97],
            position: 'sticky',
            left: 0,
            overflowWrap: 'anywhere',
            zIndex: 1,
            fontWeight: theme.vaTypography.fontWeightMedium,
            // Override style from commonTableUtils for first col
            '&.MuiTableCell-root': {
              [theme.breakpoints.up('xl')]: {
                fontSize: '18px',
                lineHeight: '26px',
              },
              [theme.breakpoints.down('lg')]: {
                fontSize: '16px',
                lineHeight: '18px',
              },
              '&:first-of-type ': {
                paddingLeft: '24px',
                paddingRight: '8px',
              },
            },
          }}
        >
          {name.length > MAX_CHARACTER_LIMIT ? (
            <CIDTooltip
              placement={'top'}
              content={
                <Box sx={{ padding: theme.spacing(2), ...theme.vaTypography.label.l.medium }}>
                  {name}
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
                {name}
              </Typography>
            </CIDTooltip>
          ) : (
            name || <NoData />
          )}
        </TableCell>
        <TableCell
          sx={{
            paddingX: theme.spacing(2),
          }}
        >
          {riskProfile?.score && riskProfile?.category ? (
            <PillComparison label={riskProfile.category} trend={riskProfileTrend} />
          ) : (
            <Typography
              sx={{
                color: theme.newPalette.neutrals[60],
                ...theme.vaTypography.label.m.regular,
              }}
            >
              No data
            </Typography>
          )}
        </TableCell>
        <TableCell
          sx={{
            paddingX: theme.spacing(1.2),
            color: theme.newPalette.texts[20],
            [theme.breakpoints.up('xl')]: {
              fontSize: '16px',
              lineHeight: '24px',
            },
            [theme.breakpoints.down('lg')]: {
              fontSize: '14px',
              lineHeight: '20px',
            },
          }}
        >
          {businessImpactRisk || <NoData />}
        </TableCell>
        <TableCell
          sx={{
            paddingX: theme.spacing(1.2),
            color: theme.newPalette.texts[20],
            [theme.breakpoints.up('xl')]: {
              fontSize: '16px',
              lineHeight: '24px',
            },
            [theme.breakpoints.down('lg')]: {
              fontSize: '14px',
              lineHeight: '20px',
            },
          }}
        >
          {averageAnticipatedPerception || <NoData />}
        </TableCell>
        <TableCell
          sx={{
            paddingX: theme.spacing(1.2),
            color: theme.newPalette.texts[20],
            [theme.breakpoints.up('xl')]: {
              fontSize: '16px',
              lineHeight: '24px',
            },
            [theme.breakpoints.down('lg')]: {
              fontSize: '14px',
              lineHeight: '20px',
            },
          }}
        >
          {unmitigatedChangeImpacts !== undefined && unmitigatedChangeImpacts !== null ? (
            <>
              {`${Math.round(unmitigatedChangeImpacts)}%`}
              <BorderLinearProgress
                variant="determinate"
                value={unmitigatedChangeImpacts}
                sx={{ mr: theme.spacing(2) }}
              />
            </>
          ) : (
            <NoData />
          )}
        </TableCell>
        <TableCell
          sx={{
            paddingX: theme.spacing(1.2),
            [theme.breakpoints.up('xl')]: {
              fontSize: '16px',
              lineHeight: '24px',
            },
            [theme.breakpoints.down('lg')]: {
              fontSize: '14px',
              lineHeight: '20px',
            },
          }}
        >
          {totalNumOfChangeImpactsEnterprise !== undefined &&
          totalNumOfChangeImpactsEnterprise !== null ? (
            <Stack flexDirection={'column'}>
              <Typography sx={{ color: theme.newPalette.texts[20] }}>
                {totalPercentOfChangeImpacts ? Math.round(totalPercentOfChangeImpacts) : 0}%
              </Typography>
              <Typography sx={{ color: theme.newPalette.texts[35] }}>
                {`(${totalNumOfChangeImpacts || 0} out of ${totalNumOfChangeImpactsEnterprise})`}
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

ProgramProjectTableRow.displayName = 'ProgramProjectTableRow';
