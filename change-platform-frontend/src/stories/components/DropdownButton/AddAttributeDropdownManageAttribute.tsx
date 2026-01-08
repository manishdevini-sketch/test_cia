'use-client';

// react
import { Dispatch, ReactNode, SetStateAction, useEffect, useRef, useState } from 'react';

// mui
import { Stack, useTheme } from '@mui/material';

// components
import { DropdownButton } from 'src/stories/components/DropdownButton';
import { AddAttributeDropdownElementManageAttribute } from 'src/stories/components/DropdownButton/AddAttributeDropdownElementManageAttribute';
import { DropdownButtonsState } from 'src/stories/components/TableListSearch';

// types
import { CommonStateProps } from 'src/@types/tableData';
import { specialAttributes } from 'src/constants/commonValues';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

export type TExpandedElement = 'none' | 'addAttributes';

export interface TableListSearchProps<StateProps extends CommonStateProps> {
  handleClick: (activeColumns: string[]) => void;
  state: StateProps;
  setIsOpenDropdowns: Dispatch<SetStateAction<DropdownButtonsState>>;
  isOpen: boolean;
  icon?: ReactNode;
  title: string;
  blurEffect?: string;
  tableRef?: HTMLDivElement | null;
  disabledItem?: string[];
  type?: string;
  handleGetTableDataForActiveColumns?: (activeColumns: string[]) => void;
}

