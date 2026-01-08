/* eslint-disable react/no-array-index-key */
// react
import React, { useEffect, useRef, useState } from 'react';

// mui
import {
  Box,
  Divider,
  Stack,
  styled,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// hooks
import { useCurrentBreakpoint } from 'src/hooks/useCurrentBreakpoint';
import useTableMods from 'src/hooks/useTableMods';

// components
import { ComparisonTableHead } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTableHead';
import { ProgramProjectTableRow } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTableRow/ProgramProjectTableRow';
import { OutlinedButton } from '@/stories/components/Button';

// constant
import {
  ComparisionFieldCommsStakeholder,
  ComparisonFieldCommunication,
  ComparisonFieldProgramProject,
  ComparisonFieldStakeholder,
  months,
  TABLE_HEADER_COLUMNS_COMMSSTAKEHOLDER,
  TABLE_HEADER_COLUMNS_COMMUNICATION,
  TABLE_HEADER_COLUMNS_COMMUNICATION_PROGRAM,
  TABLE_HEADER_COLUMNS_COMMUNICATION_PROJECT,
  TABLE_HEADER_COLUMNS_PROGRAM,
  TABLE_HEADER_COLUMNS_PROJECT,
  TABLE_HEADER_COLUMNS_STAKEHOLDER,
} from 'src/constants/insightsDashboard';

// common table util
import {
  getCommsStakeholderFieldWidth,
  getCommsStakeholderMaxWidth,
  getCommunicationFieldWidth,
  getCommunicationMaxWidth,
  getCommunicationProgramFieldWidth,
  getCommunicationProgramMaxWidth,
  getProgramProjectFieldWidth,
  getProgramProjectMaxWidth,
  getStakeholderFieldWidth,
  getStakeholderMaxWidth,
} from '@/app/(global)/insights-dashboard/chat/components/table/commonTableUtil';
import { CommsStakeholderTableRow } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTableRow/CommsStakeholderTableRow';
import { CommunicationProgramProjectRow } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTableRow/Communication/CommunicationProgramProjectRow';
import { StakeholderTableRow } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTableRow/StakeholderTableRow';
import { CommunicationTableRow } from 'src/app/(global)/insights-dashboard/chat/components/table/ComparisonTableRow/CommunicationTableRow';

// utils
import { sortAndFilterStringData } from 'src/utils/sortAndFilterStringData';

const TableHeaderComponent = ({
  isStakeholder,
  isProgram,
  isProject,
  isCommunication,
  isCommsStakeholder,
  isCommunicationProgram,
  isCommunicationProject,
  handleSort,
  sortOrder,
  sortKey,
  isHidden = false,
}) => {
  const headerColumns = isStakeholder
    ? TABLE_HEADER_COLUMNS_STAKEHOLDER
    : isProgram
      ? TABLE_HEADER_COLUMNS_PROGRAM
      : isCommunication
        ? TABLE_HEADER_COLUMNS_COMMUNICATION
        : isCommsStakeholder
          ? TABLE_HEADER_COLUMNS_COMMSSTAKEHOLDER
          : isCommunicationProgram
            ? TABLE_HEADER_COLUMNS_COMMUNICATION_PROGRAM
            : isCommunicationProject
              ? TABLE_HEADER_COLUMNS_COMMUNICATION_PROJECT
              : TABLE_HEADER_COLUMNS_PROJECT;

  const currentBreakpoint = useCurrentBreakpoint();

  return (
    <TableHead>
      <TableRow sx={{ visibility: isHidden ? 'hidden' : 'visible' }}>
        {headerColumns.map((col) => (
          <ComparisonTableHead
            key={col.field}
            label={col.label}
            field={col.field}
            handleSort={handleSort}
            sortOrder={sortOrder}
            sortKey={sortKey}
            isHidden={isHidden}
            getFieldWidth={
              isStakeholder
                ? getStakeholderFieldWidth
                : isProgram || isProject
                  ? getProgramProjectFieldWidth
                  : isCommunication
                    ? getCommunicationFieldWidth
                    : isCommunicationProgram || isCommunicationProject
                      ? getCommunicationProgramFieldWidth
                      : isCommsStakeholder
                        ? getCommsStakeholderFieldWidth
                        : getProgramProjectFieldWidth
            }
            getMaxWidth={(field) =>
              isStakeholder
                ? getStakeholderMaxWidth(field, currentBreakpoint)
                : isProgram || isProject
                  ? getProgramProjectMaxWidth(field, currentBreakpoint)
                  : isCommunication
                    ? getCommunicationMaxWidth(field, currentBreakpoint)
                    : isCommunicationProgram || isCommunicationProject
                      ? getCommunicationProgramMaxWidth(field)
                      : isCommsStakeholder
                        ? getCommsStakeholderMaxWidth(field, currentBreakpoint)
                        : getProgramProjectMaxWidth(field, currentBreakpoint)
            }
          />
        ))}
      </TableRow>
    </TableHead>
  );
};

interface TableBodyComponentProps {
  isProgram?: boolean;
  isProject?: boolean;
  isStakeholder?: boolean;
  isCommunication?: boolean;
  isCommsStakeholder?: boolean;
  isCommunicationProject?: boolean;
  isCommunicationProgram?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
}
const TableBodyComponent = React.forwardRef<HTMLTableRowElement, TableBodyComponentProps>(
  (
    {
      isProgram,
      isProject,
      isStakeholder,
      isCommunication,
      isCommsStakeholder,
      isCommunicationProject,
      isCommunicationProgram,
      data,
    },
    ref
  ) => (
    <TableBody>
      {isStakeholder
        ? data.map((stg, index) => (
            <StakeholderTableRow
              key={`stakeholder-${stg.title}`}
              ref={index === data.length - 1 ? ref : null}
              stg={stg}
            />
          ))
        : isProgram || isProject
          ? data.map((program, index) => (
              <ProgramProjectTableRow
                key={`program-${program.id}`}
                ref={index === data.length - 1 ? ref : null}
                program={program}
              />
            ))
          : isCommunication
            ? data.map((communication, index) => (
                <CommunicationTableRow
                  key={`communication-${index}`}
                  ref={index === data.length - 1 ? ref : null}
                  communication={communication}
                />
              ))
            : isCommsStakeholder
              ? data.map((commsStakeholder, index) => (
                  <CommsStakeholderTableRow
                    key={`comms-stakeholder-${index}`}
                    ref={index === data.length - 1 ? ref : null}
                    commsStakeholder={commsStakeholder}
                    stakeholderGroupName={commsStakeholder.stakeholderGroupName}
                  />
                ))
              : isCommunicationProgram || isCommunicationProject
                ? data.map((communication, index) => (
                    <CommunicationProgramProjectRow
                      key={`communication-${index}`}
                      ref={index === data.length - 1 ? ref : null}
                      communication={communication}
                    />
                  ))
                : null}
    </TableBody>
  )
);

TableBodyComponent.displayName = 'TableBodyComponent';

const shadowLineStyle = {
  position: 'absolute',
  top: 'calc(50% - 7px)', // Adjusted to be relative to the center of the table
  width: 10,
  height: 'calc(100% - 14px)', // Adjusted to ensure it does not exceed the table's height
  maxHeight: '100%',
  background: 'linear-gradient(270deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 100%)',
  zIndex: 3,
};

const StyledBox = styled(Box)(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.spacing(2),
  border: `${theme.newPalette.surface[82]} 1px solid`,
  padding: theme.spacing(4.375, 3.5, 4.375, 5.375),
  boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
  marginTop: theme.spacing(4),
}));

