/* eslint-disable arrow-body-style */
// react
import React, { useMemo, useState, useEffect, useRef } from 'react';

// next
import { useRouter } from 'next/navigation';

// mui
import {
  Stack,
  Fade,
  Box,
  useTheme,
  TableContainer,
  styled,
  Typography,
  SortDirection,
  CircularProgress,
  Grid,
  Alert,
} from '@mui/material';

// static
import {
  communicationsTableHeader,
  fadeInTimeout,
  noDataMessageCommunicationsContent,
  isTableLoadingMessage,
} from 'src/_cmp_static';
import { DISABLED_MANAGE_ITEM_CE } from 'src/_cmp_static/_validation_modal';

// components
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { DropdownButtonsState, TableListSearch } from '@/stories/components/TableListSearch';
import { CustomTable } from '@/stories/components/CustomTable';
import { FilterOptionProps } from '@/stories/components/DropdownButton';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import { cellStylesProgramCommunication } from '@/[programId]/change-interventions/TableStyles';

// hooks
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import { useSelection } from 'src/hooks/useSelection';
import useProgramCommunications from 'src/hooks/backend/useProgramCommunications';
import useSearch from 'src/hooks/useSearch';
import useUserPreference from 'src/hooks/backend/useUserPreference';
import useAuth from 'src/hooks/useAuth';

// types
import { CommunicationFilters, ProgramCommunicationState } from 'src/@types/communication';
import { LevelType } from 'src/@types/global';
import { initialCommsColMinWidth } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-table)/TableStyles';

// utils
import { formatDate } from 'src/utils/formatTime';

// constants
import { TableType } from 'src/constants/commonValues';

// validator
import {
  CommsTableConfig,
  ProgramCommsTableData,
} from 'src/validator/communications/communications';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setProgramCommunicationTableConfig,
  updateActiveColumns,
} from 'src/redux/slices/programCommunication';
import { dispatch } from 'src/redux/store';
import { setUserPreferenceTableData } from 'src/redux/slices/userPreferenceTable';
import { setCommunicationsFiler } from 'src/redux/slices/program';
import { TableDataLoadingMessage } from '@/stories/components/NoDataMessage/TableDataLoadingMessage';
import { PageType } from 'src/@types/organizationFilters';

interface ICETable {
  programId: string;
  hideDescription: boolean;
  filterCriteria?: string[][];
}

interface FilterOptions {
  columnName: string;
  options: string[] | number[] | null;
  type: 'checkbox';
  subtitle: string;
}

export const useCommsIds = (comms: ProgramCommsTableData[] | null = []) =>
  useMemo(() => (comms !== null ? comms.map((comm) => comm.id) : []), [comms]);

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.body.regular.s,
}));

