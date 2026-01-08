'use-client';

// react
import { Dispatch, ReactNode, SetStateAction, useRef, useState } from 'react';
// mui
import { Stack, useTheme } from '@mui/material';
// components
import { DropdownButton } from 'src/stories/components/DropdownButton';
import { AddAttributeDropdownElement } from 'src/stories/components/DropdownButton/AddAttributeDropdownElement';
import { DropdownButtonsState } from 'src/stories/components/TableListSearch';

// types
import { CommonStateProps } from 'src/@types/tableData';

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
}

export const AddAttributeDropdown = <StateProps extends CommonStateProps>(
  props: TableListSearchProps<StateProps>
) => {
  const { handleClick, state, blurEffect, setIsOpenDropdowns, isOpen, icon, title, tableRef } =
    props;
  const theme = useTheme();
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [activeColumns, setActiveColumns] = useState<string[]>(state.activeColumns);

  function hasStakeholderTable(
    localState: StateProps
  ): localState is StateProps & { stakeholderTable: Array<{ [key: string]: unknown }> } {
    return 'stakeholderTable' in localState;
  }

  const { ...functionalColumnNames } = Object.fromEntries(
    Object.entries(state.allCleanColumnNamesMapping).filter(
      ([key]) =>
        state.selectableColumns.includes(key) &&
        (hasStakeholderTable(state)
          ? state.stakeholderTable.some((item) => item[key] !== undefined && item[key] !== null)
          : true)
    )
  );

  const toggleDropdownOpen = () => {
    setIsOpenDropdowns({
      isOpenManageImpacts: false,
      isOpenFilter: false,
      isOpenAttribute: !isOpen,
    });
  };

  const handleApplyAndClose = () => {
    handleClick(activeColumns);
    toggleDropdownOpen();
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
          backgroundColor: theme.palette.cmp.greyShades[200],
          filter: !isOpen ? blurEffect : '',
        }}
        buttonSx={{ height: theme.spacing(6.5) }}
        dropDownElement={
          <AddAttributeDropdownElement
            title={'Choose your attributes'}
            isOpen={isOpen}
            checked={activeColumns}
            setActiveColumns={setActiveColumns}
            nameMapping={functionalColumnNames}
            numColumns={6}
            tableRef={tableRef}
            buttonRef={buttonRef.current}
            handleApplyAndClose={handleApplyAndClose}
          />
        }
      />
    </Stack>
  );
};
