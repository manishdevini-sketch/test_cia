'use client';

import { useTheme } from '@mui/material';
import React, { useState } from 'react';
import { OutlinedButton } from 'src/stories/components/Button';
import { IActionLineButton } from 'src/stories/components/Button/ActionLineButton';

export interface ISelectableActionLineButton {
  actionLineButtons: IActionLineButton[];
  onClick?: () => void;
}

export const SelectableActionLineButton = ({
  actionLineButtons,
  onClick,
}: ISelectableActionLineButton) => {
  const [selectedButton, setSelectedButton] = useState<string | null>(null);
  const theme = useTheme();

  const handleButtonClick = (title: string) => {
    setSelectedButton((prevSelected) => (prevSelected === title ? null : title));
    onClick?.();
  };

  return (
    <>
      {actionLineButtons.map((button, index) => {
        const isClicked = selectedButton === button.title;
        const color = isClicked ? theme.palette.common.white : theme.palette.cmp.text20Primary;
        const borderColor = isClicked
          ? theme.palette.cmp.grape40
          : theme.palette.cmp.stroke60Bright;
        return (
          <OutlinedButton
            key={index}
            sx={{
              borderRadius: theme.palette.cmp.cardMiddleBorderRadius,
              border: `1px solid ${borderColor}`,
              color,
              backgroundColor: isClicked ? theme.palette.cmp.grape40 : 'none',
              '&:hover': {
                backgroundColor: theme.palette.cmp.grape60,
                color: theme.palette.common.white,
                border: `1px solid ${theme.palette.cmp.grape60}`,
              },
              textTransform: 'none',
              ...theme.typography.bodyRegularSmallCard,
            }}
            onClick={() => {
              button.onClick?.();
              handleButtonClick(button.title);
            }}
          >
            {button.title}
          </OutlinedButton>
        );
      })}
    </>
  );
};
