'use client';

// react
import { Dispatch, SetStateAction, useCallback } from 'react';

// mui
import { FormControlLabel, RadioGroup, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { SelectComponent } from 'src/stories/components/Select/Select';
import { RadioButtonItem } from '@/stories/components/RadioButtonItem';
import ResetButton from 'src/stories/components/ResetButton/ResetButton';

// types
import { IOption } from 'src/@types/option';

// static
import { selectPlaceholder } from 'src/_cmp_static';

export enum FilterOptionTypes {
  RADIO = 'radio',
  SINGLE_SELECT = 'singleselect',
}

export interface Filter {
  filterOption: string;
  filterValue: { name: string; value: string };
}

export interface FilterOption {
  options: IOption[];
  type: FilterOptionTypes;
  title: string;
  label: string;
}

export interface AddCategoryListModalFiltersProps {
  title?: string;
  filterOptions: FilterOption[];
  filters: Filter[] | null;
  setFilters: Dispatch<SetStateAction<Filter[] | null>>;
  filterCategories?: IOption[];
  setFilterCategory?: Dispatch<SetStateAction<string | null>>;
  filterCategory?: string | null;
  sx?: SxProps;
  resetForm?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  level3item?: any;
}

export default function AddCategoryListModalFilters({
  title,
  filterOptions,
  filters,
  setFilters,
  setFilterCategory,
  filterCategories,
  filterCategory,
  sx,
  resetForm,
  level3item,
}: AddCategoryListModalFiltersProps) {
  const theme = useTheme();
  const handleSelectChange = useCallback(
    (filterOption: FilterOption) => (values: string[]) => {
      const selectedValue = values[0];
      setFilters(
        (prevFilters) =>
          [
            // unpack old filters that are not filtering on the same label if they exist
            ...(prevFilters?.filter((f) => f.filterOption !== filterOption.label) ?? []),
            {
              // update filter for the selected label
              filterOption: filterOption.label,
              filterValue: {
                name: filterOption.options.find((i) => i.value === selectedValue)?.name ?? '',
                value: selectedValue,
              },
            },
          ] as Filter[]
      );
    },
    [setFilters]
  );

  const handleFilterCategory = (value: string) => {
    if (setFilterCategory) {
      setFilterCategory(value);
    }
  };

  const newFilterOptions = filterOptions
    .map((filterOption, index) => ({
      ...filterOption, // Keep the original structure
      options: filterOption.options.filter((option) =>
        level3item?.some((filter) => {
          // Apply filtering based on index (0 or 1)
          if (index === 0) {
            const filterName = filter.name.split(' -> ')[0]; // Extract the first part of the filter name
            return filterName === option.name; // Check if the first part matches the option name
          }
          if (index === 1) {
            const optionParts = option.name.split(' -> ');
            const filterParts = filter.name.split(' -> ');

            // Check if the second part of option.name matches the first part of filter.name
            return optionParts[1] === filterParts[1];
          }
          return false;
        })
      ),
    }))
    .map((filterOption, index) => {
      if (index === 1) {
        // For the second object (index 1), update the 'name' field
        return {
          ...filterOption,
          options: filterOption.options.map((option) => {
            const optionParts = option.name.split(' -> ');
            // Keep only the second part of the name
            return {
              ...option,
              name: optionParts[1], // Replace with the second part
            };
          }),
        };
      }
      // For other objects, return them as is
      return filterOption;
    });

  const categoryFilterOptions = level3item ? newFilterOptions : filterOptions;

  return (
    <Stack
      sx={{
        backgroundColor: theme.newPalette.common.white,
        borderRadius: theme.spacing(2),
        padding: theme.spacing(2, 3, 3, 3),
        ...sx,
      }}
      gap={1.5}
    >
      <Stack direction="row" gap={2} alignItems={'center'} justifyContent={'space-between'}>
        <Stack direction="row" gap={2} alignItems={'center'}>
          <Typography
            sx={{ ...theme.newTypography.title.h5, color: theme.newPalette.neutrals[20] }}
          >
            {title}
          </Typography>

          {filterCategories && filterCategories.length > 0 && (
            <RadioGroup
              row
              value={filterCategory}
              onChange={(e) => handleFilterCategory(e.target.value)}
              sx={{ gap: theme.spacing(2) }}
            >
              {filterCategories &&
                filterCategories.map((category) => (
                  <FormControlLabel
                    key={`filter-category-${category.id}`}
                    value={category.value}
                    control={<RadioButtonItem label={category.name} />}
                    label=""
                    sx={{ margin: 0 }}
                  />
                ))}
            </RadioGroup>
          )}
        </Stack>
        <ResetButton onClick={() => (resetForm ? resetForm() : undefined)} />
      </Stack>

      <Stack direction="row" gap={2.5}>
        {categoryFilterOptions &&
          // eslint-disable-next-line array-callback-return, consistent-return
          categoryFilterOptions.map((filterOption) => {
            const selected = filters?.find((filter) => filter.filterOption === filterOption.label);
            const defaultSelected = selected?.filterValue?.value
              ? [selected.filterValue.value]
              : [];

            if (filterOption?.options.length > 0) {
              return (
                <Stack
                  direction={'column'}
                  key={`${filterOption.label}-${selected?.filterValue?.value ?? ''}`}
                  rowGap={0.5}
                >
                  <Typography
                    sx={{
                      ...theme.newTypography.label.medium.s,
                      color: theme.newPalette.texts[20],
                    }}
                  >
                    {filterOption.title}
                  </Typography>
                  <SelectComponent
                    isModalFilter
                    inputLabel={selectPlaceholder}
                    key={`select-${filterOption.label}-${selected?.filterValue?.value ?? ''}`}
                    multiple={false}
                    showSearchBar
                    isEditMode
                    options={filterOption?.options || []}
                    width={
                      filterCategories && filterCategories.length > 0
                        ? 333.3
                        : newFilterOptions?.length > 1 || filterOptions?.length > 1
                          ? 400.5
                          : 821
                    }
                    height={48}
                    value={defaultSelected}
                    onSelect={handleSelectChange(filterOption)}
                    enableTooltip
                    formControlSxProps={{ margin: 0 }}
                  />
                </Stack>
              );
            }
          })}
      </Stack>
    </Stack>
  );
}
