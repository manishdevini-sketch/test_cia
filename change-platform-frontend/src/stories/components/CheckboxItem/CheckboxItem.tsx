'use client';

// mui
import { Checkbox, Grid, Typography, useTheme, Tooltip, SxProps } from '@mui/material';

// react
import { useEffect, useState } from 'react';

// icons
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

interface CheckboxItemProps {
  activeColumnId: string;
  label: string;
  initialChecked: boolean;
  isDisabled?: boolean;
  isErrorFree?: boolean;
  size?: string;
  handleCheckboxClick: (key: string) => void;
  deselect?: boolean;
  disabledItem?: string[];
  labelSx?: SxProps;
}

const CheckboxItem = ({
  activeColumnId,
  label,
  initialChecked,
  isDisabled,
  isErrorFree = true,
  size,
  handleCheckboxClick,
  deselect,
  disabledItem,
  labelSx,
}: CheckboxItemProps) => {
  const [checked, setChecked] = useState<boolean>(activeColumnId === 'title' || initialChecked);
  const theme = useTheme();
  const maxTextLength = 25;

  useEffect(() => {
    if (disabledItem && disabledItem.includes(activeColumnId)) {
      setChecked(true); // Ensure it's always checked
    } else {
      setChecked(initialChecked);
    }
  }, [initialChecked, activeColumnId]);

  useEffect(() => {
    if (deselect && disabledItem && !disabledItem.includes(activeColumnId)) {
      setChecked(initialChecked);
    }
  }, [deselect, initialChecked, activeColumnId]);

  const handleOnClick = (e) => {
    if (e.type === 'click') {
      e.preventDefault();
      // Prevent the "title" checkbox from being unchecked or selected
      if (activeColumnId === 'title') {
        return; // Do nothing if the columnId is "title" (no action on click)
      }
      if (checked !== !checked) {
        setChecked(!checked);
        handleCheckboxClick(activeColumnId);
      }
    }
  };

  const labelColor = () => {
    if (isDisabled) {
      return theme.palette.grey[2050];
    }
    if (!isErrorFree) {
      return theme.newPalette.alert[50];
    }
    return theme.newPalette.neutrals[20];
  };

  const labelSize = () =>
    size === 'large' ? theme.typography.bodyRegularSmallCard : theme.typography.bodyRegularSmall;

  const truncatedLabel =
    label.length > maxTextLength ? `${label.substring(0, maxTextLength - 1)}...` : label;

  const renderLabel = (
    <Typography
      variant="dropdownElementSubtitleFont"
      sx={{
        display: 'inline-flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        fontFamily: theme.typography.fontFamily,
        paddingTop: theme.spacing(0.25),
        marginTop: theme.spacing(0.875),
        marginBottom: theme.spacing(0.875),
        color: labelColor(),
        ...labelSize(),
        ...labelSx,
      }}
    >
      {truncatedLabel}
    </Typography>
  );

  return (
    <Grid
      container
      xs={12}
      sm={8}
      md={6}
      lg={4}
      xl={3}
      alignItems={'center'}
      justifyContent={'flex-start'}
      display={'inline-flex'}
      sx={{
        columnGap: size === 'large' ? theme.spacing(1) : theme.spacing(0.5),
        height: size === 'large' ? theme.spacing(5) : theme.spacing(4),
      }}
      onKeyDown={(e) => {
        handleOnClick(e);
      }}
    >
      <Grid
        item
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: theme.spacing(0.5),
        }}
      >
        <Checkbox
          checked={checked}
          onClick={handleOnClick}
          icon={<CheckboxIconDropDown />}
          checkedIcon={<CheckboxCheckedIconDropDown />}
          disabled={(disabledItem && disabledItem.includes(activeColumnId)) || isDisabled} // Disable field from manage column
          sx={{
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
            padding: theme.spacing(1),
            '& svg': {
              height: size === 'large' ? theme.spacing(3) : theme.spacing(2),
              width: size === 'large' ? theme.spacing(3) : theme.spacing(2),
            },
            '&.Mui-checked': {
              svg: {
                backgroundColor: !isErrorFree
                  ? theme.newPalette.alert[50]
                  : theme.newPalette.blue[50],
                border: !isErrorFree
                  ? `${theme.spacing(0.125)} ${theme.newPalette.alert[40]} solid`
                  : `${theme.spacing(0.125)} ${theme.newPalette.blue[20]} solid`,
              },
            },
            ':not(&.Mui-checked)': {
              svg: {
                border: !isErrorFree
                  ? `${theme.spacing(0.125)} ${theme.newPalette.alert[50]} solid`
                  : `${theme.spacing(0.125)} ${theme.newPalette.neutrals[60]} solid`,
              },
            },
          }}
        />
      </Grid>
      <Grid item>
        {label.length > maxTextLength ? (
          <Tooltip title={label} placement="top" enterDelay={500} leaveDelay={200}>
            {renderLabel}
          </Tooltip>
        ) : (
          renderLabel
        )}
      </Grid>
    </Grid>
  );
};

export default CheckboxItem;
