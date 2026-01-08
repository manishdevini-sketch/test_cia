// react
import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

// redux
import { ActionCreatorWithPayload } from '@reduxjs/toolkit';
import { dispatch } from 'src/redux/store';

// mui
import { Box, Button, Stack, SxProps, Typography, alpha, useTheme } from '@mui/material';

// hooks
import useRoles from 'src/hooks/useRoles';
import { useUpdateEffect } from 'src/hooks/useUpdateEffect';

// components
import { FilledButton } from 'src/stories/components/Button';
import { ActionsDropdown } from 'src/stories/components/DropdownButton';
import { AddAttributeDropdownManageAttribute } from 'src/stories/components/DropdownButton/AddAttributeDropdownManageAttribute';
import { FilterDropdown } from 'src/stories/components/DropdownButton/FilterDropdown';
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';

// types
import { TableSearch } from '@/stories/components/TableSearch/TableSearch';
import { CommonStateProps } from 'src/@types/tableData';
import { TableType } from 'src/constants/commonValues';
import { FilterOptionProps } from 'src/stories/components/DropdownButton/FilterDropdownElement';

// guards
import RoleBasedGuard from 'src/guards/RoleBasedGuard';

// auth
import { EditorAccess } from 'src/auth/role-access-groups';

// icons
import DeleteIcon from 'src/icons/deleteIcon';

export interface CommonFiltersProps {
  query?: string;
  ids?: string[];
}

export interface DropdownButtonsState {
  isOpenManageImpacts: boolean;
  isOpenFilter: boolean;
  isOpenAttribute: boolean;
}

interface TableListSearchProps<
  FiltersProps extends CommonFiltersProps,
  StateProps extends CommonStateProps,
> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateActiveColumns: ActionCreatorWithPayload<any, any>;
  onFiltersChange?: (filters: FiltersProps) => void;
  showManageImpact: boolean;
  filterOptions?: FilterOptionProps[];
  state: StateProps;
  isOpenDropdowns?: DropdownButtonsState;
  setIsOpenDropdowns: Dispatch<SetStateAction<DropdownButtonsState>>;
  elementsData?: { title: string; onClick: () => void }[];
  showFilter?: boolean;
  showFiltersLoading?: boolean;
  showSearch?: boolean;
  disableClearFilter?: boolean;
  handleClearFilter?: (event: boolean) => void;
  handleOnSearch?: (event: ChangeEvent<HTMLInputElement>) => void;
  defaultFilters?: string[] | null;
  type?: TableType;
  disabledItem?: string[];
  selected?: string[];
  onDeleteSelected?: () => void;
  isDisabledDelete?: boolean;
  isShowCheckbox?: boolean;
  showEditButtons?: boolean;
  showAttributesInfo?: boolean;
  isLoadingDelete?: boolean;
  sx?: SxProps;
  programId?: string;
  handleGetTableDataForActiveColumns?: (activeColumns: string[]) => void;
  onChangedActiveColumns?: () => void;
}

export const TableListSearch = <
  FiltersProps extends CommonFiltersProps,
  StateProps extends CommonStateProps,
