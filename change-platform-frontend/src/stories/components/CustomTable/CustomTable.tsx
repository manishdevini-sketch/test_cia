'use client';

// lodash
import { isNull, isUndefined } from 'lodash';

// react
import {
  useRef,
  type ChangeEvent,
  type MouseEvent,
  useState,
  useEffect,
  CSSProperties,
  ReactNode,
  useMemo,
} from 'react';
import SimpleBar from 'simplebar-react';
import SimpleBarCore from 'simplebar-core';

// mui
import {
  Box,
  Button,
  Checkbox,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  SortDirection,
  Typography,
  SxProps,
  useTheme,
  styled,
  IconButton,
  alpha,
  ClickAwayListener,
} from '@mui/material';

// icons
import ArrowUpIcon from 'src/icons/arrowUpIcon';
import ArrowDownIcon from 'src/icons/arrowDownIcon';
import CheckboxCheckedIcon from 'src/icons/checkboxCheckedIcon';
import CheckboxIcon from 'src/icons/checkboxIcon';
import FilterAltIcon from '@mui/icons-material/FilterAlt';

// types
import { CommonItemProps, CommonStateProps } from 'src/@types/tableData';
import { initialCIColMinWidth } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-table)/TableStyles';
import { initialSGMinWidth } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/(stakeholder-table)/TableStyles';
import { specialAttributes, TableType } from 'src/constants/commonValues';
import { initialCommsColMinWidth } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-table)/TableStyles';

// components
import { CustomTablePagination } from 'src/stories/components/CustomTablePagination';
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';
import { Iconify } from 'src/stories/components/Iconify';

// utils
import { categoryMapping } from 'src/utils/categorySubcategoryMapping';

// filter
import { CustomTableCommsFilter } from 'src/stories/components/CustomTableCommsFilter/CustomTableCommsFilter';
import FolderSearchIcon from 'src/icons/folderSearch';

// statics
import { commsNoMathcMessage, multiSelectColumns } from 'src/_cmp_static';
import { ChangeImpactTableData, ProgramChangeImpactTableData } from 'src/validator/change-impacts';

interface CustomTableProps<ItemProps extends CommonItemProps, StateProps extends CommonStateProps> {
  count?: number;
  items?: ItemProps[];
  commsItems?: ItemProps[];
  tableEntireData?: ItemProps[];
  clearColumnFilter?: boolean;
  state: StateProps;
  onColumnFilterChange?: (e: boolean) => void;
  onDeselectOne?: (id: string) => void;
  onDeleteSelected?: () => void;
  onPageChange?: (event: MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
  onRowsPerPageChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelectOne?: (id: string) => void;
  onSortChange?: (sort: { sortBy: string; sortDir: SortDirection }) => void;
  sortBy: string;
  sortDir: SortDirection;
  page?: number;
  rowsPerPage?: number;
  selected?: string[];
  shouldBlur?: boolean;
  showEditButtons?: boolean;
  showAttributesInfo?: boolean;
  showPagination?: boolean;
  cellStyles?: CellStyleProps<ItemProps>;
  sx?: SxProps;
  handleOnRowClick?: (e, item: ItemProps) => void;
  showResultPerPage?: boolean;
  isDisabledDelete?: boolean;
  type?: TableType;
  isShowCheckbox?: boolean;
  filterColumn?: string[];
  handleFilterColumn?: (data: string[]) => void;
  filterData?: string[][];
  handleFilterData?: (data: string[][]) => void;
  searchedSelectionData?: ItemProps[];
  isSortingEnable?: boolean;
  isFilterEnable?: boolean;
  setDisableClearFilter?: (value: boolean) => void;
  setFilteredActiveColumns?: (value: string[]) => void;
  isPreferredSet?: boolean;
  isFreezeConfig?: boolean;
  setIsFreezeConfig?: (value: any) => void;
  columnWidthsConfig?: any;
  setColumnWidthsConfig?: (value: any) => void;
  defaultFilterColumnsAllValue?: string[][];
  CIData?: ProgramChangeImpactTableData[] | ChangeImpactTableData[];
  changeImpactState?: any;
}
interface TableRootProps {
  styled?: boolean;
  theme?: any;
}

const TableRoot = styled('div')<TableRootProps>(({ theme, styled }) => ({
  width: '100%',
  textAlign: 'center',
  border: 'none',
  fontSize: theme.newTypography.body.regular.s.fontSize,
  position: 'relative',
  tableLayout: 'fixed',
  th: {
    borderBottom: `1px solid ${theme.newPalette.neutrals[30]}`,
    lineHeight: theme.newTypography.body.regular.l.lineHeight,
    fontWeight: theme.newTypography.fontWeightMedium,
    height: theme.spacing(7.75),
    color: theme.newPalette.texts[35],
    overflowWrap: 'anywhere',
  },
  tr: {
    position: 'relative',
    borderBottom: '1px solid rgba(80,80,80,.3)',
  },
  td: {
    lineHeight: theme.newTypography.body.regular.l.lineHeight,
    height: theme.spacing(12.5),
    verticalAlign: 'middle',
    color: theme.newPalette.neutrals[30],
    whiteSpace: 'break-spaces',
    overflowWrap: 'anywhere',
    overflow: 'hidden',
  },
  '.MuiPaper-root': {
    borderRadius: '0px',
    boxShadow: 'none',
  },
  'tr:active': {
    backgroundColor: 'rgba(48,104,253,.1)',
  },
}));

const cellDefaultStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const StyledCheckbox = styled(Checkbox)(({ theme }) => ({
  borderRadius: 4.57,
  width: 36.57,
  height: 36.57,
  ':has(input:focus-visible)': theme.accessibility.focusVisible(),
}));

const StyledIcon = styled(Iconify)(({ theme }) => ({
  flexShrink: 0,
  width: theme.spacing(2.5),
  height: theme.spacing(2.5),
  color: theme.newPalette.texts[35],
  opacity: 0.5,
}));

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.body.regular.s,
}));

