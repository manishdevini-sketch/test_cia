// react
import React from 'react';

// @mui
import { Typography, useTheme, Grid, IconButton, styled, Box } from '@mui/material';

// components
import { CustomDivider } from '@/stories/components/CustomDivider';
import TableDataAddBase from '@/stories/components/TableDataAdd/TableDataAddBase';
import { SelectComponent } from '@/stories/components/Select/Select';
import { Iconify } from 'src/stories/components/Iconify';
import { Pill } from '@/stories/components/Display';

// static
import { tableDataAddComponent } from 'src/_cmp_static/_table_data_add';

// types
import { ITableData } from 'src/stories/components/TableDataAdd/types';
import { IOption } from 'src/@types/option';

const MAX_ITEMS_UNTIL_SCROLLBAR = 5;

export type TableDataAddStakeholderProps = {
  noDataText: string;
  errorText: string;
  buttonText: string;
  isError?: boolean;
  onButtonClick?: () => void;
  handleRemoveItem?: (item) => void;
  onChange?: (item: ITableData, value: string | string[]) => void;
  items: ITableData[];
  selectOptions:
    | {
        backgroundColor: string;
        color: string;
        id: string;
        name: string;
        value: string;
      }[]
    | IOption[];
  selectedValues: { [key: string]: string[] };
  isDisabled?: boolean;
};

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

const TableDataAddStakeholder = ({
  noDataText,
  errorText,
  buttonText,
  isError,
  onButtonClick,
  handleRemoveItem,
  onChange,
  items,
  selectOptions,
  isDisabled,
}: TableDataAddStakeholderProps) => {
  const theme = useTheme();
  const isScrollable = items.length > MAX_ITEMS_UNTIL_SCROLLBAR;

  return (
    <>
      <CustomScrollBox>
        <Box>
          {items.map((item) => (
            <React.Fragment key={item.id}>
              <Grid
                container
                alignItems="center"
                sx={{ paddingY: selectOptions.length > 0 ? 0 : theme.spacing(3) }}
              >
                <Grid item xs={selectOptions.length > 0 ? 6 : 11}>
                  <Typography
                    sx={{
                      ...theme.newTypography.label.medium.m,
                      color: theme.newPalette.texts[20],
                      marginBottom: theme.spacing(0.625),
                      fontSize: '14px',
                    }}
                  >
                    {item.text}
                  </Typography>
                  <Grid container sx={{ alignItems: 'center' }}>
                    <Grid
                      item
                      sx={{
                        paddingRight: '6px',
                        fontSize: '14px',
                      }}
                    >
                      {tableDataAddComponent.stakheholderGroups.persona}
                    </Grid>
                    <Grid item>
                      {item.personaText
                        ? item.personaText?.map((val: any) => (
                            <Pill
                              sx={{
                                margin: theme.spacing(0.75),
                              }}
                              label={val}
                              pillColor="blue"
                              textColor="pillBlue"
                            />
                          ))
                        : null}
                    </Grid>
                  </Grid>
                </Grid>
                {selectOptions.length > 0 && (
                  <Grid item xs={5}>
                    <SelectComponent
                      enableTooltip
                      height={48}
                      isEditMode
                      isRequired
                      onSelect={(value) => {
                        onChange?.(item, value);
                      }}
                      options={selectOptions}
                      titleText={tableDataAddComponent.stakheholderGroups.selectTitle}
                      width={208}
                      multiple={false}
                      value={[
                        (selectOptions as IOption[]).find(
                          (option) =>
                            option.name ===
                            (item.id as unknown as { perceptionOfChange: string })
                              .perceptionOfChange
                        )?.value,
                      ]}
                    />
                  </Grid>
                )}
                {items && items.length > 1 && (
                  <Grid item xs={1} justifyContent="center" display="flex">
                    <IconButton onClick={() => handleRemoveItem?.(item)}>
                      <Iconify icon="mdi:delete-outline" width="24" height="24" />
                    </IconButton>
                  </Grid>
                )}
              </Grid>
              <CustomDivider />
            </React.Fragment>
          ))}
        </Box>
      </CustomScrollBox>

      <TableDataAddBase
        noDataText={noDataText}
        errorText={errorText}
        buttonText={buttonText}
        isError={isError}
        onButtonClick={onButtonClick}
        showButton
        showNoDataSection={items.length === 0}
        buttonGridSx={{
          paddingY: isScrollable || items.length > 0 ? theme.spacing(4) : 0,
          borderColor: theme.newPalette.stroke[60],
        }}
        noticeText={
          isScrollable && items.length > 6
            ? `${items.length} ${tableDataAddComponent.stakheholderGroups.stakeholders}`
            : ''
        }
        isDisabled={isDisabled}
      />
    </>
  );
};

export default TableDataAddStakeholder;