>(
  props: TableListSearchProps<FiltersProps, StateProps>
) => {
  const {
    onFiltersChange,
    filterOptions,
    showManageImpact,
    state,
    isOpenDropdowns,
    setIsOpenDropdowns,
    updateActiveColumns,
    elementsData,
    showFilter = true,
    showFiltersLoading = false,
    handleOnSearch,
    showSearch,
    disableClearFilter,
    handleClearFilter,
    defaultFilters,
    type,
    disabledItem,
    selected = [],
    onDeleteSelected,
    isDisabledDelete = false,
    isShowCheckbox = true,
    showEditButtons = true,
    showAttributesInfo = true,
    isLoadingDelete = false,
    sx,
    programId,
    handleGetTableDataForActiveColumns,
    onChangedActiveColumns,
  } = props;

  const enableBulkActions = selected && selected.length > 0;

  const title = {
    filter: 'Filter',
    addAttribute: 'Add columns',
    manageAttribute: 'Manage column',
    impacts: 'Actions',
    clearColumnFIlter: 'Clear all filters',
  };
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const attributeDropdownRef = useRef<HTMLDivElement>(null);
  const actionsDropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [filters, setFilters] = useState<FiltersProps>({} as FiltersProps);

  const { roleProvidesAccess } = useRoles();
  const isEditorAccess = roleProvidesAccess(EditorAccess);

  useEffect(() => {
    if (
      defaultFilters !== undefined &&
      defaultFilters !== null &&
      type === TableType.CHANGE_IMPACTS
    ) {
      setFilters((prevState) => ({
        ...prevState,
        title: defaultFilters,
      }));
    }
  }, [defaultFilters]);

  const theme = useTheme();

  const handleFiltersUpdate = useCallback(() => {
    onFiltersChange?.(filters);
  }, [filters, onFiltersChange]);

  useUpdateEffect(() => {
    handleFiltersUpdate();
  }, [filters, handleFiltersUpdate]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { ids, query, ...definedFilters } = filters;
  const definedFiltersCount = useMemo(
    () =>
      Object.values(definedFilters).filter((value) => Array.isArray(value) && value.length > 0)
        .length,
    // TODO: Depending on the agreed business requirements, the commented code below can be used
    // to count the number of all selected attribute filters regardless of category
    // return Object.values(definedFilters).reduce((sum: number, value: unknown) => {
    //   if (Array.isArray(value) && value.length > 0) {
    //     return sum + value.length;
    //   } else {
    //     return sum;
    //   }
    // }, 0);
    [definedFilters]
  );
  const sortOrder = [
    'stakeholder',
    'projectName',
    'personas',
    'orgLevel1',
    'orgLevel2',
    'orgLevel3',
    'noOfEmployees',
    'influence',
    'impact',
    'involvement',
    'location1',
    'location2',
    'location3',
    'ciPeople',
    'ciProcess',
    'ciTechnology',
    'noOfLinkedCI',
    'noOfLinkedComms',
    'workstreams',
    'changeReadiness',
    'zoneMap',
  ];
  const handleAttributesClick = (newActiveColumns: string[]) => {
    const updatedActiveColumns = newActiveColumns;
    dispatch(updateActiveColumns(updatedActiveColumns));
    if (onChangedActiveColumns) onChangedActiveColumns();
  };

  const handleDropdownClick = (event) => {
    // Check if the clicked element is inside each dropdown or not
    if (
      filterDropdownRef.current &&
      !filterDropdownRef.current.contains(event.target) &&
      isOpenDropdowns?.isOpenFilter
    ) {
      setIsOpenDropdowns((prevState) => ({
        ...prevState,
        isOpenFilter: false,
      }));
    }
    if (
      actionsDropdownRef.current &&
      !actionsDropdownRef.current.contains(event.target) &&
      isOpenDropdowns?.isOpenManageImpacts
    ) {
      setIsOpenDropdowns((prevState) => ({
        ...prevState,
        isOpenManageImpacts: false,
      }));
    }
    if (
      attributeDropdownRef.current &&
      !attributeDropdownRef.current.contains(event.target) &&
      isOpenDropdowns?.isOpenAttribute
    ) {
      setIsOpenDropdowns((prevState) => ({
        ...prevState,
        isOpenAttribute: false,
      }));
    }
  };
  useEffect(() => {
    document.addEventListener('mousedown', handleDropdownClick);
    return () => {
      document.removeEventListener('mousedown', handleDropdownClick);
    };
  }, [setIsOpenDropdowns]);

  return (
    <Stack
      ref={filterDropdownRef}
      alignItems="center"
      direction="row"
      flexWrap="nowrap"
      spacing={1}
    >
      {(showEditButtons || showAttributesInfo) && (
        <Stack
          direction="row"
          justifyContent="space-between"
          sx={{
            paddingLeft: theme.spacing(2.5),
            paddingTop: theme.spacing(2.5),
            paddingBottom: theme.spacing(2),
            ...sx,
          }}
        >
          {showEditButtons && isShowCheckbox && !programId ? (
            <Stack
              direction="row"
              justifyContent="center"
              alignItems="center"
              spacing={0}
              sx={{ paddingRight: theme.spacing(1.25) }}
            >
              <Stack
                direction="row"
                justifyContent="center"
                alignItems="center"
                sx={{
                  '.MuiButtonBase-root.MuiButton-root': {
                    minWidth: theme.spacing(6),
                    width: theme.spacing(6),
                    height: theme.spacing(6),
                    padding: 0,
                  },
                }}
              >
                {isShowCheckbox && (
                  <RoleBasedGuard allowedRoles={EditorAccess}>
                    <Tooltip
                      title="Delete"
                      enterNextDelay={500}
                      disableHoverListener={selected.length > 1 || selected.length === 0}
                    >
                      <Button
                        color="inherit"
                        size="small"
                        onClick={() => onDeleteSelected?.()}
                        disabled={
                          !enableBulkActions ||
                          (isDisabledDelete && selected.length > 1) ||
                          isLoadingDelete
                        }
                        sx={{
                          ':focus-visible': theme.accessibility.focusVisible(undefined, '-4px'),
                        }}
                      >
                        <DeleteIcon
                          color={
                            !(
                              enableBulkActions &&
                              !(isDisabledDelete && selected.length > 1) &&
                              !isLoadingDelete
                            )
                              ? theme.newPalette.neutrals[50] // Disabled color
                              : theme.newPalette.cmp.blue // Active color
                          }
                        />
                      </Button>
                    </Tooltip>
                  </RoleBasedGuard>
                )}
              </Stack>
              {enableBulkActions ? (
                <Typography>{`${selected.length} item${
                  selected.length === 1 ? '' : 's'
                } selected`}</Typography>
              ) : (
                <Typography
                  sx={{
                    display: 'flex',
                    paddingTop: theme.spacing(0.5),
                    fontSize: theme.vaTypography.button.s.fontSize,
                    color: theme.newPalette.texts[60],
                    fontFamily: theme.newTypography.fontFamilySecondary,
                    fontWeight: theme.vaTypography.button.s.fontWeight,
                    lineHeight: theme.vaTypography.button.s.lineHeight,
                  }}
                >
                  Delete selected
                </Typography>
              )}
            </Stack>
          ) : null}
        </Stack>
      )}

      {showFilter &&
        (showFiltersLoading ? (
          <Stack sx={{ width: '210px' }}>Loading...</Stack>
        ) : (
          <Box onClick={(e) => e.stopPropagation()}>
            <FilterDropdown
              title={title.filter}
              isOpen={Boolean(isOpenDropdowns?.isOpenFilter)}
              setIsOpenDropdowns={setIsOpenDropdowns!}
              filters={filters}
              definedFiltersCount={definedFiltersCount}
              filterOptions={filterOptions}
              tableRef={filterDropdownRef.current}
              setFilters={setFilters}
              state={state}
              isProjectId={!programId}
            />
          </Box>
        ))}
      {/* Invisible spacer element */}
      <Box sx={{ flexGrow: 1 }} />
      {showSearch && (
        <Box
          sx={{
            borderRadius: theme.spacing(1),
            position: 'relative',
            flexGrow: 0.3,
          }}
        >
          <TableSearch
            queryRef={searchRef}
            onChange={(event) => {
              if (handleOnSearch) handleOnSearch(event);
            }}
            sx={{ width: theme.spacing(40) }}
          />
        </Box>
      )}

      {handleClearFilter && (
        <Box
          sx={{
            borderRadius: theme.spacing(1),
            position: 'relative',
            flexGrow: 0.2,
            display: 'flex',
            justifyContent: 'flex-end',
            marginRight: '10px!important',
            minWidth: '139px !important',
          }}
        >
          <FilledButton
            onClick={() => {
              handleClearFilter(true);
            }}
            disabled={disableClearFilter}
            sx={{
              display: 'inline-flex',
              justifyContent: 'center',
              fontSize: theme.newTypography.body.regular.s.fontSize,
              height: theme.spacing(5),
              fontFamily: 'Graphik',
              lineHeight: '19.6px',
              paddingLeft: '10px',
              paddingRight: '10px',
              fontWeight: theme.newTypography.fontWeightMedium,
            }}
            aria-label={title.clearColumnFIlter}
          >
            {title.clearColumnFIlter}
          </FilledButton>
        </Box>
      )}
      <Box
        sx={{
          borderRadius: theme.spacing(1),
          position: 'relative',
          filter: !isOpenDropdowns?.isOpenAttribute ? '' : '',
          background:
            isOpenDropdowns?.isOpenAttribute && definedFiltersCount > 0
              ? alpha(theme.newPalette.cmp.blue, 0.33)
              : theme.newPalette.surface[96],
        }}
      >
        <Box ref={attributeDropdownRef} onClick={(e) => e.stopPropagation()}>
          <AddAttributeDropdownManageAttribute
            title={title.manageAttribute}
            state={state}
            handleClick={handleAttributesClick}
            setIsOpenDropdowns={setIsOpenDropdowns}
            isOpen={Boolean(isOpenDropdowns?.isOpenAttribute)}
            tableRef={filterDropdownRef.current}
            disabledItem={disabledItem}
            type={type}
            handleGetTableDataForActiveColumns={handleGetTableDataForActiveColumns}
          />
        </Box>
      </Box>
      {showManageImpact && isEditorAccess && (
        <Box
          sx={{
            marginLeft: 'auto',
            borderRadius: theme.spacing(1),
            position: 'relative',
            height: '52px',
            filter: !isOpenDropdowns?.isOpenManageImpacts ? '' : '',
            background:
              isOpenDropdowns?.isOpenManageImpacts && definedFiltersCount > 0
                ? alpha(theme.newPalette.cmp.blue, 0.33)
                : theme.newPalette.surface[96],
          }}
          alignContent="center"
        >
          <Box ref={actionsDropdownRef} onClick={(e) => e.stopPropagation()}>
            <ActionsDropdown
              title={title.impacts}
              isOpen={Boolean(isOpenDropdowns?.isOpenManageImpacts)}
              setIsOpenDropdowns={setIsOpenDropdowns}
              altTrailingIcon
              showPlusIcon={false}
              elementsData={elementsData}
            />
          </Box>
        </Box>
      )}
    </Stack>
  );
};