export const AddAttributeDropdownManageAttribute = <StateProps extends CommonStateProps>(
  props: TableListSearchProps<StateProps>
) => {
  const {
    handleClick,
    state,
    blurEffect,
    setIsOpenDropdowns,
    isOpen,
    icon,
    title,
    tableRef,
    disabledItem,
    type,
    handleGetTableDataForActiveColumns,
  } = props;
  const theme = useTheme();
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [activeColumns, setActiveColumns] = useState<string[]>(state.activeColumns);
  const [isDeselect, setIsDeselect] = useState(false);
  const [columnsOnOpen, setColumnsOnOpen] = useState<string[]>([]);
  const preferanceTableState = useSelector(
    (state: TRootState) => state.userPreferenceTable?.userPreferenceTableData
  );
  function hasStakeholderTable(
    localState: StateProps
  ): localState is StateProps & { stakeholderTable: Array<{ [key: string]: unknown }> } {
    return 'stakeholderTable' in localState;
  }
  function hasTable<T extends keyof StateProps>(
    localState: StateProps,
    tableName: T
  ): localState is StateProps & { [K in T]: Array<{ [key: string]: unknown }> } {
    return tableName in localState;
  }

  const checkTableNameAndFilterFlags = (
    localState: StateProps,
    tableKeys: Array<keyof StateProps>,
    filterFlags: string[]
  ): string[] => {
    for (const tableName of tableKeys) {
      if (hasTable(localState, tableName)) {
        const tableData = localState[tableName] as Array<{ [key: string]: unknown }>;

        // Filter flags if valid data is found
        filterFlags = filterFlags.filter(
          (flag) =>
            !tableData.some((item) => {
              const flagItem = item[flag];
              return Array.isArray(flagItem) && flagItem.length > 0;
            })
        );
      }
    }
    return filterFlags;
  };

  // Check for valid workstream/location data across all tables
  const hiddenOptionsBasedOnAvailability = checkTableNameAndFilterFlags(
    state,
    [
      'stakeholderTable',
      'programCommunicationTable',
      'communicationTable',
      'programChangeImpactTable',
      'changeImpactTable',
    ] as (keyof StateProps)[],
    specialAttributes
  );

  const { ...functionalColumnNames } = Object.fromEntries(
    Object.entries(state.allCleanColumnNamesMapping).filter(
      ([key]) =>
        state.selectableColumns.includes(key) &&
        (hasStakeholderTable(state)
          ? state.stakeholderTable.some((item) => item[key] !== undefined || item[key] !== null)
          : true) &&
        !hiddenOptionsBasedOnAvailability.includes(key)
    )
  );

  const filteredChecked = activeColumns.filter((column) =>
    hasStakeholderTable(state)
      ? state.stakeholderTable.some((item) => item[column] !== undefined || item[column] !== null)
      : true
  );

  useEffect(() => {
    if (isOpen) {
      setColumnsOnOpen(state.activeColumns);
      setActiveColumns(state.activeColumns);
    }
  }, [isOpen, state.activeColumns]);

  const toggleDropdownOpen = () => {
    setIsDeselect(false);
    setIsOpenDropdowns({
      isOpenManageImpacts: false,
      isOpenFilter: false,
      isOpenAttribute: !isOpen,
    });
  };
  const isSubset = (arr1, arr2) => arr1.every((val) => arr2.includes(val));
  const handleApplyAndClose = () => {
    const columnsToApply =
      activeColumns.length > 0 ? activeColumns : disabledItem || [state.selectableColumns[0]];
    // @ts-ignore
    const activeColumnPreferences = preferanceTableState.columns.activeColumns.map(
      (col) => col.name
    );

    // Items from activeColumns that are present in activeColumnPreferences, in the same order as activeColumnPreferences
    const userPreferedColumnOrder = activeColumnPreferences.filter((name) =>
      activeColumns.includes(name)
    );

    // Items in activeColumns that are NOT in activeColumnPreferences
    const newlyAddedColumns = activeColumns.filter(
      (name) => !activeColumnPreferences.includes(name)
    );

    // Reorder newlyAddedColumns based on Z-pattern object keys
    let diffArrZPattern;

    if (newlyAddedColumns?.length > 1) {
      const zKeys = Object.keys(functionalColumnNames);
      diffArrZPattern = zKeys.filter((key) => newlyAddedColumns.includes(key));
    } else {
      diffArrZPattern = newlyAddedColumns;
    }
    const finalArr = [...userPreferedColumnOrder]; // make a copy
    finalArr.splice(1, 0, ...diffArrZPattern);

    setActiveColumns(finalArr);
    handleClick(finalArr);
    toggleDropdownOpen();
    if (handleGetTableDataForActiveColumns && !isSubset(finalArr, columnsOnOpen))
      handleGetTableDataForActiveColumns?.(finalArr);
  };

  const handleCancel = () => {
    setActiveColumns(columnsOnOpen);
    handleClick(columnsOnOpen);
    toggleDropdownOpen();
  };

  const handleSetDefault = () => {
    if (state.defaultColumns) {
      setActiveColumns(state.defaultColumns);
    }
  };

  return (
    <Stack
      ref={buttonRef}
      direction="column"
      justifyContent="flex-start"
      alignItems="right"
      sx={{ height: theme.spacing(6.5) }}
    >
      <DropdownButton
        title={title}
        icon={icon}
        isOpen={isOpen}
        onClick={toggleDropdownOpen}
        sx={{
          backgroundColor: theme.palette.cmp.greyShades[350],
          filter: !isOpen ? blurEffect : '',
        }}
        buttonSx={{
          height: theme.spacing(6.5),
          marginBottom: isOpen ? theme.spacing(1) : 0,
        }}
        buttonTextSx={{ color: '#58565D', lineHeight: '24px' }}
        withHorizontalDivider
        dropDownElement={
          <AddAttributeDropdownElementManageAttribute
            handleSetDefault={handleSetDefault}
            isOpen={isOpen}
            checked={filteredChecked}
            setActiveColumns={setActiveColumns}
            nameMapping={functionalColumnNames}
            numColumns={6}
            tableRef={tableRef}
            buttonRef={buttonRef.current}
            handleApplyAndClose={handleApplyAndClose}
            handleCancel={handleCancel}
            setIsDeselect={setIsDeselect}
            isDeselect={isDeselect}
            disabledItem={disabledItem}
          />
        }
      />
    </Stack>
  );
};
