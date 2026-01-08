/* eslint-disable lines-around-directive */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-restricted-syntax */
'use client';

// mui
import { Box, SortDirection, Stack, alpha, styled, useTheme } from '@mui/material';

// react
import { FormEvent, useCallback, useRef, useState, useEffect } from 'react';

// components
import ChipList, { ChipListProps } from 'src/stories/components/ChipList/ChipList';
import DropdownButton, {
  DropdownButtonProps,
} from 'src/stories/components/DropdownButton/DropdownButton';
import { Search } from 'src/stories/components/Search/Search';
import FilterDropdown from '@/[programId]/(search-and-filters)/FilterDropdown';
import SortDropdown from '@/[programId]/(search-and-filters)/SortDropdown';

// utils
import { mapOptionIdTo } from '@/[programId]/(search-and-filters)/utils';

// mock
import { allProjectsFilterOptions, filterButtonText, sortButtonText } from 'src/_cmp_static';

const CustomDivider = styled(Box)(({ theme }) => ({
  height: '1px',
  width: '100%',
  backgroundColor: theme.palette.cmp.surfaceStrokeLow,
}));

interface StyledDropdownButtonProps extends DropdownButtonProps {
  focus: Focus;
}
const FilterDropdownButton = styled(DropdownButton)<StyledDropdownButtonProps>(
  ({ focus, theme }) => ({
    filter: focus !== Focus.Filter && focus !== Focus.None ? theme.palette.cmp.blurEffect : '',
  })
);
const SortDropdownButton = styled(DropdownButton)<StyledDropdownButtonProps>(
  ({ focus, theme }) => ({
    filter: focus !== Focus.Sort && focus !== Focus.None ? theme.palette.cmp.blurEffect : '',
  })
);
interface StyledChipListProps extends ChipListProps {
  focus: Focus;
}
const StyledChipList = styled(ChipList)<StyledChipListProps>(({ focus, theme }) => ({
  filter: focus !== Focus.None ? theme.palette.cmp.blurEffect : '',
}));

export interface Filter {
  query?: string;
  status?: string[];
  stakeholderGroup?: string[];
}

function getListOfFilter(filter: Filter) {
  const idToDisplayName = mapOptionIdTo(allProjectsFilterOptions, 'displayName');

  const concatenatedValues = [] as string[];

  // eslint-disable-next-line no-restricted-syntax
  for (const key in filter) {
    if (Array.isArray(filter[key])) {
      concatenatedValues.push(
        ...filter[key].map((optionId: string | number) => idToDisplayName[optionId])
      );
    }
  }
  return concatenatedValues;
}

export enum Focus {
  Filter = 'filter',
  Sort = 'sort',
  None = 'none',
}

export interface SearchAndFiltersProps {
  filters: Filter;
  setFilters: (filter: Filter) => void;
  focus: Focus;
  setFocus: (focus: Focus) => void;
  applySort: (columnName: string, sortDir: SortDirection) => void;
}

function SearchAndFilters({
  filters,
  setFilters,
  focus,
  setFocus,
  applySort,
}: SearchAndFiltersProps) {
  // filters and sort
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const theme = useTheme();

  // search
  const queryRef = useRef<HTMLInputElement | null>(null);

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const newFilters: Filter = {
      ...filters,
      query: queryRef.current?.value,
    };
    setFilters(newFilters);
  }, []);

  function getIdFromDisplayName(displayNameToFind: string): string | undefined {
    for (const optionGroup of allProjectsFilterOptions) {
      // eslint-disable-next-line no-restricted-syntax
      for (const option of optionGroup.options) {
        if (option.displayName === displayNameToFind) {
          return option.id;
        }
      }
    }
    return undefined;
  }

  function removeWordFromFilters(word: string) {
    const newFilters: Filter = {};

    const wordId = getIdFromDisplayName(word);

    // eslint-disable-next-line guard-for-in
    for (const key in filters) {
      newFilters[key] = filters[key].filter((every: string | undefined) => every !== wordId);
    }
    setFilters(newFilters);
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Check if the click is outside the component
      if (queryRef.current && !queryRef.current.contains(target)) {
        // Click is outside, close the dropdowns
        setIsFilterOpen(false);
        setIsSortOpen(false);
        setFocus(Focus.None);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [setIsFilterOpen, setIsSortOpen, setFocus]);

  return (
    <Box ref={queryRef} sx={{ marginBottom: theme.spacing(3.75) }}>
      {/* divider */}
      <CustomDivider sx={{ marginBottom: '40px' }} />

      {/* search and filter components */}
      <Stack
        alignItems="center"
        direction="row"
        flexWrap="wrap"
        spacing={2}
        sx={{ marginBottom: '60px' }}
      >
        <Search queryRef={queryRef} onSubmit={handleQueryChange} />

        {/* filter by button */}
        <Box sx={{ paddingRight: '8px', position: 'relative', alignContent: 'center' }}>
          <FilterDropdownButton
            isOpen={isFilterOpen}
            title={filterButtonText}
            dropDownElement={FilterDropdown({ filters, setFilters })}
            onClick={() => {
              setIsFilterOpen(!isFilterOpen);
              setIsSortOpen(false);
              setFocus(focus === Focus.Filter ? Focus.None : Focus.Filter);
            }}
            focus={focus}
          />
        </Box>

        {/* sort by button */}
        <Box sx={{ paddingRight: '8px', position: 'relative', alignContent: 'center' }}>
          <SortDropdownButton
            isOpen={isSortOpen}
            title={sortButtonText}
            dropDownElement={<SortDropdown filters={filters} applySort={applySort} />}
            onClick={() => {
              setIsSortOpen(!isSortOpen);
              setIsFilterOpen(false);
              setFocus(focus === Focus.Sort ? Focus.None : Focus.Sort);
            }}
            focus={focus}
          />
        </Box>
      </Stack>

      {/* filter state indication */}
      <StyledChipList
        content={getListOfFilter(filters)}
        buttonText="Clear all"
        onDelete={(word) => removeWordFromFilters(word)}
        onButtonClick={() => setFilters({ status: [], stakeholderGroup: [] })}
        focus={focus}
        textPillStyle={{
          color: theme.palette.action.focus,
          background: alpha(theme.palette.action.focus, 0.2),
        }}
      />
    </Box>
  );
}

export default SearchAndFilters;
