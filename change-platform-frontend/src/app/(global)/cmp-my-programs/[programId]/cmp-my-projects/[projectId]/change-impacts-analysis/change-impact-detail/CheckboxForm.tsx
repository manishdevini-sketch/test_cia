// react
import { useEffect, useState } from 'react';

// mui
import { Checkbox, FormControlLabel, Grid, Stack, useTheme, Typography } from '@mui/material';

import { Iconify } from 'src/stories/components/Iconify';

// icon
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

// constants
import { AssignedIntervention } from 'src/constants/changeImpact';

interface CheckboxFormProps {
  options?: string[];
  defaultSelected?: string[];
  errorMessage?: string;
  onChange?: (value: string[]) => void;
}

const CheckboxItem = ({ value, onChange, selected, ...props }) => {
  const theme = useTheme();
  return (
    <Checkbox
      value={value}
      onChange={onChange}
      checked={selected && selected.includes(value)}
      icon={<CheckboxIconDropDown color={theme.palette.cmp.singleFilterDropdownCheckboxColor} />}
      checkedIcon={<CheckboxCheckedIconDropDown />}
      sx={{
        padding: theme.spacing(1),
        color: theme.palette.common.black,
        '&.Mui-checked': {
          color: theme.palette.common.black,
          svg: {
            border: `${theme.spacing(0.125)} solid ${theme.palette.chart.blue[10]}`,
            background: theme.palette.chart.blue[4],
          },
        },
        mr: theme.spacing(0.5),
        '&:hover': {
          backgroundColor: 'transparent',
        },
        '&.Mui-focusVisible': {
          outline: 'none',
          boxShadow: 'none',
          backgroundColor: 'transparent',
        },
        '& .MuiSvgIcon-root': {
          outline: 'none',
          boxShadow: 'none',
        },
      }}
      {...props}
    />
  );
};

export const CheckboxForm = ({
  options = [],
  defaultSelected = [],
  errorMessage,
  onChange,
}: CheckboxFormProps) => {
  const theme = useTheme();
  const NONE = AssignedIntervention.NONE;

  const [selected, setSelected] = useState<string[]>(defaultSelected || []);

  const handleCheckboxChange = (value) => {
    if (value === NONE) {
      setSelected((prevSelected) => (prevSelected.includes(value) ? [] : [value]));
    } else {
      setSelected((prevSelected) => {
        const newSelected = prevSelected.includes(value)
          ? prevSelected.filter((item) => item !== value)
          : [...prevSelected.filter((item) => item !== NONE), value];
        return newSelected;
      });
    }
  };

  useEffect(() => {
    if (onChange && selected) onChange(selected);
  }, [selected]);

  return (
    <Grid container sx={{ pl: 1 }} className={errorMessage ? 'Mui-error' : ''}>
      {options && (
        <>
          <Grid item xs={11}>
            {options.length > 0 &&
              options.slice(0, -1).map((option) => (
                <FormControlLabel
                  key={crypto.randomUUID()}
                  sx={{
                    color: selected.includes(NONE)
                      ? theme.newPalette.texts[60]
                      : theme.newPalette.texts[20],
                    m: 0,
                    '.MuiFormControlLabel-label': {
                      ...theme.newTypography.label.regular.s,
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                    marginRight: 2,
                    marginBottom: 2,
                  }}
                  control={
                    <CheckboxItem
                      value={option}
                      onChange={(key) => {
                        handleCheckboxChange(option);
                      }}
                      selected={selected}
                      disabled={selected.includes(NONE)}
                    />
                  }
                  label={option}
                />
              ))}
          </Grid>
          <Grid item xs={11}>
            <FormControlLabel
              key={crypto.randomUUID()}
              sx={{
                ...theme.newTypography.label.regular.s,
                color: theme.newPalette.texts[20],
                m: 0,
                '.MuiFormControlLabel-label': {
                  ...theme.newTypography.label.regular.s,
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                },
                marginRight: 2,
                marginBottom: errorMessage ? 2 : 0,
              }}
              control={
                <CheckboxItem
                  value={NONE}
                  onChange={() => {
                    handleCheckboxChange(NONE);
                  }}
                  selected={selected}
                />
              }
              label={NONE}
            />
          </Grid>
        </>
      )}

      {errorMessage && (
        <Grid item xs={11}>
          <Stack direction={'row'} columnGap={1} sx={{ alignItems: 'center' }}>
            <Iconify
              icon={'mdi:error-outline'}
              sx={{
                width: '20px',
                height: '20px',
                top: theme.spacing(3.5),
                right: theme.spacing(1.25),
                color: theme.newPalette.alert[50],
              }}
            />
            <Typography
              sx={{ ...theme.newTypography.label.medium.s, color: theme.newPalette.alert[40] }}
            >
              {errorMessage}
            </Typography>
          </Stack>
        </Grid>
      )}
    </Grid>
  );
};
