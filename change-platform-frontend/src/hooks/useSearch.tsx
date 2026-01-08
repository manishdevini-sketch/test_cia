// utils
import _ from 'lodash';

// react
import { useCallback, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';
// @mui
import { SortDirection } from '@mui/material';
import {
  riskColumns,
  sortOrderAssertedInvention,
  changeImpactStatuses,
} from 'src/constants/commonValues';

export interface SearchState<F> {
  filters: F;
  page: number;
  rowsPerPage: number;
  sortBy: string;
  sortDir: SortDirection;
  searchValue?: string;
  isSortAllowed: boolean;
}

function useSearch<F>() {
  const [state, setState] = useState<SearchState<F>>({
    filters: {
      query: undefined,
    } as F,
    page: 0,
    rowsPerPage: 8,
    sortBy: 'title',
    sortDir: 'asc',
    searchValue: '',
    isSortAllowed: true,
  });

  const handleFiltersChange = useCallback((filters: F): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleFilterSelected = useCallback((filters: F): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleSortChange = useCallback((sort: { sortBy: string; sortDir: SortDirection }): void => {
    setState((prevState) => {
      const newSortDir =
        prevState.sortBy === sort.sortBy &&
        prevState.sortDir !== sort.sortDir &&
        prevState.sortDir === 'asc'
          ? 'desc'
          : 'asc';

      return {
        ...prevState,
        sortBy: sort.sortBy,
        sortDir: newSortDir,
      };
    });
  }, []);

  const applySorting = (data) => {
    const { sortBy, sortDir, isSortAllowed } = state;
    if (!sortBy && !isSortAllowed) {
      return data;
    }

    // Extract the value from an object
    const getValue = (obj, path) =>
      path.split('.').reduce((currVal, part) => {
        if (Array.isArray(currVal)) {
          return currVal[0] && currVal[0][part];
        }
        return currVal && currVal[part];
      }, obj);

    const isArrayOfObjects = (arr) =>
      arr.every((item) => typeof item === 'object' && item !== null && !Array.isArray(item));
    // Check if the fields represent a range
    const isRange = (value) => /\[\d+-\d+\]/.test(value);

    const sortedData = [...data];

    sortedData.sort((a, b) => {
      const fieldA = getValue(a, sortBy);
      const fieldB = getValue(b, sortBy);

      const isRangeA = isRange(fieldA);
      const isRangeB = isRange(fieldB);
      if (sortBy === 'noOfEmployees' || isRangeA || isRangeB) {
        const startA = isRangeA ? parseInt(fieldA.match(/-(\d+)/)[1], 10) : parseInt(fieldA, 10);
        const startB = isRangeB ? parseInt(fieldB.match(/-(\d+)/)[1], 10) : parseInt(fieldB, 10);
        if (Number.isNaN(startA) || Number.isNaN(startB)) {
          if (Number.isNaN(startA) && Number.isNaN(startB)) return -1000000000;
          if (!Number.isNaN(startA) || Number.isNaN(startB)) return -1000000000;
          if (Number.isNaN(startA) || !Number.isNaN(startB)) return startB;
        }
        return sortDir === 'asc' ? startA - startB : startB - startA;
      }
      if (sortBy === 'changeImpactState') {
        const getCustomOrderIndex = (value: string | null | undefined) => {
          if (value === null || value === undefined || value === '') {
            return 2; // Assign the highest index for "no value selected"
          }
          const customOrder = ['End state', 'Interim state', '—'];
          return customOrder.indexOf(value);
        };

        const valueA = getCustomOrderIndex(fieldA);
        const valueB = getCustomOrderIndex(fieldB);

        return sortDir === 'asc' ? valueA - valueB : valueB - valueA;
      }

      if (sortBy === 'changeImpactStatus') {
        const getCustomOrderIndex = (value: string | null | undefined) => {
          if (value === null || value === undefined || value === '') {
            return changeImpactStatuses.length;
          }
          return changeImpactStatuses.indexOf(value);
        };

        const valueA = getCustomOrderIndex(fieldA);
        const valueB = getCustomOrderIndex(fieldB);

        return sortDir === 'asc' ? valueA - valueB : valueB - valueA;
      }

      if (sortBy.includes('persona')) {
        const personaA = fieldA ? fieldA.map((p) => p.name).join(', ') : '';
        const personaB = fieldB ? fieldB.map((p) => p.name).join(', ') : '';
        return sortDir === 'asc'
          ? personaA.localeCompare(personaB)
          : personaB.localeCompare(personaA);
      }

      if (typeof fieldA === 'number' && typeof fieldB === 'number') {
        return sortDir === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }

      if (sortBy === 'engagement') {
        return sortDir === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }

      if (sortBy === 'approver') {
        const safeFieldA = fieldA ?? '';
        const safeFieldB = fieldB ?? '';
        return sortDir === 'asc'
          ? String(safeFieldA).localeCompare(String(safeFieldB))
          : String(safeFieldB).localeCompare(String(safeFieldA));
      }

      if (Array.isArray(fieldA) && Array.isArray(fieldB)) {
        let sortedFieldA = '';
        let sortedFieldB = '';
        if (isArrayOfObjects(fieldA) && Array.isArray(fieldB)) {
          sortedFieldA = fieldA.map((field) => field.name).join(', ');
          sortedFieldB = fieldB.map((field) => field.name).join(', ');
        } else {
          sortedFieldA = fieldA ? fieldA.join(', ') : '';
          sortedFieldB = fieldB ? fieldB.join(', ') : '';
        }

        if (sortBy === 'assignedInterventions') {
          const sortByCustomOrder = (a, b) => {
            const indexA = sortOrderAssertedInvention.indexOf(a.assignedInterventions[0] || 'None');
            const indexB = sortOrderAssertedInvention.indexOf(b.assignedInterventions[0] || 'None');
            if (indexA === indexB) {
              if (a.assignedInterventions.length > b.assignedInterventions.length) {
                return sortDir === 'asc' ? 1 : -1;
              }
              if (b.assignedInterventions.length > a.assignedInterventions.length) {
                return sortDir === 'asc' ? -1 : 1;
              }
            }
            return sortDir === 'asc' ? indexA - indexB : indexB - indexA;
          };
          return sortByCustomOrder(a, b);
        }

        return sortDir === 'asc'
          ? sortedFieldA.localeCompare(sortedFieldB)
          : sortedFieldB.localeCompare(sortedFieldA);
      }

      if (riskColumns.includes(sortBy)) {
        const priorityOrder = [
          'TBD',
          'no impact',
          'very low',
          'low',
          'medium',
          'high',
          'very high',
        ];
        const valueA = priorityOrder.indexOf((fieldA || '').toLowerCase());
        const valueB = priorityOrder.indexOf((fieldB || '').toLowerCase());
        return sortDir === 'asc' ? valueA - valueB : valueB - valueA;
      }

      return fieldA === null
        ? sortDir === 'asc'
          ? -1
          : 1
        : fieldB === null
          ? sortDir === 'asc'
            ? 1
            : -1
          : sortDir === 'asc'
            ? String(fieldA).localeCompare(String(fieldB))
            : String(fieldB).localeCompare(String(fieldA));
    });
    return sortedData;
  };

  const falsyCheck = (value: any) =>
    value === null || value === undefined || value === '' || value === 0;
  const matchesHyphenFilter = (filterArr: any[], value: any) =>
    filterArr.includes('—') && falsyCheck(value);

  const handlePageChange = useCallback(
    (event: MouseEvent<HTMLButtonElement> | null, page: number): void => {
      setState((prevState) => ({
        ...prevState,
        page,
      }));
    },
    []
  );

  const handleRowsPerPageChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: parseInt(event.target.value, 10),
      page: 0,
    }));
  }, []);

  const handleSearch = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setState((prevState) => ({
      ...prevState,
      searchValue: event.target.value,
      isSortAllowed: !(event.target.value.length > 0),
    }));
  }, []);

  return {
    handleFiltersChange,
    handleFilterSelected,
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    applySorting,
    handleSearch,
    state,
    setState,
    matchesHyphenFilter,
  };
}

export default useSearch;