export const CETable: React.FC<ICETable> = ({ programId, hideDescription, filterCriteria }) => {
  const theme = useTheme();
  const router = useRouter();

  const {
    programCommunicationTable,
    isLoadingProgramCommunicationsTable,
    isValidatingProgramCommunicationsTable,
    errorProgramCommunicationTable,
    onApplyClickThroughManageColoumn,
  } = useProgramCommunications(programId, {});

  const [isOpenDropdowns, setIsOpenDropdowns] = useState<DropdownButtonsState>({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });

  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
    pageType: PageType.Communications,
  });

  const { clientLabel } = useClientLabel();

  const programCommsSearch = useSearch<CommunicationFilters>();
  const programCommsIds = useCommsIds(programCommunicationTable);
  const programCommsSelection = useSelection<string>(programCommsIds);

  const commsState = useSelector((state: TRootState) => state.programCommunication);
  const preferanceTableState = useSelector(
    (state: any) => state.userPreferenceTable?.userPreferenceTableData?.columns?.activeColumns
  );

  const ceProgramTableData: ProgramCommsTableData[] = programCommunicationTable || [];
  const [clearColumnFilter, setClearColumnFilter] = useState<boolean>(false);
  const [disableClearFilter, setDisableClearFilter] = useState<boolean>(true);
  const [filteredItems, setFilteredItems] = useState<ProgramCommsTableData[]>([]);
  // Custom table data setting
  const [filterColumn, setFilterColumn] = useState<string[]>([]);
  const [filterData, setFilterData] = useState<string[][]>([]);
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<string[][]>([]);
  const ceProgramTableConfig: CommsTableConfig = commsState.programCommunicationTableConfig || null;
  const { presistUserPreference } = useUserPreference();
  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;
  const [filteredActiveColumns, setFilteredActiveColumns] = useState<string[]>([]);
  const [isPreferredSet, setIsPreferredSet] = useState<boolean>(false);
  const preferredDataItem = useRef<CommsTableConfig | null>(null);
  const userPreferenceTableDataItem = useSelector((state: TRootState) => state.userPreferenceTable);
  const [isFreezeConfig, setIsFreezeConfig] = useState<boolean>(false);
  const [columnWidthsConfig, setColumnWidthsConfig] = useState(initialCommsColMinWidth);

  const [isOnApplyLoading, setIsOnApplyLoading] = useState<boolean>(false);
  const [flickTable, setFlickTable] = useState<boolean>(false);

  const programState = useSelector((state: TRootState) => state.program);
  useEffect(() => {
    const fetchUserTablePreference = () => {
      const newColumnWidthsConfig = { ...columnWidthsConfig };
      if (ceProgramTableConfig !== null && ceProgramTableConfig?.activeColumns) {
        const activeColumnData = ceProgramTableConfig.activeColumns.map((column, index) => {
          if (index === 0 && column.isFreeze === true) {
            setIsFreezeConfig(column.isFreeze);
          }
          if (column.columnWidth) {
            newColumnWidthsConfig[column.name] = column.columnWidth;
          }
          return column.name;
        });
        setColumnWidthsConfig(newColumnWidthsConfig);
        dispatch(updateActiveColumns(activeColumnData));
        if (ceProgramTableConfig?.sortBy && ceProgramTableConfig?.sortDir) {
          programCommsSearch.setState((prevState) => ({
            ...prevState,
            sortBy: ceProgramTableConfig?.sortBy,
            sortDir: ceProgramTableConfig?.sortDir as SortDirection,
          }));
        }
        setIsPreferredSet(true);
      }
    };
    fetchUserTablePreference();
  }, [commsState.programCommunicationTableConfig]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setProgramCommunicationTableConfig(null));
        setIsPreferredSet(false);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setProgramCommunicationTableConfig(null));
        setIsPreferredSet(false);
      }
    };
  }, []);

  useEffect(() => {
    if (ceProgramTableConfig != null) {
      const activeColumnData =
        filteredActiveColumns.length > 0 ? filteredActiveColumns : commsState?.activeColumns;
      if (filteredActiveColumns.length || !preferanceTableState?.length) {
        const refinedActiveColumn = activeColumnData.map((column, index) => {
          return {
            name: column,
            isFreeze: index === 0 ? isFreezeConfig : false,
            columnWidth: columnWidthsConfig[column],
          };
        });
        preferredDataItem.current = {
          activeColumns: refinedActiveColumn,
          sortBy: programCommsSearch.state.sortBy,
          sortDir: programCommsSearch.state.sortDir as SortDirection,
        };
        dispatch(
          setUserPreferenceTableData({
            userInfoUId,
            table: 'Communication',
            level: LevelType.PROGRAM, // as per component
            columns: preferredDataItem.current,
          })
        );
      }
    }
  }, [
    filteredActiveColumns,
    programCommsSearch.state.sortBy,
    programCommsSearch.state.sortDir,
    isFreezeConfig,
    columnWidthsConfig,
  ]);

  useEffect(() => {
    if (clearColumnFilter) {
      setFilterColumn([]);
      setFilterData([]);
    }
  }, [clearColumnFilter]);

  const filterGroup: FilterOptions[] = [
    {
      columnName: 'id',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.id)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'ID',
    },
    {
      columnName: 'communicationId',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.communicationId)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Communication Id',
    },
    {
      columnName: 'title',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.title)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Title',
    },
    {
      columnName: 'subtitle',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.subtitle)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Subtitle',
    },
    {
      columnName: 'communicationStatus',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.communicationStatus)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Status',
    },
    {
      columnName: 'date',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => (item?.date ? formatDate(item.date) : item.date))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Start Date',
    },
    {
      columnName: 'endDate',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => (item?.endDate ? formatDate(item.endDate) : item.endDate))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'End Date',
    },
    {
      columnName: 'channelMedium',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.channelMedium)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Channel / Medium',
    },
    {
      columnName: 'owner',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.owner?.split(';').map((name) => name.trim()))
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Owner',
    },
    {
      columnName: 'frequency',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.frequency)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Frequency',
    },
    {
      columnName: 'level01Ids',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.level01Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level01,
    },
    {
      columnName: 'level02Ids',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.level02Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level02,
    },
    {
      columnName: 'level03Ids',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.level03Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level03,
    },
    {
      columnName: 'stakeholderGroups',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.stakeholderGroups)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level04,
    },
    {
      columnName: 'changeImpacts',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.changeImpacts)
            .filter((value) => value !== null && value !== undefined && !isNaN(value))
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Change Impacts',
    },
    {
      columnName: 'priority',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.priority)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Priority',
    },
    {
      columnName: 'approver',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.approver)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Approver',
    },
    {
      columnName: 'senderOrganizer',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.senderOrganizer)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Sender / Organizer',
    },
    {
      columnName: 'locations',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.locations)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location1,
    },
    {
      columnName: 'location2Ids',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.location2Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location2,
    },
    {
      columnName: 'location3Ids',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.location3Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location3,
    },
    {
      columnName: 'workstreams',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => [item?.workstreams])
            .flat(Infinity)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Workstreams',
    },
    {
      columnName: 'internalExternal',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.internalExternal)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Internal / External',
    },
    {
      columnName: 'legalPOC',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.legalPOC)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Requires Legal Point of Contact',
    },
    {
      columnName: 'contentSources',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.contentSources)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Content Source',
    },
    {
      columnName: 'engagement',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.engagement)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Engagement Level',
    },
    {
      columnName: 'languages',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.languages)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Languages',
    },
    {
      columnName: 'contentEventType',
      options: [
        ...new Set(
          ceProgramTableData
            .flatMap((item) => item?.contentEventType)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Content / Event Types',
    },
    {
      columnName: 'persona',
      options: [
        ...new Set(
          ceProgramTableData
            .map((item) => item?.persona?.map((level) => level?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Persona',
    },
  ].filter(
    (filterOption): filterOption is FilterOptionProps =>
      filterOption.options.length > 0 && filterOption.type === 'checkbox'
  );

  const onColumnFilterChange = (e: boolean) => {
    setClearColumnFilter(e);
  };

  const applyFilter = (criteriaLength, filterCriteria) => {
    if (criteriaLength > 0) {
      setFilterColumn(['communicationId']);
      setFilterData(filterCriteria || []);
      const allValue = ceProgramTableData?.map((item) => item.communicationId).sort() || [];
      setFilterColumnsAllValue([allValue]);
    }
  };

  useEffect(() => {
    const criteriaLength = filterCriteria?.length || 0;
    applyFilter(criteriaLength, filterCriteria);
  }, [filterCriteria]);

  useEffect(() => {
    const commsFilter = programState.communicationsFiler;
    const criteriaLength = commsFilter?.length || 0;
    const filterCriteriaData = [commsFilter];
    applyFilter(criteriaLength, filterCriteriaData);
  }, [programState.communicationsFiler]);

  useEffect(() => {
    if (filterColumn.length && filterData.length) {
      if (onColumnFilterChange) onColumnFilterChange(false);

      const stringColumns = [
        'title',
        'communicationStatus',
        'channelMedium',
        'owner',
        'senderOrganizer',
        'projectName',
        'approver',
        'priority',
        'engagement',
        'contentSources',
        'legalPOC',
        'internalExternal',
        'frequency',
        'communicationId',
      ];
      let filteredData: ProgramCommsTableData[] = [];
      const filterItems = () => {
        filteredData = filteredData.length ? filteredData : ceProgramTableData;

        filterColumn.forEach((fcItem, indeOfFcItem) => {
          if (stringColumns.includes(fcItem)) {
            // strings;
            const newItems: ProgramCommsTableData[] = filteredData.filter(
              (item: ProgramCommsTableData) => {
                const option =
                  fcItem === 'owner' || fcItem === 'approver'
                    ? item[fcItem]?.split('|').filter((val) => val.trim())
                    : item[fcItem];
                if (!option)
                  return programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);
                if (option.length > 0) {
                  return fcItem === 'owner' || fcItem === 'approver'
                    ? option.some(
                        (element) =>
                          filterData[indeOfFcItem].includes(element) ||
                          programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                      )
                    : filterData[indeOfFcItem].includes(option) ||
                        programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);
                }
                return (
                  filterData[indeOfFcItem].includes(option) ||
                  programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                );
              }
            );
            filteredData = newItems;
          } else if (['date', 'endDate'].includes(fcItem)) {
            // date strings
            const newItems: ProgramCommsTableData[] = filteredData.filter(
              (item: ProgramCommsTableData) => {
                const option = item[fcItem];
                if (programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option))
                  return true;
                if (option?.length > 0) {
                  const value = formatDate(option);
                  return filterData[indeOfFcItem].includes(value);
                }
                return false;
              }
            );
            filteredData = newItems;
          } else if (fcItem === 'persona') {
            // object array
            const newItems: ProgramCommsTableData[] = filteredData.filter(
              (item: ProgramCommsTableData) => {
                const valueArr = item[fcItem];
                if (
                  Array.isArray(valueArr) &&
                  valueArr.length > 0 &&
                  valueArr.every(
                    (val) =>
                      typeof val === 'object' &&
                      val !== null &&
                      typeof val.name === 'string' &&
                      val.name.trim().length > 0
                  )
                )
                  return valueArr.some(
                    (obj) =>
                      filterData[indeOfFcItem].includes(obj.name) ||
                      programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], obj.name)
                  );

                return programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
              }
            );
            filteredData = newItems;
          } else {
            // string array
            const newItems: ProgramCommsTableData[] = filteredData.filter(
              (item: ProgramCommsTableData) => {
                const valueArr = item[fcItem];
                if (
                  Array.isArray(valueArr) &&
                  valueArr.length > 0 &&
                  valueArr.every((val) => typeof val === 'string')
                )
                  return valueArr.some(
                    (element) =>
                      filterData[indeOfFcItem].includes(element) ||
                      programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                  );
                return programCommsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
              }
            );

            filteredData = newItems;
          }
        });
        return filteredData;
      };

      const filteredItemsData = filterItems();
      setFilteredItems(filteredItemsData);
    } else if (programCommunicationTable) {
      setFilteredItems(ceProgramTableData);
    }
  }, [filterData, programCommunicationTable]);

  const getRefineItems = useMemo(() => {
    const hasFilters = Object.values(programCommsSearch.state.filters)
      .flat(2)
      .some((value) => value !== undefined);
    const hasSearch =
      programCommsSearch.state.searchValue && programCommsSearch.state.searchValue.length > 0;
    if (hasFilters || hasSearch) {
      const filteredTable = hasFilters
        ? filteredItems.filter((item) => {
            const filters = programCommsSearch.state.filters;

            const titleFilter = filters.title || '';
            const channelMediumFilter = filters.channelMedium || '';
            const contentEventTypeFilter = filters.contentEventType || [];
            const stakeholderGroupsFilter = filters.stakeholderGroups || [];
            const level03IdsFilter = filters.level03Ids || [];
            const level02IdsFilter = filters.level02Ids || [];
            const level01IdsFilter = filters.level01Ids || [];
            const dateFilter = filters.date || '';
            const endDateFilter = filters.endDate || '';
            const communicationStatusFilter = filters.communicationStatus || '';
            const priorityFilter = filters.priority || '';
            const ownerFilter = filters.owner || '';
            const frequencyFilter = filters.frequency || '';
            const engagementFilter = filters.engagement || '';
            const legalPOCFilter = filters.legalPOC || '';
            const location1Filter = filters.locations || [];
            const location2Filter = filters.location2Ids || [];
            const location3Filter = filters.location3Ids || [];
            const approverFilter = filters.approver || '';
            const senderOrganizerFilter = filters.senderOrganizer || '';
            const internalExternalFilter = filters.internalExternal || '';
            const languagesFilter = filters.languages || [];
            const contentSourcesFilter = filters.contentSources || '';
            const changeImpactsFilter = filters.changeImpacts || '';
            const workstreamsFilter = filters.workstreams || [];
            const personaFilter = filters.persona || [];

            const filtersList = {
              matchTitle: titleFilter.length > 0 && item?.title && titleFilter.includes(item.title),
              matchChannelMedium:
                channelMediumFilter.length > 0 &&
                item.channelMedium &&
                channelMediumFilter.includes(item.channelMedium),
              matchContentEventTypeFilter:
                contentEventTypeFilter.filter((contentEventType) => contentEventType !== null)
                  .length > 0 &&
                [item.contentEventType]
                  .flat(2)
                  .some((contentEventType) =>
                    contentEventTypeFilter.includes(contentEventType as string)
                  ),
              matchStakeholderGroup:
                stakeholderGroupsFilter.filter((stakeholder) => stakeholder !== null).length > 0 &&
                [item.stakeholderGroups]
                  .flat(2)
                  .some((stakeholder) => stakeholderGroupsFilter.includes(stakeholder as string)),
              matchLevel03:
                level03IdsFilter?.filter((level03) => level03 !== null).length > 0 &&
                [item.level03Ids]
                  .flat(2)
                  .some((level03) => level03IdsFilter.includes(level03 as string)),
              matchLevel02:
                level02IdsFilter?.filter((level02) => level02 !== null).length > 0 &&
                [item.level02Ids]
                  .flat(2)
                  .some((level02) => level02IdsFilter.includes(level02 as string)),
              matchLevel01:
                level01IdsFilter?.filter((level01) => level01 !== null).length > 0 &&
                [item.level01Ids]
                  .flat(2)
                  .some((level01) => level01IdsFilter.includes(level01 as string)),
              matchDate:
                dateFilter.length > 0 && item.date && dateFilter.includes(formatDate(item.date)),
              matchEndDate:
                endDateFilter.length > 0 &&
                item.endDate &&
                item?.endDate !== null &&
                endDateFilter.includes(formatDate(item.endDate)),
              matchCommunicationStatus:
                communicationStatusFilter.length > 0 &&
                item.communicationStatus &&
                communicationStatusFilter.includes(item.communicationStatus),
              matchPriority:
                priorityFilter.length > 0 &&
                item.priority &&
                priorityFilter.includes(item.priority),
              matchOwner: ownerFilter.length > 0 && ownerFilter.includes(item.owner as string),
              matchFrequency:
                frequencyFilter.length > 0 && frequencyFilter.includes(item.frequency as string),
              matchEngagement:
                engagementFilter?.length > 0 &&
                engagementFilter.includes(item.engagement as string),
              matchLegalPOC:
                legalPOCFilter.length > 0 && legalPOCFilter.includes(item.legalPOC as string),
              matchLocation1:
                Array.isArray(location1Filter) &&
                location1Filter.filter((location1) => location1 !== null).length > 0 &&
                [item.locations]
                  .flat(2)
                  .some((location1) => location1Filter.includes(location1 as string)),
              matchLocation2:
                Array.isArray(location2Filter) &&
                location2Filter.filter((location2) => location2 !== null).length > 0 &&
                [item.location2Ids]
                  .flat(2)
                  .some((location2) => location2Filter.includes(location2 as string)),
              matchLocation3:
                Array.isArray(location3Filter) &&
                location3Filter.filter((location3) => location3 !== null).length > 0 &&
                [item.location3Ids]
                  .flat(2)
                  .some((location3) => location3Filter.includes(location3 as string)),
              matchApprover:
                approverFilter.length > 0 && approverFilter.includes(item.approver as string),
              matchSenderOrganizer:
                senderOrganizerFilter.length > 0 &&
                senderOrganizerFilter.includes(item.senderOrganizer as string),
              matchInternalExternal:
                internalExternalFilter.length > 0 &&
                internalExternalFilter.includes(item.internalExternal as string),
              matchLanguages:
                languagesFilter?.filter((language) => language !== null).length > 0 &&
                [item.languages]
                  .flat(2)
                  .some((language) => languagesFilter.includes(language as string)),
              matchContentSources:
                contentSourcesFilter.length > 0 &&
                contentSourcesFilter.includes(item.contentSources as string),
              matchChangeImpacts:
                changeImpactsFilter?.length > 0 &&
                changeImpactsFilter.includes(item.changeImpacts?.toString() as string),
              matchWorkstreams:
                workstreamsFilter.filter((workstream) => workstream !== null).length > 0 &&
                [item.workstreams]
                  .flat(2)
                  .some((workstream) => workstreamsFilter.includes(workstream as string)),
              matchPersona:
                Array.isArray(personaFilter) &&
                personaFilter.filter((persona) => persona !== null).length > 0 &&
                [item.persona]
                  .flat(2)
                  .some((persona) => personaFilter.includes(persona?.name as string)),
            };

            const checkFiltersMatch = Object.values(filtersList).some((value) => value === true);

            return checkFiltersMatch;
          })
        : filteredItems;
      const searchValue = programCommsSearch.state.searchValue?.toLowerCase();
      if (hasSearch && searchValue) {
        const exactSearch = filteredTable?.filter((option) =>
          commsState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option.hasOwnProperty(key) && option[key]
                  ? formatDate(option[key] as string | number | Date)
                  : null
                : Array.isArray(option[key])
                  ? option[key].map((org) => org.name)
                  : option[key];
            if (Array.isArray(value)) {
              return value?.some((val) =>
                searchValue
                  .trimEnd()
                  .trimStart()
                  .split(' ')
                  .every((word) => {
                    const regex = new RegExp(`\\b${word.toLowerCase()}\\b`, 'i');
                    const stringVal = String(val).toLowerCase();
                    return regex.test(stringVal) && stringVal.startsWith(word);
                  })
              );
            }
            return (
              value !== null &&
              searchValue
                .trimEnd()
                .trimStart()
                .split(' ')
                .every((word) => {
                  const regex = new RegExp(`\\b${word.toLowerCase()}\\b`, 'i');
                  const stringVal = String(value).toLowerCase();
                  return regex.test(stringVal) && stringVal.startsWith(word);
                })
            );
          })
        );
        const startsWithSearch = filteredTable?.filter((option) =>
          commsState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option.hasOwnProperty(key) && option[key]
                  ? formatDate(option[key] as string | number | Date)
                  : null
                : Array.isArray(option[key])
                  ? option[key].map((org) => org.name)
                  : option[key];
            if (Array.isArray(value)) {
              return value?.some((val) =>
                String(val)
                  .toLowerCase()
                  .startsWith(searchValue.trimEnd().trimStart().toLowerCase())
              );
            }
            return String(value)
              .toLowerCase()
              .startsWith(searchValue.trimEnd().trimStart().toLowerCase());
          })
        );
        const partialSearch = filteredTable?.filter((option) =>
          commsState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option.hasOwnProperty(key) && option[key]
                  ? formatDate(option[key] as string | number | Date)
                  : null
                : Array.isArray(option[key])
                  ? option[key].map((org) => org.name)
                  : option[key];
            if (Array.isArray(value)) {
              return value?.some(
                (val) =>
                  searchValue !== undefined &&
                  searchValue
                    .trimEnd()
                    .trimStart()
                    .split(' ')
                    .every((word, index, array) => {
                      if (index === array.length - 1) {
                        return (
                          String(val).toLowerCase().startsWith(word) ||
                          String(val).toLowerCase().includes(word)
                        );
                      }
                      return (
                        String(` ${val} `).toLowerCase().startsWith(` ${word} `) ||
                        String(` ${val} `).toLowerCase().includes(` ${word} `)
                      );
                    })
              );
            }
            return (
              value !== null &&
              searchValue !== undefined &&
              searchValue
                .trimEnd()
                .trimStart()
                .split(' ')
                .every((word, index, array) => {
                  if (index === array.length - 1) {
                    return (
                      String(value).toLowerCase().startsWith(word) ||
                      String(value).toLowerCase().includes(word)
                    );
                  }
                  return (
                    String(` ${value} `).toLowerCase().startsWith(` ${word} `) ||
                    String(` ${value} `).toLowerCase().includes(` ${word} `)
                  );
                })
            );
          })
        );
        return [
          ...exactSearch,
          // eslint-disable-next-line no-unsafe-optional-chaining
          ...startsWithSearch?.filter((item) => !exactSearch.includes(item)),
          // eslint-disable-next-line no-unsafe-optional-chaining
          ...partialSearch?.filter(
            (item) => !exactSearch.includes(item) && !startsWithSearch.includes(item)
          ),
        ];
      }
    }
    return filteredItems;
  }, [programCommsSearch.state, filteredItems]);

  const { page, rowsPerPage } = programCommsSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const handleOnRowClick = (e, item: ProgramCommsTableData) => {
    const eTargetId = e.target.id;
    if (!eTargetId?.toLowerCase().includes('checkbox')) {
      const comms = programCommunicationTable?.find((ci) => ci.id === item.id);
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${comms?.projectId}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}/${comms?.id}`
      );
    }
  };
  const handleGetTableDataForActiveColumns = async (activeColumns) => {
    setIsOnApplyLoading(true);
    await onApplyClickThroughManageColoumn(activeColumns);
    dispatch(updateActiveColumns(activeColumns));
    setIsOnApplyLoading(false);
    setFlickTable(true);
    setTimeout(() => {
      setFlickTable(false);
    }, 0);
  };

  const handleClearFilter = (e: boolean) => {
    setDisableClearFilter(e);
    setClearColumnFilter(e);
  };

  const showCommsTable =
    programCommunicationTable && programCommunicationTable?.length > 0 ? (
      <TableContainer
        id="ceTable"
        sx={{
          backgroundColor: 'transparent',
          zIndex: 2,
          padding: theme.spacing(0.25, 0, 0, 0.25),
          minHeight: '600px',
        }}
      >
        {isOnApplyLoading && (
          <Alert
            icon={
              <CircularProgress
                sx={{
                  color: theme.newPalette.info[50],
                }}
                thickness={10}
              />
            }
            style={{
              backgroundColor: theme.newPalette.info[90],
              alignItems: 'center',
              marginBottom: '32px',
            }}
          >
            <Typography align="center" sx={{ color: theme.newPalette.info[30] }}>
              Updating column information
            </Typography>
          </Alert>
        )}
        <TableListSearch<CommunicationFilters, ProgramCommunicationState>
          updateActiveColumns={updateActiveColumns}
          onFiltersChange={programCommsSearch.handleFiltersChange}
          showManageImpact={false}
          filterOptions={filterGroup as FilterOptionProps[]}
          state={commsState}
          isOpenDropdowns={isOpenDropdowns}
          setIsOpenDropdowns={setIsOpenDropdowns}
          showFilter={false}
          showFiltersLoading={false}
          handleOnSearch={programCommsSearch.handleSearch}
          showSearch
          disableClearFilter={disableClearFilter}
          handleClearFilter={handleClearFilter}
          disabledItem={DISABLED_MANAGE_ITEM_CE}
          programId={programId}
          type={TableType.COMMUNICATIONS}
          handleGetTableDataForActiveColumns={handleGetTableDataForActiveColumns}
        />
        {!flickTable && (
          <CustomTable
            count={getRefineItems.length}
            items={programCommsSearch.applySorting(getRefineItems).slice(startIndex, endIndex)}
            commsItems={getRefineItems}
            clearColumnFilter={clearColumnFilter}
            onColumnFilterChange={onColumnFilterChange}
            state={commsState}
            onDeselectOne={programCommsSelection.handleDeselectOne}
            onPageChange={programCommsSearch.handlePageChange}
            onRowsPerPageChange={programCommsSearch.handleRowsPerPageChange}
            onSelectOne={programCommsSelection.handleSelectOne}
            onSortChange={programCommsSearch.handleSortChange}
            sortBy={programCommsSearch.state.sortBy}
            sortDir={programCommsSearch.state.sortDir}
            page={programCommsSearch.state.page}
            rowsPerPage={programCommsSearch.state.rowsPerPage}
            selected={programCommsSelection.selected}
            shouldBlur={
              isOpenDropdowns.isOpenFilter ||
              isOpenDropdowns.isOpenManageImpacts ||
              isOpenDropdowns.isOpenAttribute
            }
            cellStyles={cellStylesProgramCommunication()}
            handleOnRowClick={handleOnRowClick}
            showResultPerPage
            type={TableType.COMMUNICATIONS}
            isDisabledDelete
            isShowCheckbox={false}
            filterColumn={filterColumn}
            handleFilterColumn={setFilterColumn}
            filterData={filterData}
            handleFilterData={setFilterData}
            isSortingEnable
            isFilterEnable
            setDisableClearFilter={setDisableClearFilter}
            setFilteredActiveColumns={setFilteredActiveColumns}
            isPreferredSet={isPreferredSet}
            isFreezeConfig={isFreezeConfig}
            setIsFreezeConfig={setIsFreezeConfig}
            columnWidthsConfig={columnWidthsConfig}
            setColumnWidthsConfig={setColumnWidthsConfig}
            defaultFilterColumnsAllValue={filterColumnsAllValue}
          />
        )}
      </TableContainer>
    ) : (
      <NoDataMessage
        programId={programId}
        content={noDataMessageCommunicationsContent.table}
        isLoadingError
      />
    );

  const showCommsContent = errorProgramCommunicationTable ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageCommunicationsContent.table}
      isLoadingError
    />
  ) : (
    showCommsTable
  );

  useEffect(() => {
    return () => {
      dispatch(setCommunicationsFiler([])); // Dispatching action to clear the Redux state
    };
  }, [dispatch]);

  return (
    <Fade in unmountOnExit>
      <Box id="CITable" sx={{ mt: theme.spacing(17.5) }}>
        <Stack>
          <SectionTitle
            title={communicationsTableHeader?.title}
            subtitle={communicationsTableHeader?.subtitle}
            hideDescription={hideDescription}
          />
          <SkeletonLoading
            variant={SkeletonLoadingType.TABLE}
            crossFadeChildren
            fadeInTimeout={fadeInTimeout}
            sx={{ mt: theme.spacing(4) }}
          >
            {isLoadingProgramCommunicationsTable ||
            isValidatingProgramCommunicationsTable ||
            isLoadingReferenceData ||
            isValidatingReferenceData ? (
              <TableDataLoadingMessage
                programId={programId}
                title={isTableLoadingMessage.title}
                subTitle={isTableLoadingMessage.subtitle}
                isTableLoading
                type={TableType.COMMUNICATIONS}
              />
            ) : !isLoadingProgramCommunicationsTable && errorProgramCommunicationTable !== '' ? (
              <NoDataMessage
                programId={programId}
                content={noDataMessageCommunicationsContent.table}
                isLoadingError
              />
            ) : (
              showCommsContent
            )}
          </SkeletonLoading>
        </Stack>
      </Box>
    </Fade>
  );
};
