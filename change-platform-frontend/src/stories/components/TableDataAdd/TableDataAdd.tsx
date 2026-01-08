// react
import React, { useEffect, useState } from 'react';

// @mui
import {
  Typography,
  useTheme,
  Grid,
  IconButton,
  Alert,
  styled,
  Box,
  Checkbox,
  Stack,
} from '@mui/material';

// components
import { CustomDivider } from '@/stories/components/CustomDivider';
import TableDataAddBase from '@/stories/components/TableDataAdd/TableDataAddBase';
import { Iconify } from 'src/stories/components/Iconify';
import SelectAllCheckbox from '@/stories/components/TableDataAdd/SelectAllCheckbox';

// icons
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

// static
import { tableDataAddComponent } from 'src/_cmp_static/_table_data_add';

// types
import { ITableData } from 'src/stories/components/TableDataAdd/types';

// static
import { locationButtonText } from 'src/_cmp_static';

const MAX_ITEMS_UNTIL_SCROLLBAR = 6;

const CustomScrollBox = styled(Box)(({ theme }) => ({
  flex: 1,
  height: 'auto',
  maxHeight: 595,
  borderRadius: 0,
  overflowY: 'auto',
  scrollbarWidth: 'thin', // For Firefox
  scrollbarColor: `${theme.newPalette.surface[82]} transparent`, // For Firefox

  // Custom scrollbar styles for WebKit browsers
  '&::-webkit-scrollbar': {
    width: theme.spacing(2 / 8),
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.grey[375],
    borderRadius: theme.spacing(2 / 8),
  },
}));

export type TableDataAddProps = {
  noDataText: string;
  errorText?: string;
  buttonText: string;
  isError?: boolean;
  onButtonClick?: () => void;
  handleRemoveItem?: (item) => void;
  items: ITableData[];
  isAlertShown?: boolean;
  alertText?: string;
  getDeleteLocationId?: string;
  isDisabled: boolean;
  type?: string;
  showCheckbox?: boolean;
  handleRemoveMultipleItems?: (items: string[]) => void;
  uniqueLocationIdsToDelete?: string[];
};

interface WarningMessageProps {
  message?: string;
  sxTypography?: object;
  sxAlert?: object;
}

interface TableDataAddContainerProps {
  isScrollable: boolean;
  children: React.ReactElement;
}

const WarningMessage = ({ message, sxTypography, sxAlert }: WarningMessageProps) => {
  const theme = useTheme();
  return (
    <Typography
      sx={{
        color: theme.newPalette.texts[20],
        marginTop: 1,
        ...sxTypography,
      }}
    >
      <Alert
        sx={{
          maxWidth: 870,
          padding: theme.spacing(1, 2),
          marginRight: theme.spacing(1),
          alignItems: 'center',
          '& .MuiAlert-message': { padding: 0 },
          '& svg': { height: 20, width: 20 },
          ...theme.newTypography.label.regular.s,
          ...sxAlert,
        }}
        severity="warning"
      >
        {message}
      </Alert>
    </Typography>
  );
};

const TableDataAddContainer = ({ isScrollable, children }: TableDataAddContainerProps) =>
  isScrollable ? <CustomScrollBox>{children}</CustomScrollBox> : children;

