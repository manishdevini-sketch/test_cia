'use client';

import { useState } from 'react';
import { SortDirection } from '@mui/material';

// components
import DropdownElement from 'src/stories/components/DropdownButton/DropdownElement';
import { getNewSortDir, mapOptionIdTo } from '@/[programId]/(search-and-filters)/utils';
import { Filter } from 'src/stories/components/SearchAndFilters/SearchAndFilters';

// mock
import { allProjectsSortOptions, directSortingIdMapping } from 'src/_cmp_static';

export interface SortDropdownProps {
  filters: Filter;
  applySort: (columnName: string, sortDir: SortDirection) => void;
}

function SortDropdown({ filters, applySort }: SortDropdownProps) {
  const [sortCol, setSortCol] = useState('');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  function isCheckboxChecked(filter: string, option: string) {
    return filters[filter]?.includes(option);
  }
  function handleOptionClick(sortId: string, optionId: string) {
    const idToColumnName = mapOptionIdTo(allProjectsSortOptions, 'columnName');
    const newColName = idToColumnName[optionId];

    // check if any direct sorting should be applied
    const directSorting = directSortingIdMapping.filter((mapping) => mapping.id === optionId);

    let newSortDir: SortDirection;
    if (directSorting.length !== 0) {
      // use direct sorting
      newSortDir = directSorting[0].sortDir as SortDirection;
    } else {
      // use default sorting otherwise
      newSortDir = getNewSortDir(sortCol, sortDir, newColName);
    }

    setSortDir(newSortDir);
    setSortCol(newColName);
    applySort(newColName, newSortDir);
  }

  return (
    <DropdownElement
      filterOptions={allProjectsSortOptions}
      showCheckboxes={false}
      handleOptionClick={handleOptionClick}
      isCheckboxChecked={isCheckboxChecked}
    />
  );
}

export default SortDropdown;
