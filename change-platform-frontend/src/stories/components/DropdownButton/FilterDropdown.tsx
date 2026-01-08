'use client';

import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from 'react';

// mui
import { Stack, useTheme } from '@mui/material';

// components
import { DropdownButton } from 'src/stories/components/DropdownButton';
import FilterDropdownElement from 'src/stories/components/DropdownButton/FilterDropdownElement';

// types
import type { FilterOptionProps } from 'src/stories/components/DropdownButton/FilterDropdownElement';
import { CommonFiltersProps, DropdownButtonsState } from 'src/stories/components/TableListSearch';
import { CommonStateProps } from 'src/@types/tableData';

interface FilterDropdownProps<
  FiltersProps extends CommonFiltersProps,
  StateProps extends CommonStateProps,
> {
  title: string;
  isRadio?: boolean;
  isOpen: boolean;
  filters?: FiltersProps;
  definedFiltersCount: number;
  filterOptions?: FilterOptionProps[];
  tableRef?: HTMLDivElement | null;
  setIsOpenDropdowns: Dispatch<SetStateAction<DropdownButtonsState>>;
  setFilters: Dispatch<SetStateAction<FiltersProps>>;
  disabled?: boolean;
  state?: StateProps;
  isProjectId?: boolean;
}

export function FilterDropdown<
  FiltersProps extends CommonFiltersProps,
  StateProps extends CommonStateProps,
>(props: FilterDropdownProps<FiltersProps, StateProps>) {
  const {
    title,
    isRadio,
    isOpen,
    filterOptions,
    tableRef,
    filters,
    definedFiltersCount,
    setIsOpenDropdowns,
    setFilters,
    disabled = false,
    state,
    isProjectId,
  } = props;

  const theme = useTheme();
  const buttonRef = useRef<HTMLDivElement | null>(null);

  const handleFilterSave = () => {
    setIsOpenDropdowns({
      isOpenManageImpacts: false,
      isOpenFilter: false,
      isOpenAttribute: false,
    });
  };

  const [savedFilterState, setSavedFilterState] = useState<FiltersProps>({} as FiltersProps);

  useEffect(() => {
    if (filters !== undefined) setSavedFilterState(filters);
  }, [filters]);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target)) {
        setIsOpenDropdowns((prevState) => ({
          ...prevState,
          isOpenFilter: false,
        }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setIsOpenDropdowns]);

  const handleOptionClick = useCallback(
    (filter: FilterOptionProps, option: string) => {
      setSavedFilterState((prevState) => {
        const updatedFilterState: FiltersProps = { ...prevState } as FiltersProps;
        const columnName = filter.columnName;

        if (isRadio) {
          updatedFilterState[columnName] =
            updatedFilterState[columnName] === option ? undefined : [option];
        } else {
          const columnValue = updatedFilterState[columnName] || [];
          const optionIndex = columnValue.indexOf(option);

          if (optionIndex === -1) {
            updatedFilterState[columnName] = [...columnValue, option];
          } else {
            updatedFilterState[columnName] = columnValue.filter((value) => value !== option);
          }
        }

        return updatedFilterState;
      });
    },
    [isRadio]
  );

  return (
    <Stack
      ref={buttonRef}
      direction="column"
      justifyContent="flex-start"
      alignItems="right"
      sx={{ height: theme.spacing(6.5) }}
    >
      <DropdownButton
        title={definedFiltersCount > 0 ? ` ${title} (${definedFiltersCount})` : title}
        isOpen={isOpen}
        onClick={() =>
          setIsOpenDropdowns({
            isOpenManageImpacts: false,
            isOpenFilter: !isOpen,
            isOpenAttribute: false,
          })
        }
        sx={{
          backgroundColor: theme.palette.cmp.greyShades[375],
        }}
        buttonSx={{ height: theme.spacing(6.5), marginBottom: isOpen ? theme.spacing(1) : 0 }}
        withHorizontalDivider
        dropDownElement={
          <FilterDropdownElement
            isRadio={isRadio}
            filterOptions={filterOptions}
            tableRef={tableRef}
            buttonRef={buttonRef.current}
            setFilters={setFilters}
            isDisabled={disabled}
            onFilterSave={handleFilterSave}
            onOptionClick={handleOptionClick}
            savedFilterState={savedFilterState}
            order={state?.activeColumns}
            sx={{ borderRadius: theme.spacing(0, 1, 1, 1) }}
            isProjectId={isProjectId}
          />
        }
      />
    </Stack>
  );
}
