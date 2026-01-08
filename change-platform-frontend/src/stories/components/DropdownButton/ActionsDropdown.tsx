'use client';

// react
import { Dispatch, SetStateAction, useEffect, useRef } from 'react';

// mui
import { Stack, useTheme } from '@mui/material';

// components
import { ActionsDropdownElement, DropdownButton } from 'src/stories/components/DropdownButton';

// icons
import ThreeDotsIcon from 'src/icons/threedotsIcon';

// @types
import { IElementsData } from 'src/stories/components/DropdownButton/ActionsDropdownElement';
import { DropdownButtonsState } from 'src/stories/components/TableListSearch';

interface ActionsDropdownProps {
  title: string;
  isOpen: boolean;
  altTrailingIcon?: boolean;
  showPlusIcon?: boolean;
  setIsOpenDropdowns?: Dispatch<SetStateAction<DropdownButtonsState>>;
  elementsData?: IElementsData[];
  setIsOpen?: Dispatch<SetStateAction<boolean>>;
}

export const ActionsDropdown = (props: ActionsDropdownProps) => {
  const {
    title,
    isOpen,
    setIsOpenDropdowns,
    setIsOpen,
    altTrailingIcon,
    showPlusIcon = true,
    elementsData,
  } = props;

  const theme = useTheme();

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const handleCloseDropdown = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      if (setIsOpen) {
        setIsOpen(false);
      }
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleCloseDropdown);

    return () => {
      document.removeEventListener('mousedown', handleCloseDropdown);
    };
  });

  return (
    <Stack direction="column" justifyContent="left" alignItems="right">
      <DropdownButton
        title={title}
        isOpen={isOpen}
        {...(altTrailingIcon ? { trailingIcon: <ThreeDotsIcon /> } : {})}
        onClick={() =>
          setIsOpen
            ? setIsOpen(!isOpen)
            : setIsOpenDropdowns &&
              setIsOpenDropdowns({
                isOpenManageImpacts: !isOpen,
                isOpenFilter: false,
                isOpenAttribute: false,
              })
        }
        isCurveyTransition
        curveyTransitionBackgroundColor={theme.palette.grey[350]}
        sx={{
          backgroundColor: theme.palette.cmp.greyShades[350],
        }}
        buttonSx={{ height: theme.spacing(6.5), marginBottom: isOpen ? theme.spacing(1) : 0 }}
        dropDownElement={
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
          <div ref={dropdownRef} onClick={(e) => e.stopPropagation()}>
            <ActionsDropdownElement
              title={'Choose your actions'}
              placement={'right'}
              isOpen={isOpen}
              showPlusIcon={showPlusIcon}
              elementsData={elementsData}
            />
          </div>
        }
      />
    </Stack>
  );
};
