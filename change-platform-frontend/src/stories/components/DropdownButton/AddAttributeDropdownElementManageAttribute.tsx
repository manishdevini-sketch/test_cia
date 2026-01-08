'use-client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Divider, Grid, Stack, SxProps, Typography, styled, useTheme } from '@mui/material';

// components
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';
import CheckboxItem from 'src/stories/components/CheckboxItem/CheckboxItem';

// static
import { buttonTitle } from 'src/_cmp_static';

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
  handleSetDefault: () => void;
  setActiveColumns: (newActiveColumns: string[]) => void;
  handleCancel: () => void;
  setIsDeselect: (isDeselectFlag: boolean) => void;
  isDeselect?: boolean;
  disabledItem?: string[];
}

const StyledButton = styled(OutlinedButton)(({ theme }) => ({
  border: 'none',
  '&:hover': {
    background: 'none',
    color: theme.newPalette.neutrals[20],
    border: 'none',
  },
  ...theme.newTypography.label.medium,
}));
export const AddAttributeDropdownElementManageAttribute = (props: AddAttributesListProps) => {
  const {
    title,
    sx,
    checked,
    handleSetDefault,
    handleApplyAndClose,
    setActiveColumns,
    nameMapping,
    subtitle,
    tableRef,
    buttonRef,
    handleCancel,
    setIsDeselect,
    isDeselect,
    disabledItem,
  } = props;

  const [retChkstate, setretChkstate] = useState(checked);

  const allSelected = checked.length === Object.keys(nameMapping).length;

  const DROPDOWN_WIDTH = '1310';
  const [dropDownAdjustment, setDropDownAdjustment] = useState<boolean>(false);
  const [dropDownLeft, setDropDownLeft] = useState<string>('0');
  const [dropDownWidth, setDropDownWidth] = useState<string>(DROPDOWN_WIDTH);
  const [dropDownRight, setDropDownRight] = useState<string>('0');

  const handleCheckboxClick = (columnId: string) => {
    if (columnId === 'title' || columnId === 'stakeholder') {
      return; // Do nothing if the columnId is "title"
    }
    let newArr: string[] = [];

    if (retChkstate.includes(columnId)) {
      newArr = retChkstate.filter((id) => id !== columnId);
    } else {
      newArr = retChkstate.concat(columnId);
    }

    setretChkstate(newArr);
    setActiveColumns(newArr);
  };

  const handleDeselect = () => {
    const fullSelection: string[] = Object.keys(nameMapping);
    if (allSelected) {
      setActiveColumns(disabledItem ?? []);
      setIsDeselect(true);
    } else {
      setActiveColumns(fullSelection);
      setIsDeselect(false);
    }
  };

  useEffect(() => {
    setretChkstate(checked); // Update state whenever checked prop changes
  }, [checked]);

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
            overflow: 'auto',
            minHeight: 'auto',
            maxHeight: 'auto',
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

          <Grid
            container
            rowSpacing={2.5}
            sx={{
              [theme.breakpoints.down('xl')]: {
                height: '380px',
                overflow: 'auto',
              },
            }}
          >
            {Object.entries(nameMapping).map(([key, value]) => (
              <CheckboxItem
                key={key.toString()}
                activeColumnId={key.toString()}
                label={value.toString()}
                initialChecked={checked.includes(key.toString())}
                handleCheckboxClick={handleCheckboxClick}
                deselect={isDeselect}
                disabledItem={disabledItem}
                labelSx={{ color: 'black', fontSize: '16px', lineHeight: '24px' }}
              />
            ))}
          </Grid>

          <Divider sx={{ margin: theme.spacing(0, 1.375, 0) }} />
          <Box display="flex" justifyContent={'space-between'}>
            <Stack direction="row">
              <StyledButton
                icon={allSelected ? 'material-symbols:deselect' : 'material-symbols:select'}
                size="small"
                onClick={() => handleDeselect()}
                sx={{ lineHeight: '19.6px' }}
              >
                {allSelected ? buttonTitle.deselectAll : buttonTitle.selectAll}
              </StyledButton>
              <StyledButton
                icon="material-symbols:refresh"
                size="small"
                onClick={handleSetDefault}
                sx={{ lineHeight: '19.6px' }}
              >
                Set to default
              </StyledButton>
            </Stack>
            <Stack direction="row" justifyContent={'end'} columnGap={3}>
              <StyledButton
                sx={{ color: '#666666', fontSize: '16px', lineHeight: '24px' }}
                size="small"
                onClick={handleCancel}
              >
                Cancel
              </StyledButton>
              <FilledButton
                onClick={handleApplyAndClose}
                sx={{
                  textTransform: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                }}
              >
                Apply
              </FilledButton>
            </Stack>
          </Box>
        </Stack>
      )}
    </Stack>
  );
};