const TableDataAdd = ({
  type,
  noDataText,
  errorText,
  buttonText,
  isError = false,
  onButtonClick,
  handleRemoveItem,
  items,
  alertText,
  isAlertShown,
  getDeleteLocationId,
  isDisabled,
  showCheckbox = false,
  handleRemoveMultipleItems,
  uniqueLocationIdsToDelete = [],
}: TableDataAddProps) => {
  const theme = useTheme();
  const isScrollable = items.length > MAX_ITEMS_UNTIL_SCROLLBAR;

  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    // this will update the selected if the items are changed
    if (items.length > 0) {
      const selectedItems = items.filter((item) => selected.includes(item.id));
      setSelected(selectedItems.map((item) => item.id));
    } else {
      setSelected([]);
    }
  }, [items]);

  const handleSelectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelected((prev) => {
      if (event.target.checked) {
        return [...prev, event.target.value];
      }
      return prev.filter((item) => item !== event.target.value);
    });
  };

  const handleSelectDeselectAll = () => {
    if (selected.length === items.length) {
      setSelected([]);
    } else {
      setSelected(items.map((item) => item.id));
    }
  };

  return (
    <>
      {showCheckbox && (
        <Box sx={{ marginTop: theme.spacing(1.75) }}>
          <SelectAllCheckbox
            onSelectChange={() => {
              handleSelectDeselectAll();
            }}
            onClick={() => {
              handleRemoveMultipleItems?.(selected);
            }}
            isSelected={selected.length === items.length && items.length > 0}
            selectedCount={selected.length}
            emptyData={items.length === 0}
          />
          <CustomDivider sx={{ margin: theme.spacing(3.75, 0, 3.375, 0) }} />
        </Box>
      )}

      <TableDataAddContainer isScrollable={isScrollable}>
        <Box>
          {items.map((item) => (
            <React.Fragment key={item.id}>
              <Grid container alignItems="center">
                <Grid item xs={10}>
                  <Stack direction="row" spacing={0.5} alignItems={'flex-start'}>
                    {showCheckbox && (
                      <Box>
                        <Checkbox
                          value={item.id}
                          onChange={handleSelectChange}
                          checked={selected && selected.includes(item.id)}
                          icon={
                            <CheckboxIconDropDown
                              color={theme.palette.cmp.singleFilterDropdownCheckboxColor}
                            />
                          }
                          checkedIcon={<CheckboxCheckedIconDropDown />}
                          sx={{ padding: theme.spacing(1) }}
                        />
                      </Box>
                    )}
                    <Stack direction={'column'} sx={{ paddingTop: theme.spacing(1) }}>
                      <Typography
                        sx={{
                          ...theme.newTypography.label.medium.m,
                          color: theme.newPalette.texts[20],
                          marginBottom: 1.5,
                        }}
                      >
                        {item.text}
                      </Typography>
                      <Typography
                        sx={{
                          ...theme.newTypography.label.regular.s,
                          color: theme.newPalette.texts[20],
                        }}
                      >
                        {item.subtext}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid
                  item
                  xs={2}
                  justifyContent="flex-end"
                  display="flex"
                  sx={{ paddingRight: theme.spacing(3.075) }}
                >
                  <IconButton
                    onClick={() => handleRemoveItem?.(item)}
                    aria-label={`delete-item-${item.id}`}
                  >
                    <Iconify icon="mdi:delete-outline" width="24" height="24" />
                  </IconButton>
                </Grid>
                {buttonText === locationButtonText &&
                  isAlertShown &&
                  uniqueLocationIdsToDelete.length === 0 &&
                  getDeleteLocationId === item.id && (
                    <Grid item xs={12}>
                      <WarningMessage message={alertText} />
                    </Grid>
                  )}
              </Grid>
              <CustomDivider sx={{ margin: theme.spacing(3.375, 0) }} />
            </React.Fragment>
          ))}
        </Box>
      </TableDataAddContainer>

      <TableDataAddBase
        noDataText={noDataText}
        errorText={errorText}
        buttonText={buttonText}
        isError={isError}
        onButtonClick={onButtonClick}
        showButton
        showNoDataSection={items.length === 0 && noDataText.length > 0}
        buttonGridSx={{
          paddingY: isScrollable || items.length > 0 ? theme.spacing(4) : 0,
          borderColor: theme.newPalette.stroke[60],
        }}
        noticeText={`${items.length} ${type === 'location' ? tableDataAddComponent.locations.location.toLowerCase() : tableDataAddComponent.businessProcesses.businessProcess.toLowerCase()} added`}
        isDisabled={isDisabled}
      />
    </>
  );
};

export default TableDataAdd;
