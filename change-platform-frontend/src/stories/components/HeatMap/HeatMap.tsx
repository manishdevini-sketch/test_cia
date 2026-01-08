'use client';

import { useState, ReactNode } from 'react';

// mui
import { Card, Typography, Stack, SxProps, SortDirection, useTheme } from '@mui/material';

// components
import { ColorDotFilter, IColorDotFilter } from 'src/stories/components/ColorDotFilter';
import HeatMapTable from 'src/stories/components/HeatMap/HeatMapTable';

// utils
import applySort from 'src/utils/applySort';
import deepCopy from 'src/utils/deepCopy';
import { getNextSortDirDisplay } from 'src/utils/sorting';

interface IProps {
  title?: string | ReactNode;
  colors: {
    value: number;
    code: string;
  }[];
  colorFilterValues: {
    label: string;
    id: string;
    code: string;
    value: number[];
  }[];
  sx?: SxProps;
  styles?: {
    table?: SxProps;
    labels?: {
      last?: SxProps;
      default?: SxProps;
    };
    cells?: SxProps;
    formatCellTooltip?: (val: number) => string | ReactNode;
    filterButton?: SxProps;
    filterSx?: SxProps;
  };
  tableHead: { label: string; labels: string[] }[];
  tableRows: { label: string; values: number[] }[];
}

interface ISelectFiltersParams<T> {
  [filterId: string]: T;
}

export default function HeatMap({
  title,
  colors,
  colorFilterValues,
  tableHead,
  tableRows,
  sx,
  styles,
}: IProps) {
  const theme = useTheme();
  const opacityShade = '72';

  function generateSelectFiltersParams<T>(
    filterData: IColorDotFilter[],
    defaultValue: T
  ): ISelectFiltersParams<T> {
    const selectFiltersParams: ISelectFiltersParams<T> = {};
    filterData.forEach((e) => {
      selectFiltersParams[e.id] = defaultValue;
    });
    return selectFiltersParams;
  }

  const [filterValues, setFilterValues] = useState(
    generateSelectFiltersParams(colorFilterValues, false)
  );
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const highlightedValues = () =>
    colorFilterValues.filter((e) => filterValues[e.id] === true).map((e) => e.value);
  const filterChecker = (value: number) =>
    Boolean(highlightedValues().find((e) => e[0] <= value && e[1] >= value));
  const filterIsDisabled = Object.values(filterValues).every((e) => e === false);

  const colorForCell = (value: number) => {
    const color = colors.find((e) => e.value === value) || colors[Math.round(colors.length / 2)];
    if (filterChecker(value) || filterIsDisabled) return color.code;
    return `${color.code}${opacityShade}`;
  };

  const valuesWithColors = tableRows.map((row) => {
    const colorValues = row.values.map((e) => colorForCell(e));

    return { ...row, colors: colorValues };
  });

  const eventTypeFilterEnableHandler = (id: string) => {
    setFilterValues({ ...filterValues, [id]: true });
  };
  const eventTypeFilterDisableHandler = (id: string) => {
    setFilterValues({ ...filterValues, [id]: false });
  };

  function getNextSortDirection() {
    let newSortDir: SortDirection = sortDir ?? false;
    if (sortDir === false) {
      newSortDir = 'asc';
    } else if (sortDir === 'asc') {
      newSortDir = 'desc';
    } else if (sortDir === 'desc') {
      newSortDir = false;
    }
    return newSortDir;
  }

  const onSortClick = () => {
    setSortDir(getNextSortDirection());
  };

  function getSortIconColors() {
    if (sortDir === 'asc') {
      return [theme.newPalette.stroke[70], theme.newPalette.neutrals[30]];
    }
    if (sortDir === 'desc') {
      return [theme.newPalette.neutrals[30], theme.newPalette.stroke[70]];
    }
    return [theme.newPalette.stroke[70], theme.newPalette.stroke[70]];
  }

  return (
    <Card sx={{ p: 3, ...sx }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pb: 3 }}>
        <Typography sx={{ ...theme.newTypography.title.h5, display: 'block' }}>{title}</Typography>
        <Stack direction="column" alignItems="end">
          <ColorDotFilter
            valuesObj={filterValues}
            options={colorFilterValues}
            enableFilter={eventTypeFilterEnableHandler}
            disableFilter={eventTypeFilterDisableHandler}
            sx={{ ...styles?.filterSx }}
            buttonSx={{ ...styles?.filterButton }}
          />
        </Stack>
      </Stack>
      <HeatMapTable
        values={{
          tableRows: sortDir
            ? applySort(deepCopy(valuesWithColors), 'label', sortDir)
            : valuesWithColors,
          // take the first labels unchanged
          tableHead: [
            ...tableHead.slice(0, -1),
            // add sorting option to last label head
            {
              ...tableHead[tableHead.length - 1],
              onLabelClick: onSortClick,
              tooltip: `Sort ${getNextSortDirDisplay(getNextSortDirection())}`,
            },
          ],
        }}
        sortIconColors={getSortIconColors()}
        styles={{
          table: {
            ...styles?.table,
          },
          labels: {
            ...styles?.labels,
          },
          cells: {
            ...styles?.cells,
          },
          formatCellTooltip: styles?.formatCellTooltip,
        }}
      />
    </Card>
  );
}