// Set left position for the border shadow based on the breakpoint
const setBorderPosition = (
  isStakeholder: boolean,
  currentBreakpoint: string,
  isCommunication: boolean,
  isCommsStakeholder: boolean,
  isCommunicationProgram: boolean,
  isCommunicationProject: boolean
) => {
  if (isStakeholder) {
    return currentBreakpoint === 'lg' ? '27%' : currentBreakpoint === 'md' ? '37%' : '36%';
  }
  if (isCommunication) {
    return currentBreakpoint === 'xl'
      ? 213
      : currentBreakpoint === 'lg'
        ? 213
        : currentBreakpoint === 'md'
          ? 214
          : 132;
  }
  if (isCommsStakeholder) {
    return currentBreakpoint === 'xl'
      ? 160
      : currentBreakpoint === 'lg'
        ? '23%'
        : currentBreakpoint === 'md'
          ? '29%'
          : 132;
  }
  if (isCommunicationProject) {
    return currentBreakpoint === 'xl'
      ? 250
      : currentBreakpoint === 'lg'
        ? '17%'
        : currentBreakpoint === 'md'
          ? '23%'
          : 'auto';
  }
  if (isCommunicationProgram || (isCommunicationProject && !isCommunicationProject)) {
    return currentBreakpoint === 'lg' ? '17%' : currentBreakpoint === 'md' ? '22%' : 280;
  }

  return currentBreakpoint === 'xl'
    ? 250
    : currentBreakpoint === 'lg'
      ? '35%'
      : currentBreakpoint === 'md'
        ? '40%'
        : '20%';
};

