'use client';

import { SxProps, Grid, ClickAwayListener } from '@mui/material';
import { useState, useEffect } from 'react';

// stories
import DropdownButton, {
  DropdownButtonProps,
} from 'src/stories/components/DropdownButton/DropdownButton';
import DropdownElement, {
  FilterOptions,
} from 'src/stories/components/DropdownButton/DropdownElement';

// utils
import deepCopy from 'src/utils/deepCopy';

export interface OrganizationDropdownButtonProps
  extends Omit<DropdownButtonProps, 'isOpen' | 'setIsOpen'> {
  dropdownElementTitle?: string;
  filterOptions: FilterOptions[];
  buttonText?: string;
  handleButtonClick?: (checked: Record<string, string[]>) => void;
  buttonSx?: SxProps;
  elementSx?: SxProps;
  isAutoWidth?: boolean;
  isAutoCenter?: boolean;
  closeAfterSubmit?: boolean;
  showCount?: boolean;
}

function OrganizationDropdownButton(props: OrganizationDropdownButtonProps) {
  const {
    filterOptions,
    dropdownElementTitle,
    buttonText,
    handleButtonClick,
    buttonSx,
    elementSx,
    isAutoWidth,
    isAutoCenter,
    closeAfterSubmit,
    title,
    showCount,
  } = props;

  // use empty object and initialize with each filterOptions.id as empty array (ie. unchecked)
  const initialChecked: Record<string, string[]> = {};
  filterOptions.forEach((option) => {
    initialChecked[option.value || option.id] = [];
  });

  const [isOpen, setIsOpen] = useState(false);
  const [checked, setChecked] = useState(initialChecked);
  const [backupChecked, setBackupChecked] = useState(initialChecked);

  const totalCount: number = Object.values(checked).flatMap((obj) =>
    obj.map((item) => item.length)
  ).length;
  const checkedCount: string = showCount && totalCount > 0 ? ` (${totalCount})` : '';

  const isCheckboxChecked = (filterId: string, optionValue: string) =>
    checked[filterId].includes(optionValue);

  const handleOptionClick = (filterId: string, optionValue: string) => {
    let newChecked;

    if (checked[filterId].includes(optionValue)) {
      // remove from checked
      const newArray = checked[filterId].filter((value: string) => value !== optionValue);
      newChecked = {
        ...checked,
        [filterId]: newArray,
      };
    } else {
      // add to checked
      const newArray = deepCopy(checked[filterId]);
      newArray.push(optionValue);
      newChecked = {
        ...checked,
        [filterId]: newArray,
      };
    }

    setChecked(newChecked);
  };

  const handleSubmit = () => {
    if (handleButtonClick) {
      handleButtonClick(checked);
      setBackupChecked(deepCopy(checked));
    }
    if (closeAfterSubmit) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setBackupChecked(deepCopy(checked));
    }
  }, [isOpen]);
  const handleClickAway = () => {
    if (isOpen) {
      setIsOpen(false);
      setChecked(backupChecked);
    }
  };

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Grid item xs={2} sx={{ display: 'flex', gap: 1 }}>
        <DropdownButton
          {...props}
          title={`${title}${checkedCount}`}
          isOpen={isOpen}
          onClick={() => {
            if (isOpen) {
              setChecked(backupChecked);
            } else {
              setBackupChecked(deepCopy(checked));
            }
            setIsOpen(!isOpen);
          }}
          dropDownElement={
            <DropdownElement
              title={dropdownElementTitle}
              filterOptions={filterOptions}
              isCheckboxChecked={isCheckboxChecked}
              handleOptionClick={handleOptionClick}
              onDropdownElementBlur={() => setIsOpen(false)}
              buttonText={buttonText}
              handleButtonClick={handleSubmit}
              placement={'left'}
              isAutoWidth={isAutoWidth}
              isAutoCenter={isAutoCenter}
              sx={{ ...elementSx }}
            />
          }
          sx={{ ...buttonSx }}
        />
      </Grid>
    </ClickAwayListener>
  );
}

export default OrganizationDropdownButton;
