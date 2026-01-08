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
  PillComparison,
  TableRowStyle,
} from '@/app/(global)/insights-dashboard/chat/components/table/commonTableUtil';

// types
import { StakeholderComparison } from 'src/@types/chat/stakeholderComparison';

interface Props {
  stg: StakeholderComparison;
}

export const StakeholderTableRow = React.forwardRef<HTMLTableRowElement, Props>(({ stg }, ref) => {
  const {
    id,
    title,
    priorityLevel,
    numberOfEmployees,
    changeIntensity,
    influence,
    unmitigatedChangeImpacts,
    changeImpactOverall,
  } = stg;

  const theme = useTheme();
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const MAX_CHARACTER_LIMIT = getMaxCharLimit(isXLUp);

  return (
    <TableRow key={id} sx={TableRowStyle} ref={ref}>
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
        {title.length > MAX_CHARACTER_LIMIT ? (
          <CIDTooltip
            placement={'top'}
            content={
              <Box sx={{ padding: theme.spacing(2), ...theme.vaTypography.label.l.medium }}>
                {title}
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
              {title}
            </Typography>
          </CIDTooltip>
        ) : (
          title || (
            <Typography
              sx={{
                color: theme.newPalette.neutrals[60],
                ...theme.vaTypography.label.m.regular,
              }}
            >
              No data
            </Typography>
          )
        )}
      </TableCell>
      <TableCell
        sx={{
          paddingLeft: `${theme.spacing(1.2)} !important`,
        }}
      >
        {priorityLevel ? (
          <PillComparison label={priorityLevel} sx={{ marginLeft: 0 }} />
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
          paddingLeft: `${theme.spacing(1.2)} !important`,
        }}
      >
        {numberOfEmployees || (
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
          paddingLeft: `${theme.spacing(1.3)} !important`,
        }}
      >
        {changeIntensity || (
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
          paddingLeft: `${theme.spacing(1.3)} !important`,
        }}
      >
        {influence || (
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
    </TableRow>
  );
});

StakeholderTableRow.displayName = 'StakeholderTableRow';

// TODO: Temporarily remove this logic for the column [Change impacts without communications] until further specifications and clarification are provided.

{
  /* <TableCell
        sx={{
          paddingLeft: `${theme.spacing(1.2)} !important`,
        }}
      > */
  /* {unmitigatedChangeImpacts ? (
          <>
            <Typography sx={{ ...theme.vaTypography.label.m.regular }}>
              {`${Math.min(100, Math.round((Number(unmitigatedChangeImpacts) / Number(changeImpactOverall)) * 100))}% (${unmitigatedChangeImpacts} out of ${changeImpactOverall})`}
            </Typography>
            <BorderLinearProgress
              variant="determinate"
              value={Math.min(
                100,
                (Number(unmitigatedChangeImpacts) / Number(changeImpactOverall)) * 100
              )}
              sx={{ mr: theme.spacing(1) }}
            />
          </>
        ) : (
          <NoData />
        )} */
  /* </TableCell> */
}