export const ComparisonTable = ({
  comparison,
  isProgram,
  isProject,
  isStakeholder,
  isCommunication,
  programName,
  isCommunicationProgram,
  isCommunicationProject,
  isCommsStakeholder,
  scrollContainerRef,
  paramsFe,
  accessDimension,
}) => {
  const theme = useTheme();
  const tableRef = useRef<HTMLTableElement>(null);
  const stickyHeaderRef = useRef<HTMLTableElement>(null);
  const lastRowRef = useRef<HTMLTableRowElement>(null);
  let itemName = '';
  if (isStakeholder) {
    itemName = 'stakeholders';
  } else if (isCommsStakeholder) itemName = 'projects';
  else if (
    isProgram ||
    (isCommunication &&
      (accessDimension === 'ENTERPRISE' || paramsFe?.accessDimension === 'ENTERPRISE'))
  ) {
    itemName = 'programs';
  } else if (isCommunication) {
    itemName = 'communications';
  } else if (isCommunicationProject) {
    itemName = 'stakeholders';
  } else {
    itemName = 'projects';
  }

  let footerText = 'results';
  if (paramsFe.queryCategory == 'COMMUNICATIONS') {
    footerText = itemName;
  }
  const [leftScrollEnd, setLeftScrollEnd] = useState<boolean>(true);
  const [rightScrollEnd, setRightScrollEnd] = useState<boolean>(false);
  const [hideHeader, setHideHeader] = useState(true);
  const currentBreakpoint = useCurrentBreakpoint();
  const communicationProgramLength =
    (isCommunicationProgram || isCommunicationProject) && Array.isArray(comparison)
      ? comparison.reduce(
          (acc, item) =>
            acc + (Array.isArray(item.thisMonthTopComms) ? item.thisMonthTopComms.length : 0),
          0
        )
      : 0;

  const commsStakeholderLength =
    isCommsStakeholder && Array.isArray(comparison)
      ? comparison.reduce(
          (acc, item) =>
            acc +
            (Array.isArray(item.plannedCommunicationForStakeholders)
              ? item.plannedCommunicationForStakeholders.length
              : 0),
          0
        )
      : 0;
  const currentMonth = months[0];
  const getTableType = () =>
    isStakeholder
      ? 'stakeholder'
      : isCommunication
        ? 'communication'
        : isCommsStakeholder
          ? 'commsStakeholder'
          : isCommunicationProgram || isCommunicationProject
            ? 'commsProgramORProject'
            : 'Default';

  const sortedTitle = isStakeholder ? sortAndFilterStringData(comparison, 'title') : comparison;
  const { data, handleSize, size, rowLimit, handleSort, sortOrder, sortKey, stakeholderGroupName } =
    useTableMods(
      sortedTitle,
      isStakeholder,
      isStakeholder
        ? ComparisonFieldStakeholder.priority
        : isCommunication
          ? ComparisonFieldCommunication.plannedCommsThisMonth
          : isCommsStakeholder
            ? ComparisionFieldCommsStakeholder[currentMonth]
            : isCommunicationProgram || isCommunicationProject
              ? ComparisonFieldCommunication.plannedCommsThisMonth
              : ComparisonFieldProgramProject.riskProfile,
      isCommunication || isCommunicationProgram || isCommunicationProject ? 'desc' : 'asc',
      5,
      getTableType()
    );

  const [showAll, setShowAll] = useState(false);

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'));
  const isMDown = useMediaQuery(theme.breakpoints.down('lg'));
  const isMdUp = useMediaQuery(theme.breakpoints.up('xs'));

  const isLg = useMediaQuery(theme.breakpoints.only('lg'));

  let scrollThreshold;

  // Control visibility of the shadow line based on the breakpoint
  if (itemName === 'programs') {
    scrollThreshold = isLg ? 205 : 413;
  } else if (itemName === 'stakeholders') {
    scrollThreshold = isLg ? 198 : 319;
  } else if (itemName === 'communications') {
    scrollThreshold = isLg ? 215 : 320;
  } else if (itemName === 'projects') {
    scrollThreshold = isLg ? 215 : 320;
  }

  useEffect(() => {
    const sizes = showAll
      ? isCommunicationProgram || isCommunicationProject
        ? communicationProgramLength
        : isCommsStakeholder
          ? commsStakeholderLength
          : comparison.length
      : rowLimit;
    handleSize(sizes);
  }, [
    showAll,
    isCommunicationProgram,
    communicationProgramLength,
    isCommsStakeholder,
    commsStakeholderLength,
    isCommunicationProject,
    comparison.length,
    rowLimit,
  ]);

  let rootMarginvalue;

  if (isXLUp) {
    rootMarginvalue = '900px 0px -950px 0px';
  } else if (isLgUp) {
    rootMarginvalue = '600px 0px -670px 0px';
  } else if (isMdUp) {
    rootMarginvalue = '500px 0px -450px 0px';
  }

  useEffect(() => {
    if (!tableRef.current || !scrollContainerRef.current || !stickyHeaderRef.current) return;

    // Function to get the second-to-last row
    const getSecondToLastRow = tableRef.current.querySelector('tbody tr:nth-last-child(2)');
    const scrollContainerRect = scrollContainerRef.current;

    // Create an IntersectionObserver for less than or equal to 5 rows
    const observerForFiveOrLess = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHideHeader(false);
        } else {
          setHideHeader(true);
        }
      },
      { root: scrollContainerRect, rootMargin: '0px 0px 400px 0px', threshold: 0 }
    );

    // Create an IntersectionObserver for more than 5 rows
    const observerForMoreThanFive = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHideHeader(true);
        } else {
          setHideHeader(false);
        }
      },
      { root: scrollContainerRect, rootMargin: rootMarginvalue, threshold: 0 }
    );

    // Function to observe the second-to-last row for both observers
    const observeSecondToLastRow = (observer) => {
      const secondToLastRow = getSecondToLastRow;
      if (secondToLastRow) {
        observer.observe(secondToLastRow);
      }
    };

    if (data.length === 1) {
      setHideHeader(false);
      return;
    }

    // Based on the number of rows, observe with the appropriate observer
    if (data.length <= rowLimit) {
      observeSecondToLastRow(observerForFiveOrLess); // Use the observer for 5 or fewer rows
    } else {
      observeSecondToLastRow(observerForMoreThanFive); // Use the observer for more than 5 rows
    }

    // eslint-disable-next-line consistent-return
    return () => {
      observerForFiveOrLess.disconnect();
      observerForMoreThanFive.disconnect();
    };
  }, [data, rootMarginvalue]);

  const handleShowMore = () => {
    setShowAll(!showAll);
  };
  const dataLength =
    isCommunicationProgram || isCommunicationProject
      ? communicationProgramLength
      : isCommsStakeholder
        ? commsStakeholderLength
        : comparison.length;

  const displayedCount = rowLimit < dataLength ? size : dataLength;

  // Singular-Plural Fix
  let formattedFooterText = footerText;
  if (dataLength === 1) {
    formattedFooterText = footerText.replace(/s$/, ''); // Remove 's' for singular
  } else if (!footerText.endsWith('s')) {
    formattedFooterText = `${footerText}s`; // Ensure 's' for plural
  }

  // Updating the sticky header to sync the scroll event
  const handleScroll = (event) => {
    if (stickyHeaderRef.current && tableRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = event.target;
      const isAtExtremeRight = scrollLeft >= scrollWidth - clientWidth - 1;

      stickyHeaderRef.current.scrollLeft = scrollLeft;
      setLeftScrollEnd(scrollLeft === 0);
      setRightScrollEnd(isAtExtremeRight);
    }
  };

  const commonTableHeadProps = {
    handleSort,
    sortOrder,
    sortKey,
    isStakeholder,
    isProgram,
    isProject,
    isCommsStakeholder,
    isCommunication,
    isCommunicationProgram,
    isCommunicationProject,
  };

  const isEmptyParams = (params) =>
    params && typeof params === 'object' && Object.keys(params).length === 0;

  const [showScroll, setShowScroll] = useState(false);
  useEffect(() => {
    function updateState() {
      const el = tableRef?.current;
      if (el !== undefined || el !== null)
        if (el) {
          const styling = el?.parentElement?.parentElement
            ? window.getComputedStyle(el.parentElement.parentElement).padding
            : 0;
          const paddingLeft = styling ? parseInt(styling.split(' ')[3], 10) : 0;
          const paddingRight = styling ? parseInt(styling.split(' ')[1], 10) : 0;

          setShowScroll(
            el.scrollWidth > el.getBoundingClientRect().width + 1 + paddingLeft + paddingRight
          );
        }
    }

    updateState();

    window.addEventListener('resize', updateState);
    return () => window.removeEventListener('resize', updateState);
  }, []);

  return comparison.length > 0 ? (
    <StyledBox>
      <Typography
        sx={{
          mt: 0,
          mb: isXLUp ? theme.spacing(2) : theme.spacing(1.5),
          ...theme.newTypography.label.medium.xl,
          fontWeight: theme.vaTypography.fontWeightMedium,
          color: theme.newPalette.texts[20],
          [theme.breakpoints.up('xl')]: {
            fontSize: '28px',
            lineHeight: '38px',
          },
          [theme.breakpoints.down('lg')]: {
            fontSize: '26px',
            lineHeight: '36px',
          },
        }}
      >
        {isStakeholder
          ? 'Stakeholder Prioritization'
          : isProgram
            ? `Program comparison`
            : isCommunication
              ? 'Communications by program across the enterprise'
              : isCommsStakeholder
                ? `Planned Communications by Project for ${stakeholderGroupName}`
                : isCommunicationProgram
                  ? `Projects receiving the most communications from the ${programName} program`
                  : isCommunicationProject
                    ? `Stakeholders receiving the most communications from the ${programName} project`
                    : // : isEmptyParams(paramsFe) || accessDimension === 'PROGRAM'
                      //   ? `Project comparison for the ${programName} program`
                      `Project comparison`}
      </Typography>

      <Box
        position={'relative'}
        sx={{
          color: theme.newPalette.texts[35],
          fontSize: '16px',
          lineHeight: '24px',
        }}
      >
        {!rightScrollEnd && !leftScrollEnd && showScroll && (
          <>
            <Box
              sx={{
                ...shadowLineStyle,
                right: 0,
                transform: 'translateY(-50%) rotate(180deg)',
              }}
            />
            <Box
              sx={{
                ...shadowLineStyle,
                left: setBorderPosition(
                  isStakeholder,
                  currentBreakpoint,
                  isCommunication,
                  isCommsStakeholder,
                  isCommunicationProgram,
                  isCommunicationProject
                ) as number,
                transform: 'translateY(-50%)',
              }}
            />
          </>
        )}
        {leftScrollEnd && showScroll && (
          <Box
            sx={{
              ...shadowLineStyle,
              right: 0,
              transform: 'translateY(-50%) rotate(180deg)',
            }}
          />
        )}

        {rightScrollEnd && showScroll && (
          <Box
            sx={{
              ...shadowLineStyle,
              left: setBorderPosition(
                isStakeholder,
                currentBreakpoint,
                isCommunication,
                isCommsStakeholder,
                isCommunicationProgram,
                isCommunicationProject
              ) as number,
              transform: 'translateY(-50%)',
            }}
          />
        )}

        <Box
          ref={stickyHeaderRef}
          sx={
            !hideHeader
              ? data.length === 1
                ? { position: 'relative', top: 0, zIndex: 2, overflowX: 'hidden' }
                : { position: 'sticky', top: -98, zIndex: 2, overflowX: 'hidden' }
              : { display: 'none', overflowX: 'hidden', visibility: 'hidden' }
          }
        >
          <Table
            sx={{
              backgroundColor: theme.newPalette.common.white,
              height: 60,
              minWidth: !isMDown ? 'auto' : '1070px',
            }}
          >
            <TableHeaderComponent {...commonTableHeadProps} />
          </Table>
        </Box>
        <TableContainer
          ref={tableRef}
          sx={{
            position: 'relative',
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
              height: 10,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: theme.newPalette.neutrals[50],
              borderRadius: 4,
            },
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
          onScroll={handleScroll}
        >
          <Table
            tabIndex={0}
            sx={{
              borderCollapse: 'separate',
              borderSpacing: theme.spacing(0, isXLUp ? 2 : 1.5),
              minWidth: !isMDown ? 'auto' : '1070px',
              marginTop: theme.spacing(-4.75),
              '&:focus': {
                outline: 'none',
              },
            }}
          >
            {/* This invisible table head is needed to keep the table cell positions aligned with the table head */}
            <TableHeaderComponent {...commonTableHeadProps} isHidden />
            <TableBodyComponent
              data={data}
              isProgram={isProgram}
              isProject={isProject}
              isStakeholder={isStakeholder}
              isCommunication={isCommunication}
              isCommsStakeholder={isCommsStakeholder}
              isCommunicationProgram={isCommunicationProgram}
              isCommunicationProject={isCommunicationProject}
              ref={lastRowRef}
            />
          </Table>
        </TableContainer>
      </Box>
      <Divider
        sx={{ margin: theme.spacing(2, 0, 0), backgroundColor: theme.newPalette.surface[82] }}
      />

      {/* Showing more/fewer rows button */}
      <Stack mt={4} flexDirection={'row'} justifyContent={'flex-end'} alignItems={'center'} gap={3}>
        <Typography
          sx={{
            [theme.breakpoints.up('xl')]: {
              fontSize: '18px',
              lineHeight: '26px',
              color: theme.newPalette.texts[20],
            },
            [theme.breakpoints.down('lg')]: {
              fontSize: '16px',
              lineHeight: '18px',
              color: theme.newPalette.texts[20],
            },
            fontWeight: theme.vaTypography.fontWeightMedium,
            color: theme.newPalette.texts[20],
          }}
        >
          {`Showing ${displayedCount} of ${dataLength} ${formattedFooterText}`}
        </Typography>
        {rowLimit <
        (isCommunicationProgram || isCommunicationProject
          ? communicationProgramLength
          : isCommsStakeholder
            ? commsStakeholderLength
            : comparison.length) ? (
          <OutlinedButton onClick={handleShowMore} sx={{ fontSize: '18px', lineHeight: '21.6px' }}>
            {showAll ? `Show fewer ${itemName}` : `Show all ${itemName}`}
          </OutlinedButton>
        ) : null}
      </Stack>
    </StyledBox>
  ) : null;
};
