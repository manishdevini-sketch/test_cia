'use client';

// react
import { useEffect, useState } from 'react';

// mui
import { SxProps } from '@mui/material';

// components
import FilterPanelElement from '@/stories/components/FilterPanel/FilterPanelElement';

interface FilterPanelProps {
  list: string[];
  defaultSelected?: string[];
  onApply: (selected: string[], list: string[]) => void;
  sxProps?: SxProps;
  columnName?: string;
}

export default function FilterPanel({
  list = [],
  defaultSelected = [],
  onApply,
  sxProps,
  columnName,
}: FilterPanelProps) {
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [filteredItems, setFilteredItems] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (list?.length) {
      setLoading(false);
      setFilteredItems(list);
    }
  }, [list]);

  useEffect(() => {
    setSelected(defaultSelected);
  }, [defaultSelected]);

  const handleSelectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelected((prev) => {
      if (event.target.checked) {
        return [...prev, event.target.value];
      }
      return prev.filter((item) => item !== event.target.value);
    });
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const filteredSelection =
      value !== ''
        ? list.filter((item) =>
            value
              .trimEnd()
              .trimStart()
              .split(' ')
              .every((word, index, array) => {
                if (index === array.length - 1) {
                  return String(item).toLowerCase().includes(word.toLowerCase());
                }
                return String(` ${item} `).toLowerCase().includes(` ${word} `.toLowerCase());
              })
          )
        : list;
    setFilteredItems(filteredSelection);
  };

  const handleApply = () => {
    if (onApply) {
      onApply(selected, list);
    }
  };

  const handleClear = () => {
    setSelected([]);
  };

  return (
    <FilterPanelElement
      originalListCount={list?.length}
      isLoading={loading}
      list={filteredItems}
      onSearch={handleSearch}
      onApply={handleApply}
      onClear={handleClear}
      onSelectChange={handleSelectChange}
      selected={selected}
      sxProps={sxProps}
      columnName={columnName}
    />
  );
}
