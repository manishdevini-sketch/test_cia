// react
import React, { useEffect, useRef, useState } from 'react';

// mui
import { useTheme } from '@mui/material';

// components
import { DropdownButton } from 'src/stories/components/DropdownButton';
import SingleFilterDropdownElement from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdownElement';

// redux
import { useDispatch } from 'react-redux';
import { setShgBtnClicked } from 'src/redux/slices/communication';

interface BaseItem {
  id: string;
  name: string;
  selected: boolean;
}

export type Item<T = object> = BaseItem & T;

interface SingleFilterDropdownProps {
  title: string;
  items: Item[];
  onClick: (selectedList: Item[]) => void;
  rightAlignment?: boolean;
  open: boolean;
  onToggle: () => void;
  customWidth?: string;
  preSelectedItems?: number[];
  onClear?: () => void;
}

const clearSelection = (list: Item[]) => list.map((item) => ({ ...item, selected: false }));

const changeSelection = (list: Item[], id: string) =>
  list.map((item) => {
    if (item.id === id) return { ...item, selected: !item.selected };
    return item;
  });

const countSelection = (list: Item[]) => list.filter((item) => item.selected).length;

const SingleFilterDropdown = ({
  title,
  items,
  onClick,
  rightAlignment = false,
  open,
  onToggle,
  customWidth,
  preSelectedItems,
  onClear,
}: SingleFilterDropdownProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [list, setList] = useState<Item[]>([]);
  const [filteredList, setFilteredList] = useState<Item[]>([]);
  const [selectedFilterCount, setSelectedFilterCount] = useState<number>(0);
  const [appliedList, setAppliedList] = useState<Item[]>([]);

  const dispatch = useDispatch();

  const theme = useTheme();
  const handleOnClear = () => {
    const clearList = clearSelection(list);
    setList(clearList);
    setFilteredList(clearList);
    setSelectedFilterCount(0);
    onClear?.();
  };
  const handleDropdownClick = () => {
    onToggle();
    setList(appliedList);
    setFilteredList(appliedList);
    setSelectedFilterCount(countSelection(appliedList));
  };

  const handleOnSearch = (value: string) => {
    const filteredSelection =
      value !== ''
        ? list.filter((item) => item.name.toLowerCase().includes(value.toLowerCase()))
        : list;
    setFilteredList(filteredSelection);
  };

  const handleOnClick = () => {
    setAppliedList(list);
    onClick(list.filter((item) => item.selected));
    onToggle();
    dispatch(setShgBtnClicked(false));
  };

  const handleOnSelect = (item: Item) => {
    const { id } = item;
    const unfilteredNewList = changeSelection(list, id);

    setSelectedFilterCount(countSelection(unfilteredNewList));
    setList(unfilteredNewList);
    setFilteredList(changeSelection(filteredList, id));
  };

  // Initialize list and filteredList with default items
  useEffect(() => {
    setList(items);
    setFilteredList(items);
    setAppliedList(items);
    setSelectedFilterCount(countSelection(items));
  }, [items]);

  // Initialize list and filteredList with items if there are matching preselectedItems
  useEffect(() => {
    const currentUrl = window.location.href.split('#');

    if (currentUrl[1] === 'ciSummary') {
      const updatedItems = items.map((item, index) => ({
        ...item,
        selected: preSelectedItems?.includes(index) ? true : item.selected,
      }));

      setFilteredList(updatedItems);
      setList(updatedItems);
      setAppliedList(updatedItems);
      setSelectedFilterCount(countSelection(updatedItems));
    }
  }, [items]);

  // Trigger SHG button click if review button is clicked
  useEffect(() => {
    const currentUrl = window.location.href.split('#');
    if (currentUrl[1] === '#ciSummary') {
      let newFilteredList = filteredList;

      if (preSelectedItems && preSelectedItems.length > 0) {
        const preSelectedItem = items[preSelectedItems[0]];
        if (preSelectedItem) {
          newFilteredList = changeSelection(newFilteredList, preSelectedItem.id);
        }
      }

      // Trigger Show results click when insight button is clicked
      const filteredSelection = newFilteredList.filter((item) => item.selected);
      newFilteredList = filteredSelection;

      setFilteredList(newFilteredList);
    }
  }, [preSelectedItems]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const { target } = event;
      const resetButton = event.target.parentElement?.id === 'reset-search-value';
      if (dropdownRef.current && !resetButton && !dropdownRef.current.contains(target)) {
        handleDropdownClick();
      }
    };

    if (open) window.addEventListener('click', handleClickOutside);
    else {
      window.removeEventListener('click', handleClickOutside);
    }

    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [open, onToggle]);

  return (
    <div ref={dropdownRef}>
      <DropdownButton
        title={title}
        titleAddon={selectedFilterCount > 0 ? ` (${selectedFilterCount})` : ''}
        isOpen={open}
        onClick={handleDropdownClick}
        sx={{ backgroundColor: theme.palette.cmp.greyShades[350], position: 'relative' }}
        buttonTextSx={{ color: '#58565D', lineHeight: '24px' }}
        buttonSx={{
          backgroundColor: theme.newPalette.surface[96],
        }}
        customWidth={customWidth}
        dropDownElement={
          <SingleFilterDropdownElement
            list={filteredList}
            onSearch={handleOnSearch}
            onSelect={handleOnSelect}
            onClear={handleOnClear}
            onClick={handleOnClick}
            rightAlignment={rightAlignment}
            title={title}
          />
        }
      />
    </div>
  );
};

export default React.memo(SingleFilterDropdown);
