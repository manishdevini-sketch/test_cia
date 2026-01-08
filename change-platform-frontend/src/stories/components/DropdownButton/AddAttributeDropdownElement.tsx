'use-client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Divider, Grid, Stack, SxProps, Typography, styled, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import CheckboxItem from 'src/stories/components/CheckboxItem/CheckboxItem';

interface AddAttributesListProps {
  title?: string;
  subtitle?: string;
  sx?: SxProps;
  // eslint-disable-next-line react/no-unused-prop-types
  numColumns?: number;
  // eslint-disable-next-line react/no-unused-prop-types
  isOpen?: boolean;
  nameMapping: object;
  tableRef?: HTMLDivElement | null;
  buttonRef?: HTMLDivElement | null;
  checked: string[];
  handleApplyAndClose: () => void;
  setActiveColumns: (newActiveColumns: string[]) => void;
}

export const AddAttributeDropdownElement = (props: AddAttributesListProps) => {
  const {
    title,
    sx,
    checked,
    handleApplyAndClose,
    setActiveColumns,
    nameMapping,
    subtitle,
    tableRef,
    buttonRef,
  } = props;

  const DROPDOWN_WIDTH = '1310';
  const [dropDownAdjustment, setDropDownAdjustment] = useState<boolean>(false);
  const [dropDownLeft, setDropDownLeft] = useState<string>('0');
  const [dropDownWidth, setDropDownWidth] = useState<string>(DROPDOWN_WIDTH);
  const [dropDownRight, setDropDownRight] = useState<string>('0');

  const handleCheckboxClick = (columnId: string) => {
    let newArr: string[] = [];

    if (checked.includes(columnId)) {
      newArr = checked.filter((id) => id !== columnId);
    } else {
      newArr = checked.concat(columnId);
    }
    setActiveColumns(newArr);
  };

  useEffect(() => {
    if (tableRef) {
      setDropDownWidth(tableRef!.getBoundingClientRect().width.toString());
      setDropDownLeft(
        (tableRef!.getBoundingClientRect().x - buttonRef!.getBoundingClientRect().x).toString()
      );
      setDropDownRight(
        (buttonRef!.getBoundingClientRect().x - tableRef!.getBoundingClientRect().x).toString()
      );
      setDropDownAdjustment(true);
    }
  }, []);

  const theme = useTheme();

  const StyledTypography = styled(Typography)(() => ({
    fontFamily: theme.typography.fontFamily,
    color: theme.palette.grey[750],
  }));

  return (
    <Stack
      key={'dropdown-element'}
      alignContent="center"
      sx={{
        position: 'absolute',
        borderRadius: theme.spacing(1),
        width: `${dropDownWidth}px`,
        left: `${dropDownLeft}px`,
        right: `${dropDownRight}px`,
      }}
    >
      {dropDownAdjustment && (
        <Stack
          rowGap={4}
          sx={{
            boxShadow: 24,
            p: theme.spacing(4),
            background: theme.palette.cmp.greyShades[200],
            zIndex: 10,
            ...sx,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent={'space-between'}
            rowGap={2}
          >
            <StyledTypography variant="dropdownElementTitleFont" mt={2.5}>
              {title}
            </StyledTypography>
            <StyledTypography variant="dropdownElementSubtitleFont">{subtitle}</StyledTypography>
          </Stack>

          <Grid container rowSpacing={2.5}>
            {Object.entries(nameMapping).map(([key, value]) => (
              <CheckboxItem
                key={key.toString()}
                activeColumnId={key.toString()}
                label={value.toString()}
                initialChecked={checked.includes(key.toString())}
                handleCheckboxClick={handleCheckboxClick}
              />
            ))}
          </Grid>

          <Divider sx={{ margin: theme.spacing(0, 1.375, 0) }} />
          <Box display="flex" justifyContent="center">
            <OutlinedButton onClick={handleApplyAndClose} sx={{ textTransform: 'none' }}>
              Apply and close
            </OutlinedButton>
          </Box>
        </Stack>
      )}
    </Stack>
  );
};