function CellText({ sx, children }) {
  return (
    <Box
      component={'span'}
      sx={{
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

export type CellStyleProps<ItemProps> = {
  [key in keyof ItemProps]?: {
    cellStyle: CSSProperties;
    format: (value: ItemProps[key]) => ReactNode;
    cellText?: CSSProperties;
  };
};

// isMultiSelectColumn to check if column is multiselect
const isMultiSelectColumn = (column: string) => multiSelectColumns.includes(column);

export const shortenToDisplayLen = (
  text: string | undefined | null,
  column: string | null,
  isSingleValue: boolean = false
) => {
  const maxLen =
    column === 'title' || column === 'stakeholder'
      ? 35
      : column === 'languages' || column === 'changeImpacts'
        ? 25
        : 27; // max number of characters in cell
  if (!text) {
    return '—';
  }
  const isTruncated = text.length > maxLen;
  if (isTruncated && (column === 'title' || column === 'stakeholder')) {
    return (
      <Tooltip title={text} placement="top-end" arrow size="small">
        <span>{text.slice(0, maxLen)}...</span>
      </Tooltip>
    );
  }
  let finalText;
  if (isTruncated && isMultiSelectColumn(String(column)) && !isSingleValue) {
    //   for MultiSelectColumn
    let accumulatedLength: number = 0;
    const firstSet: string[] = [];
    let secondSet: string[] = [];
    let isSecondSetAdded = false;
    // split text based on , and ;
    const parts = text.split(/[|]/);
    if (parts.length) {
      for (let i = 0; i < parts.length; i++) {
        if (accumulatedLength <= maxLen && !isSecondSetAdded) {
          if (parts[i] !== '') {
            // If adding the current string doesn't exceed the length limit, push it to firstArray
            firstSet.push(parts[i]);
            accumulatedLength += parts[i].length; // Update the total length
          }
        } else if (parts[i] !== '') {
          isSecondSetAdded = true;
          // If the current string would exceed the limit, push it to secondArray
          secondSet.push(parts[i]);
        }
      }
      finalText = firstSet.join('|').slice(0, maxLen);
      const truncatedParts = firstSet.join('|').slice(maxLen).split('|');
      if (truncatedParts?.length) {
        if (parts.some((part) => part.trim() === truncatedParts[0].trim()))
          secondSet.unshift(...truncatedParts);
        else secondSet.unshift(...truncatedParts.slice(1, truncatedParts.length));
      }
      if (firstSet.toString().length > maxLen) {
        finalText += '...';
      } else if (secondSet.length) {
        finalText += `... +${secondSet.length}`;
        secondSet = [];
      }
      if (secondSet.length) {
        finalText += ` +${secondSet.length}`;
      }
      finalText = finalText.trim().replace(/\|/g, ',');
    }
    // when MultiSelectColumn has single string which has no parts
    else if (!parts.length) {
      finalText = `${text.slice(0, maxLen)}...`.trim().replace(/\|/g, ',');
    }
    text = text.replace(/\|/g, ',');
  } else if (isTruncated && column !== 'title') {
    const parts = text.split(',');
    let accumulatedLength = 0;
    const firstSet: string[] = [];
    let secondSet: string[] = [];
    let isSecondSetAdded = false;

    for (let i = 0; i < parts.length; i++) {
      if (accumulatedLength <= maxLen && !isSecondSetAdded) {
        if (parts[i].trim() !== '') {
          firstSet.push(parts[i]);
          accumulatedLength += parts[i].length + 1; // Adding 1 for the comma separator
        }
      } else if (parts[i].trim() !== '') {
        isSecondSetAdded = true;
        secondSet.push(parts[i]);
      }
    }

    finalText = firstSet.join(',').slice(0, maxLen);
    const truncatedParts = firstSet.join(',').slice(maxLen).split(',');

    if (truncatedParts.length) {
      if (parts.some((part) => part.trim() === truncatedParts[0].trim())) {
        secondSet.unshift(...truncatedParts);
      } else {
        secondSet.unshift(...truncatedParts.slice(1));
      }
    }

    if (firstSet.join(',').length > maxLen) {
      finalText += '...';
    } else if (secondSet.length) {
      finalText += `... +${secondSet.length}`;
      secondSet = [];
    }

    if (secondSet.length) {
      finalText += ` +${secondSet.length}`;
    }

    finalText = finalText.trim();
  } else if (isMultiSelectColumn(String(column))) {
    finalText = text.trim().replace(/\|/g, ',');
  } else {
    finalText = text;
  }

  return isTruncated ? (
    <Tooltip title={text} placement="top-end" arrow size="small">
      <span>{finalText}</span>
    </Tooltip>
  ) : (
    finalText
  );
};

// Degree of impact text style
const DegreeImpactTextStyle = styled(Typography)(({ theme }) => ({
  fontSize: theme.newTypography.caption.medium.fontSize,
  lineHeight: theme.newTypography.caption.regular.lineHeight,
  fontWeight: theme.newTypography.fontWeightMedium,
  textAlign: 'left',
  color: theme.newPalette.neutrals[60],
  textDecorationSkipInk: 'none',
}));

// Column text style
const ColumnTextStyle = styled(Typography)(({ theme }) => ({
  lineHeight: theme.newTypography.caption.regular.lineHeight,
  fontSize: theme.newTypography.body.regular.s.fontSize,
  fontWeight: theme.newTypography.fontWeightMedium,
  textAlign: 'left',
  textDecoration: 'none',
  color: theme.newPalette.neutrals[20],
}));

// Subcategory text style
const DegreeImpactSubCategory = styled(Typography)(({ theme }) => ({
  fontSize: theme.newTypography.body.regular.s.fontSize,
  fontWeight: theme.newTypography.fontWeightRegular,
  lineHeight: theme.newTypography.caption.regular.lineHeight,
  textAlign: 'left',
  textDecoration: 'none',
  color: theme.newPalette.neutrals[20],
}));

const StyledCellDivider = styled(Stack)(({ theme }) => ({
  position: 'absolute',
  right: -20,
  top: 0,
  bottom: 0,
  width: theme.spacing(1.25),
  cursor: 'col-resize',
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const ResizeDivider = styled(Box)({
  height: '50%',
  opacity: 0.5,
  cursor: 'col-resize',
});

const colWidthsThreshold = {
  small: { min: 150, max: 300 },
  medium: { min: 190, max: 360 },
  large: { min: 450, max: 500 },
  xLarge: { min: 300, max: 600 },
};

export const CustomTable = <ItemProps extends CommonItemProps, StateProps extends CommonStateProps>(
  props: CustomTableProps<ItemProps, StateProps>
) => {
  const {
    count = 0,
    items: allItems = [],
    commsItems = [],
    tableEntireData = [],
    clearColumnFilter,
    onColumnFilterChange,
    state,
    onDeselectOne,
    onDeleteSelected,
    onPageChange = () => {},
    onRowsPerPageChange,
    onSelectOne,
    onSortChange,
    sortBy,
    sortDir,
    page = 0,
    rowsPerPage = 0,
    selected = [],
    shouldBlur = false,
    showEditButtons = true,
    showAttributesInfo = true,
    showPagination = true,
    cellStyles = undefined,
    sx,
    handleOnRowClick,
    showResultPerPage,
    isDisabledDelete = false,
    type,
    isShowCheckbox,
    filterColumn = [],
    handleFilterColumn = () => {},
    filterData = [],
    handleFilterData = (data: string[][]) => {},
    searchedSelectionData = [],
    isSortingEnable = false,
    isFilterEnable = false,
    setDisableClearFilter = (value: boolean) => {},
    setFilteredActiveColumns,
    isPreferredSet,
    isFreezeConfig,
    setIsFreezeConfig,
    columnWidthsConfig,
    setColumnWidthsConfig,
    defaultFilterColumnsAllValue,
    CIData,
    changeImpactState,
  } = props;

  const theme = useTheme();

  const scrollbarRef = useRef<SimpleBarCore | null>(null);
  const [items, setItems] = useState<ItemProps[]>(allItems);
  const [hoveredColumn, setHoveredColumn] = useState<string | null>(null);
  const [sortByColumn, setSortByColumn] = useState<string | null>(null);
  const [showValue, setShowValue] = useState(Math.min(items.length, rowsPerPage));
  const [hasMoreColumnsToScroll, setHasMoreColumnsToScroll] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [columns, setColumns] = useState(state.activeColumns);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [clicked, setClicked] = useState(false);
  const [selectedFilterColumn, setSelectedFilterColumn] = useState('');
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<string[][]>([]);
  const [isShowCheck] = useState(isShowCheckbox);
  const [trClickable, setTrClickable] = useState(true);

  useEffect(() => {
    if (defaultFilterColumnsAllValue && defaultFilterColumnsAllValue?.length > 0)
      setFilterColumnsAllValue(defaultFilterColumnsAllValue);
  }, [defaultFilterColumnsAllValue]);

  const filteredActiveColumns = useMemo(() => {
    setFilteredActiveColumns?.(columns);
    if (commsItems.length > 0) {
      return columns.filter((column) =>
        commsItems.some((item) => {
          if (specialAttributes.includes(column)) {
            return item[column] !== undefined && item[column] !== null;
          }
          return item[column] !== undefined || item[column] !== null;
        })
      );
    }
    // Return default columns if items are null or undefined
    return columns;
  }, [columns]);

  const DEFAULT_WIDTH = 190;

  useEffect(() => {
    setItems(allItems);
  }, [allItems]);

  useEffect(() => {
    if (isFilterEnable && clearColumnFilter === true) {
      setFilterColumnsAllValue([]);
      setSelectedFilterColumn('');
      handleFilterColumn([]);
      handleFilterData([]);
      setItems(allItems);
    }
  }, [clearColumnFilter]);

  const updateFilterValueIfRecordDeleted = (column, filteredList, filteredListWithPreviousData) => {
    const indexOfColumn = filterColumn.indexOf(column);
    const clonedArray1: string[][] = filterData.map((innerArray) => [...innerArray]);
    const clonedArray2: string[][] = filterColumnsAllValue.map((innerArray) => [...innerArray]);
    if (filteredList && filteredList.length) {
      if (indexOfColumn > -1) {
        clonedArray1[indexOfColumn] = filteredList;
        clonedArray2[indexOfColumn] = filteredListWithPreviousData;
      }
      handleFilterData(clonedArray1);
      setFilterColumnsAllValue(clonedArray2);
    } else if (indexOfColumn > -1) {
      const clonedArray0: string[] = filterColumn.map((col) => col);
      clonedArray0.splice(indexOfColumn, 1);
      clonedArray1.splice(indexOfColumn, 1);
      clonedArray2.splice(indexOfColumn, 1);
      handleFilterColumn(clonedArray0);
      handleFilterData(clonedArray1);
      setFilterColumnsAllValue(clonedArray2);
    }
  };
  useEffect(() => {
    if (filterColumn.length > 0) {
      setDisableClearFilter(false);
    } else {
      setDisableClearFilter(true);
    }
  }, [filterColumn, selectedFilterColumn]);

  const onToggle = (column: string) => {
    if (column === selectedFilterColumn || column === '') {
      setSelectedFilterColumn('');
      setTimeout(() => {
        setTrClickable(true);
      }, 400);
    } else {
      setSelectedFilterColumn(column);
      setTrClickable(false);
    }
  };

  function getNextSortDirection(newSortBy: string) {
    let newSortDir: SortDirection = sortDir ?? false;
    if (sortDir === false) {
      newSortDir = 'asc';
    } else if (sortDir === 'asc') {
      newSortDir = newSortBy === sortBy ? 'desc' : 'asc';
    } else if (sortDir === 'desc') {
      newSortDir = newSortBy === sortBy ? false : 'desc';
    }
    return newSortDir;
  }
  const handleDrop = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    const updatedColumns = Array.from(columns);
    const [removed] = updatedColumns.splice(draggedIndex, 1);
    updatedColumns.splice(index, 0, removed);
    setColumns(updatedColumns);
    setDraggedIndex(null);
  };

  const handleDefaultColoumSortingEnable = (newSortBy: string) => {
    setSortByColumn(filteredActiveColumns[0]);
    const newSortDir = getNextSortDirection(newSortBy);
    const sort = {
      sortBy: newSortBy,
      sortDir: newSortDir as SortDirection,
    };
    onSortChange?.(sort);
  };

  useEffect(() => {
    setColumns(state.activeColumns);
    if (state?.activeColumns && filterColumn.length > 0) {
      const updatedFilterColumns: string[] = [];
      const updatedFilterData: string[][] = [];
      const updatedFilterColumnsAllValue: string[][] = [];
      filterColumn.forEach((col, index) => {
        if (state.activeColumns.includes(col)) {
          updatedFilterColumns.push(col);
          updatedFilterData.push(filterData[index]);
          updatedFilterColumnsAllValue.push(filterColumnsAllValue[index]);
        }
      });
      if (updatedFilterColumns.length !== filterColumn.length) {
        handleFilterColumn(updatedFilterColumns);
        handleFilterData(updatedFilterData);
        setFilterColumnsAllValue(updatedFilterColumnsAllValue);
      }
      if (!updatedFilterColumns.length) setDisableClearFilter(true);
    }
  }, [state.activeColumns]);

  useEffect(() => {
    if (isSortingEnable && filteredActiveColumns.length) {
      const newSortBy = isPreferredSet ? sortBy : filteredActiveColumns[0];
      if (filteredActiveColumns.includes(newSortBy)) {
        setSortByColumn(newSortBy);
      } else {
        handleDefaultColoumSortingEnable(filteredActiveColumns[0]);
      }
    }
  }, [type, filteredActiveColumns.length, isPreferredSet]);

  useEffect(() => {
    setShowValue(items.length);
  }, [items.length, count, rowsPerPage]);

  const handleInternalPageChange = (event, internalPage) => {
    setShowValue(items.length);
    onPageChange(event.target.value, internalPage);
  };

  useEffect(() => {
    if (scrollbarRef.current) {
      if (scrollbarRef.current.contentEl)
        setHasMoreColumnsToScroll(
          scrollbarRef.current.contentEl.scrollWidth > scrollbarRef.current.contentEl.clientWidth
        );
    }
  }, [columns.length]);

  const enableBulkActions = selected.length > 0;

  const onSortClick = (newSortBy: string) => () => {
    const newSortDir = getNextSortDirection(newSortBy);

    if (selectedFilterColumn) {
      setSelectedFilterColumn('');
    }

    const sort = {
      sortBy: newSortBy,
      sortDir: newSortDir as SortDirection,
    };
    onSortChange?.(sort);
    if (isSortingEnable) {
      setSortByColumn(newSortBy);
    }
  };

  const defaultWidthSettings =
    type === TableType.CHANGE_IMPACTS
      ? initialCIColMinWidth
      : type === TableType.STAKEHOLDER
        ? initialSGMinWidth
        : type === TableType.COMMUNICATIONS
          ? initialCommsColMinWidth
          : {};

  const [columnWidths, setColumnWidths] = useState(defaultWidthSettings);

  useEffect(() => {
    if (columnWidthsConfig) {
      setColumnWidths(columnWidthsConfig);
    }
  }, [columnWidthsConfig]);
  const handleResizeStart = (e, column) => {
    e.preventDefault();
    setHoveredColumn(column);
    const startX = e.clientX;
    const startWidth = columnWidths[column] || DEFAULT_WIDTH;

    const columnCategories = {
      small: [] as string[],
      medium: [] as string[],
      large: [] as string[],
      xLarge: [] as string[],
    };

    const colInitialWidths =
      type === TableType.STAKEHOLDER
        ? initialSGMinWidth
        : type === TableType.CHANGE_IMPACTS
          ? initialCIColMinWidth
          : type === TableType.COMMUNICATIONS
            ? initialCommsColMinWidth
            : {};

    Object.entries(colInitialWidths).forEach(([key, value]) => {
      if (value === 150) {
        columnCategories.small.push(key);
      } else if (value === 190) {
        columnCategories.medium.push(key);
      } else if (value === 450) {
        columnCategories.large.push(key);
      } else if (value === 300) {
        columnCategories.xLarge.push(key);
      }
    });

    const handleMouseMove = (moveEvent) => {
      let newWidth = startWidth + moveEvent.clientX - startX;

      const category = Object.keys(columnCategories).find((cat) =>
        columnCategories[cat].includes(column)
      );
      const { min, max } = colWidthsThreshold[category ?? 'medium'];

      newWidth = Math.max(min, Math.min(max, newWidth));
      setColumnWidths((prev) => ({
        ...prev,
        [column]: newWidth,
      }));
      if (setColumnWidthsConfig)
        setColumnWidthsConfig((prev) => ({
          ...prev,
          [column]: newWidth,
        }));
    };

    const handleMouseUp = () => {
      setHoveredColumn(null);

      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleOnKeyDownCheckbox = (ref: HTMLButtonElement | null, e) => {
    if (e.key === 'Enter') {
      if (ref) {
        const childrenElements = Array.from(ref.children);
        const inputElement = childrenElements.find(
          (element) => element.localName === 'input'
        ) as HTMLInputElement;
        if (inputElement) inputElement.click();
      }
    }
  };

  const customPagination = () => (
    <CustomTablePagination
      handlePageChange={handleInternalPageChange}
      handleShowChange={onRowsPerPageChange}
      length={count}
      pageValue={page}
      // Ensure no duplicates
      rowSelectionValue={[...new Set([showValue, 8, 16, 24, 32, 40, 48, 56])]}
      totalPage={Math.ceil(count / rowsPerPage)}
      showResultPerPage={showResultPerPage}
    />
  );

  const isLastTwoColumn = (column, allcolumn) => {
    const totalColumn = allcolumn.length;
    const currentColIndex = allcolumn.indexOf(column);
    if (currentColIndex > 0) return currentColIndex >= totalColumn - 2;
    return false;
  };
  const showFilterCount = (currentColumn) => {
    const index = filterColumn.indexOf(currentColumn);
    if (index > -1 && filterData[index]) {
      return filterData[index].length;
    }
    return 0;
  };

  const lastScrollLeft = useRef(0);
  const lastScrollTop = useRef(0);

  const handleScroll = (e, onToggle) => {
    const { scrollLeft, scrollTop } = e.currentTarget;

    // Detect horizontal scroll only
    if (scrollLeft !== lastScrollLeft.current) {
      onToggle(''); // Close filter dropdown on horizontal scroll
    }

    // Update previous scroll positions
    lastScrollLeft.current = scrollLeft;
    lastScrollTop.current = scrollTop;
  };

  useEffect(() => {
    if (
      changeImpactState?.overAllCISummary?.filteredCIs &&
      changeImpactState?.overAllCISummary?.filteredCIs?.length > 0
    ) {
      handleFilterColumn(['title']);
      handleFilterData([changeImpactState?.overAllCISummary?.filteredCIs]);
      const sortedTitles = [
        ...new Set(CIData?.map((item) => item?.title)?.sort((a, b) => a?.localeCompare(b))),
      ];
      setFilterColumnsAllValue([sortedTitles]);
      setDisableClearFilter(false);
    }
  }, [changeImpactState?.overAllCISummary?.filteredCIs]);

  useEffect(() => {
    if (
      changeImpactState?.overAllCISummary?.filteredSGName &&
      changeImpactState?.overAllCISummary?.filteredSGName?.length > 0
    ) {
      handleFilterColumn(['stakeholderGroups']);
      handleFilterData([changeImpactState?.overAllCISummary?.filteredSGName]);
      setFilterColumnsAllValue([
        [
          ...new Set(
            CIData?.map((item) => item?.stakeholderGroups)
              ?.flat()
              ?.filter((group): group is string => group !== null)
              ?.sort((a, b) => a.localeCompare(b))
          ),
        ],
      ]);
      setDisableClearFilter(false);
    }
  }, [changeImpactState?.overAllCISummary?.filteredSGName]);

  return (
    <>
      {/* top table bulk action header */}
      {/* moved to Table list search component */}

      {/* table content */}
      <TableRoot styled={isShowCheck}>
        <SimpleBar
          ref={scrollbarRef}
          tabIndex={-1}
          style={{
            height: selectedFilterColumn && items.length < 5 ? '550px' : 'auto',
            overflowY: selectedFilterColumn && items.length < 5 ? 'hidden' : 'auto',
          }}
        >
          <Box
            onScroll={(e) => handleScroll(e, onToggle)}
            sx={{
              maxHeight: '48rem',
              minHeight: selectedFilterColumn && items.length < 5 ? '550px' : 'auto',
              // Unser overflow scroll if empty to prevent it from showing below table header
              overflowY: items.length === 0 ? 'unset' : 'auto',
              overflowX: items.length === 0 ? 'hidden' : 'auto',
              '&::-webkit-scrollbar': { width: 8, height: 8 },
              '&::-webkit-scrollbar-thumb': {
                background: theme.palette.grey[375],
                borderRadius: theme.spacing(1.25),
                border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
                backgroundClip: 'content-box',
              },
              '&::-webkit-scrollbar-track:horizontal': {
                margin: `${theme.spacing(0)} `,
              },

              '&::-webkit-scrollbar-track:vertical': {
                marginTop: theme.spacing(9), // 9 spacing units on top
                marginBottom: theme.spacing(0), // 0 spacing units at the bottom
              },
              ...theme.typography.checkboxLabel,
            }}
          >
            <Table
              sx={{
                width: '100%',
              }}
            >
              <TableHead
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                }}
              >
                <TableRow>
                  {/* checkbox header column cell */}
                  {showEditButtons && isShowCheckbox && (
                    <TableCell
                      sx={{
                        boxShadow: 'none',
                        background: draggedIndex !== null ? theme.newPalette.blue[96] : 'white',
                        minWidth: theme.spacing(12.5),
                        position: isFreezeConfig ? 'sticky' : 'static',
                        left: isFreezeConfig ? 0 : 'auto',
                        zIndex: isFreezeConfig ? 1 : 'auto',
                      }}
                    />
                  )}
                  {/* all other header column cells */}
                  {filteredActiveColumns.map((column, index) => (
                    <TableCell
                      key={column}
                      sx={{
                        boxShadow: 'none',
                        width:
                          index === 0
                            ? `${colWidthsThreshold.large.min}px`
                            : `${columnWidths[column]}px`,
                        minWidth:
                          index === 0
                            ? `${colWidthsThreshold.large.min}px`
                            : `${columnWidths[column]}px`,
                        maxWidth: index === 0 ? `${colWidthsThreshold.large.max}px` : 'none',
                        px: theme.spacing(1.5),
                        position: index === 0 && isFreezeConfig ? 'sticky' : 'static',
                        left:
                          index === 0 && isFreezeConfig && isShowCheckbox
                            ? 100
                            : !isShowCheckbox
                              ? 0
                              : 'auto',
                        zIndex: index === 0 && isFreezeConfig ? 1 : 'auto',
                        backgroundColor:
                          index === 0 && isFreezeConfig ? theme.newPalette.grey[70] : 'inherit',
                        background: draggedIndex !== null ? theme.newPalette.blue[96] : 'white',
                        overflowWrap: 'anywhere',
                      }}
                      draggable={index !== 0}
                      onDragStart={index !== 0 ? () => setDraggedIndex(index) : undefined}
                      onDragOver={index !== 0 ? (e) => e.preventDefault() : undefined}
                      onDragEnd={
                        index !== 0
                          ? (e) => {
                              e.preventDefault();
                              setDraggedIndex(null);
                            }
                          : undefined
                      }
                      onDrop={
                        index !== 0
                          ? (e) => {
                              const currentTarget = e.currentTarget;
                              currentTarget.style.cursor = 'grab'; // Set cursor to hand icon
                              handleDrop(index);
                            }
                          : undefined
                      }
                    >
                      <Stack direction="row" alignItems="center" sx={{ position: 'relative' }}>
                        {index !== 0 && (
                          <StyledIcon
                            icon={'ic:baseline-drag-indicator'}
                            sx={{
                              cursor: 'grab',
                            }}
                          />
                        )}
                        {isSortingEnable && sortByColumn ? (
                          <>
                            <Button
                              key={column}
                              type="button"
                              onClick={onSortClick(column)}
                              data-testid={`sort-button-${column}`}
                              style={{
                                all: 'unset',
                                fontSize: 'inherit',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                              }}
                            >
                              {column === sortByColumn ? (
                                <Tooltip
                                  title={`Sort ${sortDir === 'asc' ? 'Ascending' : 'Descending'}`}
                                  enterNextDelay={500}
                                >
                                  <IconButton
                                    sx={{
                                      padding: 0,
                                      margin: 0,
                                      '&:focus-visible': theme.accessibility.focusVisible(),
                                    }}
                                  >
                                    {column === sortByColumn && sortDir === 'asc' && (
                                      <ArrowUpIcon color={theme.newPalette.blue[50]} />
                                    )}
                                    {column === sortByColumn && sortDir === 'desc' && (
                                      <ArrowDownIcon color={theme.newPalette.blue[50]} />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              ) : null}

                              <span
                                style={{
                                  overflowWrap: 'break-word',
                                  wordBreak: 'normal',
                                  minWidth: `${state?.allCleanColumnNamesMapping[column]?.length > 21 ? theme.spacing(16) : theme.spacing(10.8)}`,
                                  textAlign: 'start',
                                  whiteSpace: `${(column === 'channelMedium' || column === 'internalExternal') && showFilterCount(column) > 0 ? 'normal' : 'nowrap'}`,
                                }}
                              >
                                {state?.allCleanColumnNamesMapping[column]}
                              </span>
                            </Button>
                            {/* Filter Icon */}
                            {isFilterEnable && (
                              <Stack direction="row" alignItems="center">
                                <Tooltip title="Filter" enterNextDelay={500}>
                                  <IconButton
                                    onClick={() => {
                                      onToggle(column);
                                    }}
                                    data-testid={`toggle-button-${column}`}
                                    sx={{
                                      '&:focus-visible': theme.accessibility.focusVisible(),
                                      margin: 0,
                                      padding: '1px',
                                    }}
                                  >
                                    <FilterAltIcon
                                      style={{
                                        color: '#58565D',
                                        height: 16,
                                        width: 16,
                                      }}
                                    />
                                  </IconButton>
                                </Tooltip>
                                {showFilterCount(column) > 0 && (
                                  <span style={{ whiteSpace: 'nowrap' }}>
                                    ({showFilterCount(column)})
                                  </span>
                                )}
                              </Stack>
                            )}

                            {index === 0 && (
                              <Button
                                color="inherit"
                                size="small"
                                variant="outlined"
                                sx={{
                                  fontWeight: isFreezeConfig ? 600 : 'normal',
                                  marginLeft: 10,
                                  borderRadius: 1,
                                  border: isFreezeConfig
                                    ? '2px solid rgb(0, 128, 255)'
                                    : '1px solid #000000', // Highlight with the specified border color
                                  color: isFreezeConfig ? 'rgb(0, 128, 255)' : 'inherit', // Change text color on highlight
                                }}
                                onClick={() => {
                                  setIsFreezeConfig &&
                                    setIsFreezeConfig((prevFreeze) => !prevFreeze);
                                  setClicked((prevClicked) => !prevClicked); // Toggle clicked state
                                }}
                              >
                                {index === 0 && (
                                  <Box
                                    alignItems="center"
                                    sx={{
                                      position: 'relative',
                                      fontSize: theme.spacing(1.8),
                                      whiteSpace: 'nowrap',
                                      fontWeight: 500,
                                    }}
                                  >
                                    Freeze
                                  </Box>
                                )}
                              </Button>
                            )}
                          </>
                        ) : state.allCleanColumnNamesMapping[column]
                            ?.toLowerCase()
                            ?.includes('doi') ? (
                          <Stack direction="column">
                            <DegreeImpactTextStyle>DOI</DegreeImpactTextStyle>

                            {state.allCleanColumnNamesMapping[column]
                              ?.toLowerCase()
                              ?.includes('sc') ? (
                              (() => {
                                const subCategory = state.allCleanColumnNamesMapping[column]
                                  .split('SC')[1]
                                  ?.split(':')[1]
                                  ?.trim();

                                if (subCategory) {
                                  const categoryEntry = Object.entries(categoryMapping).find(
                                    ([_category, subcategories]) =>
                                      subcategories.includes(subCategory)
                                  );

                                  if (categoryEntry) {
                                    const [category] = categoryEntry;
                                    return (
                                      <>
                                        {category}
                                        <DegreeImpactSubCategory>
                                          {subCategory}
                                        </DegreeImpactSubCategory>
                                      </>
                                    );
                                  }

                                  return 'No matching category for subcategory';
                                }

                                return 'No subcategory info available';
                              })()
                            ) : (
                              <ColumnTextStyle>
                                {state.allCleanColumnNamesMapping[column].split('DOI')[1]?.trim() ||
                                  'No subcategory info available'}
                              </ColumnTextStyle>
                            )}
                          </Stack>
                        ) : (
                          // Default rendering for non-DOI columns or other table types
                          <ColumnTextStyle>
                            {state.allCleanColumnNamesMapping[column]}
                          </ColumnTextStyle>
                        )}

                        {index !== 0 && (
                          <StyledCellDivider
                            data-testid={`cell-divider-${index}`}
                            onMouseDown={(e) => handleResizeStart(e, column)}
                            onMouseEnter={() => setHoveredColumn(column)}
                            onMouseUp={() => setHoveredColumn(null)}
                            onMouseLeave={() => setHoveredColumn(null)}
                          >
                            {/* Vertical Line */}
                            <ResizeDivider
                              sx={{
                                backgroundColor:
                                  hoveredColumn === column
                                    ? theme.newPalette.texts[35]
                                    : 'transparent',
                                borderRight:
                                  hoveredColumn === column
                                    ? `2px solid ${theme.newPalette.texts[35]}`
                                    : '2px solid transparent',
                              }}
                            />
                          </StyledCellDivider>
                        )}
                      </Stack>
                      {isFilterEnable && selectedFilterColumn === column && (
                        <ClickAwayListener
                          onClickAway={() => {
                            onToggle('');
                          }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            sx={{
                              position: 'absolute',
                              zIndex: 20,
                              right: isLastTwoColumn(column, filteredActiveColumns) ? 0 : '',
                            }}
                          >
                            <CustomTableCommsFilter
                              column={column}
                              items={commsItems}
                              tableEntireData={tableEntireData}
                              filterColumnsAllValue={filterColumnsAllValue}
                              filterColumn={filterColumn}
                              filterData={filterData}
                              open={!!selectedFilterColumn}
                              type={type}
                              updateFilterValueIfRecordDeleted={updateFilterValueIfRecordDeleted}
                              postToServer={(data: string[], alllData: string[]) => {
                                onPageChange(null, 0);
                                const indexOfColumn = filterColumn.indexOf(column);
                                const clonedArray1: string[][] = filterData.map((innerArray) => [
                                  ...innerArray,
                                ]);
                                const clonedArray2: string[][] = filterColumnsAllValue.map(
                                  (innerArray) => [...innerArray]
                                );
                                if (data && data.length) {
                                  if (indexOfColumn > -1) {
                                    clonedArray1[indexOfColumn] = data;
                                    clonedArray2[indexOfColumn] = alllData;
                                  } else {
                                    handleFilterColumn(filterColumn.concat(column));
                                    clonedArray1.push(data);
                                    clonedArray2.push(alllData);
                                  }
                                  setFilterColumnsAllValue(clonedArray2);
                                  handleFilterData(clonedArray1);
                                } else if (indexOfColumn > -1) {
                                  const clonedArray0: string[] = filterColumn.map((col) => col);
                                  clonedArray0.splice(indexOfColumn, 1);
                                  clonedArray1.splice(indexOfColumn, 1);
                                  clonedArray2.splice(indexOfColumn, 1);
                                  handleFilterColumn(clonedArray0);
                                  setFilterColumnsAllValue(clonedArray2);
                                  handleFilterData(clonedArray1);
                                }
                                setSelectedFilterColumn('');
                                setTrClickable(true);
                              }}
                              sortBy={sortBy}
                              sortDir={sortDir}
                            />
                          </Stack>
                        </ClickAwayListener>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              {items.length > 0 && (
                <TableBody tabIndex={0}>
                  {items.map((item) => {
                    const isSelected = selected.includes(item.id);
                    let checkboxRef: HTMLButtonElement | null = null;
                    return (
                      <TableRow
                        role="button"
                        data-testid={`details-btn-${item.id}`}
                        aria-label={`Click to view the detail page for this row`}
                        hover
                        key={`ci-table-${item.id}`}
                        selected={isSelected}
                        sx={{
                          cursor: 'pointer',
                          ':focus-visible': {
                            backgroundColor: alpha(theme.newPalette.grey[60], 0.08),
                          },
                        }}
                        onClick={(e) => {
                          if (!shouldBlur && handleOnRowClick && trClickable) {
                            handleOnRowClick(e, item);
                          }
                        }}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (!shouldBlur && (e.key === 'Enter' || e.key === ' ')) {
                            if (handleOnRowClick) handleOnRowClick(e, item);
                          }
                        }}
                      >
                        {columns.length > 0 && showEditButtons && isShowCheckbox && (
                          <TableCell
                            style={{
                              minWidth: theme.spacing(12.5),
                              position: isFreezeConfig ? 'sticky' : 'static',
                              left: isFreezeConfig ? 0 : 'auto',
                              zIndex: isFreezeConfig ? 0.9 : 'auto',
                              backgroundColor: isFreezeConfig
                                ? theme.newPalette.common.white
                                : 'inherit',
                              borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
                            }}
                          >
                            <StyledCheckbox
                              ref={(ref) => {
                                checkboxRef = ref;
                              }}
                              id={`checkbox-${item.id}`}
                              data-testid={`checkbox-${item.id}`}
                              tabIndex={0}
                              sx={{
                                '&:hover': {
                                  background: theme.newPalette.cmp.greyShades[200],
                                },
                              }}
                              checked={isSelected}
                              onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                                if (event.target.checked) {
                                  onSelectOne?.(item.id);
                                } else {
                                  setAllSelected(false);
                                  onDeselectOne?.(item.id);
                                }
                              }}
                              onKeyDown={(e) => {
                                handleOnKeyDownCheckbox(checkboxRef, e);
                              }}
                              value={isSelected}
                              icon={<CheckboxIcon viewBox="0 0 18.29 18.29" size={18.29} />}
                              checkedIcon={
                                <CheckboxCheckedIcon
                                  onlyBorderColor={
                                    enableBulkActions
                                      ? theme.newPalette.cmp.blue
                                      : theme.newPalette.cmp.strokeLow
                                  }
                                  viewBox="0 0 18.29 18.29"
                                  size={18.29}
                                />
                              }
                            />
                          </TableCell>
                        )}
                        {/* loop over all active columns and display data */}
                        {filteredActiveColumns.map((column, index) => {
                          // special format if given
                          if (cellStyles && column in cellStyles) {
                            return (
                              <TableCell
                                key={`${column}-${item.id}`}
                                sx={{
                                  whiteSpace: 'break-word',
                                  position: index === 0 && isFreezeConfig ? 'sticky' : 'static',
                                  left:
                                    index === 0 && isFreezeConfig && isShowCheckbox
                                      ? 100
                                      : !isShowCheckbox
                                        ? 0
                                        : 'auto',
                                  zIndex: index === 0 && isFreezeConfig ? 0.9 : 'auto',
                                  backgroundColor:
                                    isFreezeConfig && index === 0
                                      ? theme.newPalette.common.white
                                      : 'inherit',
                                  width:
                                    index === 0
                                      ? `${colWidthsThreshold.medium.min}px`
                                      : `${columnWidths[column]}px`,
                                  minWidth:
                                    index === 0
                                      ? `${colWidthsThreshold.small.max}px`
                                      : `${columnWidths[column]}px`,
                                  maxWidth:
                                    index === 0 ? `${colWidthsThreshold.medium.max}px` : 'none',

                                  fontSize: item[column] === null ? '18px' : 'inherit', // Increase font size for null values
                                  '&:hover': {
                                    background: theme.newPalette.cmp.greyShades[200],
                                  },
                                  borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
                                }}
                              >
                                <CellText
                                  sx={{
                                    ...cellStyles[column].cellText,
                                    whiteSpace: 'break-word',
                                    display: '-webkit-box',
                                    WebkitBoxOrient: 'vertical',
                                    WebkitLineClamp: 2,
                                    overflow: 'hidden',
                                  }}
                                >
                                  {!item[column] || item[column] === null || item[column] === 0
                                    ? '—'
                                    : column === 'owner' || column === 'approver'
                                      ? item[column].replace(/\|/g, ',') &&
                                        cellStyles[column].format(item[column])
                                      : cellStyles[column].format(item[column])}
                                </CellText>
                              </TableCell>
                            );
                          }
                          // default format
                          return (
                            <TableCell
                              key={`${column}-${item.id}`}
                              style={{
                                ...cellDefaultStyle,
                                fontSize: item[column] === null ? '18px' : 'inherit', // Increase font size for null values
                                WebkitBoxOrient: 'vertical',
                                WebkitLineClamp: 2,
                                overflow: 'hidden',
                                whiteSpace: 'normal',
                                borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
                              }}
                            >
                              {item[column] === null
                                ? '—'
                                : shortenToDisplayLen(item[column], column)}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    );
                  })}
                </TableBody>
              )}
            </Table>
          </Box>
          {items.length === 0 && (
            <Box
              tabIndex={0}
              sx={{
                display: 'flex',
                height: '577px',
                width: 'inherit',
                justifyContent: 'center', // Horizontally center content
                alignItems: 'center', // Vertically center content
              }}
            >
              <Stack
                direction="column"
                sx={{
                  alignItems: 'center',
                  lineHeight: theme.newTypography.body.regular.m.lineHeight,
                  padding: theme.spacing(2), // Adjust padding as needed
                  color: theme.newPalette.texts[20],
                  width: '100%', // Adjust width as needed
                }}
              >
                <FolderSearchIcon />
                <Typography sx={{ marginTop: theme.spacing(3) }}>
                  {commsNoMathcMessage.keywordMessage}
                </Typography>
                <Typography>{commsNoMathcMessage.tryAgainMessage}</Typography>
              </Stack>
            </Box>
          )}
        </SimpleBar>

        {/* Create a shadowed box that indicates further information */}
        {hasMoreColumnsToScroll ? (
          <Box
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '100%',
              height: '100%',
              boxShadow: 'inset -10px 0px 12px -8px rgba(0, 0, 0, 0.12)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            <div
              style={{
                background:
                  'linear-gradient(to bottom, rgba(255, 255, 255, 1) 0%, transparent 10%, transparent 90%, rgba(255, 255, 255, 1) 100%)',
                position: 'absolute',
                top: 0,
                width: theme.spacing(2.75),
                right: 0,
                bottom: 0,
                zIndex: 1,
              }}
            />
          </Box>
        ) : null}
      </TableRoot>
      {showPagination && allItems.length > 0 && <Box>{customPagination()}</Box>}
    </>
  );
};
