/* eslint-disable no-else-return */

'use client';

// react
import React, { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';

// next
import { useRouter } from 'next/navigation';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import {
  setCommunicationTableConfig,
  updateActiveColumns,
  updateCommunicationTableData,
} from 'src/redux/slices/communication';
import { addNotification } from 'src/redux/slices/notification';
import { dispatch } from 'src/redux/store';
import { updateInsightsCards } from 'src/redux/slices/calculations';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProjectCommunicationBatchDelete from 'src/hooks/backend/useProjectCommunicationBatchDelete';
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useRoles from 'src/hooks/useRoles';
import useSearch from 'src/hooks/useSearch';
import { useSelection } from 'src/hooks/useSelection';

// components
import {
  cellStylesCommunication,
  initialCommsColMinWidth,
} from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/(ce-table)/TableStyles';
import DeletionModal from '@/stories/components/DeletionModal/DeletionModal';
import { FilterOptionProps } from '@/stories/components/DropdownButton';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import { NotificationAlert } from '@/stories/components/Notification';
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { DropdownButtonsState, TableListSearch } from '@/stories/components/TableListSearch';
import { CustomTable } from 'src/stories/components/CustomTable';

// types
import { CommunicationFilters, CommunicationState } from 'src/@types/communication';
import { LevelType } from 'src/@types/global';

// validator
import { CommsTableConfig, CommsTableData } from 'src/validator/communications/communications';

// constants
import { TableType } from 'src/constants/commonValues';

// mui
import {
  Box,
  Fade,
  SortDirection,
  Stack,
  SxProps,
  TableContainer,
  useTheme,
  CircularProgress,
  Typography,
  Alert,
} from '@mui/material';

// utils
import { formatDate } from 'src/utils/formatTime';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// auth
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// static
import {
  communicationsTableHeader,
  fadeInTimeout,
  noDataMessageCommunicationsContent,
  isTableLoadingMessage,
} from 'src/_cmp_static';
import {
  ceTblDeleteErrorMessage,
  ceTblDeleteSuccessMessage,
  deleteCommunication,
  DISABLED_MANAGE_ITEM_CE,
} from 'src/_cmp_static/_validation_modal';
import useAuth from 'src/hooks/useAuth';
import useUserPreference from 'src/hooks/backend/useUserPreference';
import { setUserPreferenceTableData } from 'src/redux/slices/userPreferenceTable';
import { setCommunicationsFiler } from 'src/redux/slices/program';
import { TableDataLoadingMessage } from '@/stories/components/NoDataMessage/TableDataLoadingMessage';
import { PageType } from 'src/@types/organizationFilters';

interface FilterOptions {
  columnName: string;
  options: string[] | number[] | null;
  type: 'checkbox';
  subtitle: string;
}

interface ICommsTable {
  programId: string;
  projectId: string;
  hideDescription: boolean;
  sx?: SxProps;
  showContent?: boolean;
  filterCriteria?: string[][];
}

export const useCommsIds = (communication: CommsTableData[] | null = []) =>
  useMemo(
    () => (communication !== null ? communication.map((comm) => comm.id) : []),
    [communication]
  );

const CommsTable: React.FC<ICommsTable> = ({
  programId,
  projectId,
  hideDescription,
  sx,
  showContent,
  filterCriteria,
}) => {
  const router = useRouter();
  const theme = useTheme();
  const { clientLabel } = useClientLabel();
  const { roleProvidesAccess } = useRoles();
  const [isManageEnabled] = useState<boolean>(roleProvidesAccess(ProjectEditorAccess));
  const [clearColumnFilter, setClearColumnFilter] = useState<boolean>(false);
  const [disableClearFilter, setDisableClearFilter] = useState<boolean>(true);
  const [filteredItems, setFilteredItems] = useState<CommsTableData[]>([]);
  // Custom table data setting
  const [filterColumn, setFilterColumn] = useState<string[]>([]);
  const [filterData, setFilterData] = useState<string[][]>([]);
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<string[][]>([]);
  const categoryState = useSelector((state: TRootState) => state.calculations.navigationCategory);
  const preferanceTableState = useSelector(
    (state: any) => state.userPreferenceTable?.userPreferenceTableData?.columns?.activeColumns
  );

  const {
    communicationTable,
    isLoadingProjectCommunicationsTable,
    isValidatingProjectCommunicationsTable,
    errorCommunicationTable,
    mutateCommsInsights,
    mutateCommsRecommendationRibbon,
    mutateCommsRecommendations,
    onApplyClickThroughManageColoumn,
  } = useProjectCommunications(projectId, categoryState);
  const { ceBatchDelete } = useProjectCommunicationBatchDelete(projectId);

  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.Communications,
  });

  // store
  const commsSearch = useSearch<CommunicationFilters>();
  const [isOpenDropdowns, setIsOpenDropdowns] = useState<DropdownButtonsState>({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);
  const [isLoadingDeleteConfirm, setIsLoadingDeleteConfirm] = useState<boolean>(false);

  const { page, rowsPerPage, sortBy, sortDir } = commsSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const ceTableData: CommsTableData[] = communicationTable || [];

  const communicationState = useSelector((state: TRootState) => state.communication);
  const ceTableConfig: CommsTableConfig = communicationState.communicationTableConfig || null;
  const programState = useSelector((state: TRootState) => state.program);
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

  const commsIds = useCommsIds(communicationTable);
  const communicationSelection = useSelection<string>(commsIds);

  const filterGroup: FilterOptions[] = [
    {
      columnName: 'id',
      options: [
        ...new Set(
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
            .flatMap((item) => item?.changeImpacts)
            .filter((value) => value !== null && value !== undefined)
            .map(Number)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Change Impacts',
    },
    {
      columnName: 'priority',
      options: [
        ...new Set(
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
            .flatMap((item) => item?.locations)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location1,
    },
    {
      columnName: 'location2Ids',
      options: [
        ...new Set(
          ceTableData
            .flatMap((item) => item?.location2Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location2,
    },
    {
      columnName: 'location3Ids',
      options: [
        ...new Set(
          ceTableData
            .flatMap((item) => item?.location3Ids)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location3,
    },
    {
      columnName: 'workstreams',
      options: [
        ...new Set(
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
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
          ceTableData
            .map((item) => item?.persona?.map((level) => level?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Persona',
    },
  ];

  useEffect(() => {
    const fetchUserTablePreference = () => {
      const newColumnWidthsConfig = { ...columnWidthsConfig };
      if (ceTableConfig !== null && ceTableConfig?.activeColumns) {
        const activeColumnData = ceTableConfig.activeColumns.map((column, index) => {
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
        if (ceTableConfig?.sortBy && ceTableConfig?.sortDir) {
          commsSearch.setState((prevState) => ({
            ...prevState,
            sortBy: ceTableConfig?.sortBy,
            sortDir: ceTableConfig?.sortDir as SortDirection,
          }));
        }
        setIsPreferredSet(true);
      }
    };
    fetchUserTablePreference();
  }, [communicationState.communicationTableConfig]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setCommunicationTableConfig(null));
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
        dispatch(setCommunicationTableConfig(null));
        setIsPreferredSet(false);
      }
    };
  }, []);

  useEffect(() => {
    if (ceTableConfig != null) {
      const activeColumnData =
        filteredActiveColumns.length > 0
          ? filteredActiveColumns
          : communicationState?.activeColumns;
      if (filteredActiveColumns.length || !preferanceTableState?.length) {
        const refinedActiveColumn = activeColumnData.map((column, index) => ({
          name: column,
          isFreeze: index === 0 ? isFreezeConfig : false,
          columnWidth: columnWidthsConfig[column],
        }));
        preferredDataItem.current = {
          activeColumns: refinedActiveColumn,
          sortBy,
          sortDir,
        };
        dispatch(
          setUserPreferenceTableData({
            userInfoUId,
            table: 'Communication',
            level: LevelType.PROJECT, // as per component
            columns: preferredDataItem.current,
          })
        );
      }
    }
  }, [filteredActiveColumns, sortBy, sortDir, isFreezeConfig, columnWidthsConfig]);

  useEffect(() => {
    if (clearColumnFilter) {
      setFilterColumn([]);
      setFilterData([]);
    }
  }, [clearColumnFilter]);

  const onColumnFilterChange = (e: boolean) => {
    setClearColumnFilter(e);
  };

  const applyFilter = (criteriaLength, filterCriteria) => {
    if (criteriaLength > 0) {
      setFilterColumn(['communicationId']);
      setFilterData(filterCriteria || []);
      const allValue = communicationTable?.map((item) => item.communicationId).sort() || [];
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
    if (filterColumn.length && filterData.length && communicationTable) {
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
      let filteredData: CommsTableData[] = [];
      const filterItems = () => {
        filteredData = filteredData.length ? filteredData : ceTableData;

        filterColumn.forEach((fcItem, indeOfFcItem) => {
          if (stringColumns.includes(fcItem)) {
            // strings;
            const newItems: CommsTableData[] = filteredData.filter((item: CommsTableData) => {
              const option =
                fcItem === 'owner' || fcItem === 'approver'
                  ? item[fcItem]?.split('|').filter((val) => val.trim())
                  : item[fcItem];
              if (!option) return commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);

              if (option?.length > 0) {
                return fcItem === 'owner' || fcItem === 'approver'
                  ? option.some(
                      (element) =>
                        filterData[indeOfFcItem].includes(element) ||
                        commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                    )
                  : filterData[indeOfFcItem].includes(option) ||
                      commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);
              }
              return (
                filterData[indeOfFcItem].includes(option) ||
                commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
              );
            });
            filteredData = newItems;
          } else if (['changeImpacts'].includes(fcItem)) {
            // number
            const newItems: CommsTableData[] = filteredData.filter((item: CommsTableData) => {
              const option = item[fcItem];
              if (commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)) return true;

              if (option === null || option === undefined) return false;

              return filterData[indeOfFcItem].includes(option.toString());
            });
            filteredData = newItems;
          } else if (['date', 'endDate'].includes(fcItem)) {
            // date strings
            const newItems: CommsTableData[] = filteredData.filter((item: CommsTableData) => {
              const option = item[fcItem];
              if (commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)) return true;
              if (option?.length > 0) {
                const value = formatDate(option);
                return filterData[indeOfFcItem].includes(value);
              }
              return false;
            });
            filteredData = newItems;
          } else if (fcItem === 'persona') {
            // object array
            const newItems: CommsTableData[] = filteredData.filter((item: CommsTableData) => {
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
                    commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], obj.name)
                );
              return commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
            });
            filteredData = newItems;
          } else {
            // string array
            const newItems: CommsTableData[] = filteredData.filter((item: CommsTableData) => {
              const valueArr = item[fcItem];
              if (
                Array.isArray(valueArr) &&
                valueArr.length > 0 &&
                valueArr.every((val) => typeof val === 'string')
              )
                return valueArr.some(
                  (element) =>
                    filterData[indeOfFcItem].includes(element) ||
                    commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                );
              return commsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
            });

            filteredData = newItems;
          }
        });
        return filteredData;
      };

      const filteredItemsData = filterItems();
      setFilteredItems(filteredItemsData);
    } else if (communicationTable) {
      setFilteredItems(ceTableData);
    }
  }, [filterData, communicationTable, filterCriteria]);

  const getRefineItems = useMemo(() => {
    const hasFilters = Object.values(commsSearch.state.filters)
      .flat(2)
      .some((value) => value !== undefined);
    const hasSearch = commsSearch.state.searchValue && commsSearch.state.searchValue.length > 0;
    if (hasFilters || hasSearch) {
      const filters = commsSearch.state.filters;
      const filteredTable = hasFilters
        ? filteredItems.filter((item) => {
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
              matchTitle: titleFilter.length > 0 && titleFilter.includes(item.title),
              matchChannelMedium:
                channelMediumFilter.length > 0 &&
                item?.channelMedium &&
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
                item.date && dateFilter.length > 0 && dateFilter.includes(formatDate(item.date)),
              matchEndDate:
                item.endDate &&
                endDateFilter.length > 0 &&
                item?.endDate !== null &&
                endDateFilter.includes(formatDate(item.endDate)),
              matchCommunicationStatus:
                item.communicationStatus &&
                communicationStatusFilter.length > 0 &&
                communicationStatusFilter.includes(item.communicationStatus),
              matchPriority:
                item.priority &&
                priorityFilter.length > 0 &&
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

      const searchValue = commsSearch.state.searchValue?.toLowerCase();
      if (hasSearch && searchValue) {
        const exactSearch = filteredTable?.filter((option) =>
          communicationState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option[key] && formatDate(option[key] as string | number | Date)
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
          communicationState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option[key] && formatDate(option[key] as string | number | Date)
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
          communicationState.activeColumns.some((key) => {
            const value =
              key === 'date' || key === 'endDate'
                ? option[key] && formatDate(option[key] as string | number | Date)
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
  }, [commsSearch.state, filteredItems]);

  const handleFiltersChange = (filters: CommunicationFilters) => {
    if (JSON.stringify(commsSearch.state.filters) !== JSON.stringify(filters)) {
      commsSearch.handleFiltersChange(filters);
      commsSearch.handlePageChange(null, 0);
    }
  };

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    if (commsSearch.state.searchValue !== event.target.value) {
      commsSearch.handleSearch(event);
      commsSearch.handlePageChange(null, 0);
    }
  };
  const handleClearFilter = (e: boolean) => {
    setDisableClearFilter(e);
    setClearColumnFilter(e);
  };
  const handleOnRowClick = (e, item: CommsTableData) => {
    const eTargetId = e.target.id;
    if (!eTargetId?.toLowerCase().includes('checkbox')) {
      const communication = ceTableData.find((ci) => ci.id === item.id);
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId ?? communication?.projectId}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}/${communication?.id}`;
      router.push(baseUrl);
    }
  };

  const handleAddEvent = () => {
    if (!isLoadingReferenceData) {
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}?isAddCommunication=true`
      );
    }
  };

  const selectedCommunication = ceTableData.filter((comms) =>
    communicationSelection.selected.includes(comms.id)
  );
  const communicationUidsToDelete = selectedCommunication.map((comm) => comm.id);
  const communicationsToDelete = selectedCommunication.map((comm) => comm.title);

  const handleDeleteSelected = () => {
    setIsDeletionModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDeletionModalOpen(false);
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

  const handleConfirmDeletion = async () => {
    try {
      setIsLoadingDeleteConfirm(true);
      setIsDeletionModalOpen(false);
      const res = await ceBatchDelete({
        communicationIds: communicationUidsToDelete,
        id: projectId,
        level: LevelType.PROJECT,
      });
      const updatedCETableData = ceTableData.filter(
        (comm) => !communicationSelection.selected.includes(comm.id)
      );

      setTimeout(async () => {
        await dispatch(updateInsightsCards({ category: 'delayed', period: 'Overall' }));
        mutateCommsInsights();
      }, 0);
      setTimeout(async () => {
        await dispatch(updateInsightsCards({ category: 'upcoming', period: 'This month' }));
        mutateCommsInsights();
      }, 1000);
      setTimeout(async () => {
        await dispatch(updateInsightsCards({ category: 'completed', period: 'This month' }));
        mutateCommsInsights();
      }, 2000);
      await mutateCommsRecommendationRibbon();
      await mutateCommsRecommendations();
      dispatch(updateCommunicationTableData(updatedCETableData));
      if (res) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: ceTblDeleteSuccessMessage(communicationsToDelete),
            state: NotificationAlert.SUCCESS,
          })
        );
        setIsLoadingDeleteConfirm(false);
      }
    } catch (error) {
      setIsDeletionModalOpen(false);
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: ceTblDeleteErrorMessage(communicationsToDelete),
          state: NotificationAlert.ALERT,
        })
      );
      setIsLoadingDeleteConfirm(false);
    }
  };

  const showTableContent =
    communicationTable && communicationTable?.length > 0 ? (
      <TableContainer
        id="ceTable"
        sx={{
          backgroundColor: 'transparent',
          zIndex: 2,
          padding: theme.spacing(0.25, 0, 0, 0.25),
          overflowX: 'hidden',
          '::-webkit-scrollbar': { display: 'none' },
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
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
        <TableListSearch<CommunicationFilters, CommunicationState>
          updateActiveColumns={updateActiveColumns}
          onFiltersChange={handleFiltersChange}
          showManageImpact={isManageEnabled}
          filterOptions={filterGroup as FilterOptionProps[]}
          state={communicationState}
          isOpenDropdowns={isOpenDropdowns}
          setIsOpenDropdowns={setIsOpenDropdowns}
          elementsData={[
            { title: 'Add communication', onClick: handleAddEvent },
            {
              title: 'Update communications data for this project',
              onClick: () => dispatch(setIsBulkUploadOpen(true)),
            },
          ]}
          showFiltersLoading={false}
          showFilter={false}
          handleOnSearch={handleSearch}
          showSearch
          disableClearFilter={disableClearFilter}
          handleClearFilter={handleClearFilter}
          disabledItem={DISABLED_MANAGE_ITEM_CE}
          selected={communicationSelection.selected}
          onDeleteSelected={handleDeleteSelected}
          showEditButtons={isManageEnabled}
          type={TableType.COMMUNICATIONS}
          isLoadingDelete={isLoadingDeleteConfirm}
          handleGetTableDataForActiveColumns={handleGetTableDataForActiveColumns}
        />
        {!flickTable && (
          <CustomTable
            count={getRefineItems.length}
            items={commsSearch.applySorting(getRefineItems).slice(startIndex, endIndex)}
            commsItems={getRefineItems}
            tableEntireData={ceTableData}
            clearColumnFilter={clearColumnFilter}
            onColumnFilterChange={onColumnFilterChange}
            state={communicationState}
            onDeselectOne={communicationSelection.handleDeselectOne}
            onDeleteSelected={handleDeleteSelected}
            onPageChange={commsSearch.handlePageChange}
            onRowsPerPageChange={commsSearch.handleRowsPerPageChange}
            onSelectOne={communicationSelection.handleSelectOne}
            onSortChange={commsSearch.handleSortChange}
            sortBy={commsSearch.state.sortBy}
            sortDir={commsSearch.state.sortDir}
            page={commsSearch.state.page}
            rowsPerPage={commsSearch.state.rowsPerPage}
            selected={communicationSelection.selected}
            shouldBlur={
              isOpenDropdowns.isOpenFilter ||
              isOpenDropdowns.isOpenManageImpacts ||
              isOpenDropdowns.isOpenAttribute
            }
            cellStyles={cellStylesCommunication()}
            showEditButtons={isManageEnabled}
            handleOnRowClick={handleOnRowClick}
            showResultPerPage
            type={TableType.COMMUNICATIONS}
            filterColumn={filterColumn}
            handleFilterColumn={setFilterColumn}
            filterData={filterData}
            handleFilterData={setFilterData}
            isSortingEnable
            isFilterEnable
            setDisableClearFilter={setDisableClearFilter}
            isShowCheckbox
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

  const showCommsTableContent = errorCommunicationTable ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageCommunicationsContent.table}
      isTableLoading
    />
  ) : (
    showTableContent
  );
  return (
    <Fade in={showContent} unmountOnExit>
      <Box id="CITable" sx={sx}>
        <Stack>
          <SectionTitle
            title={communicationsTableHeader?.title}
            subtitle={communicationsTableHeader?.subtitle}
            hideDescription={hideDescription}
          />
          <DeletionModal
            header={`${deleteCommunication.deleteModalHeader} ${communicationsToDelete} communication?`}
            body={`${deleteCommunication.deletionConfirmationMessage}`}
            open={isDeletionModalOpen}
            closeModal={handleCloseModal}
            handleClick={handleConfirmDeletion}
          />
          <SkeletonLoading
            variant={SkeletonLoadingType.TABLE}
            crossFadeChildren
            fadeInTimeout={fadeInTimeout}
            sx={{ mt: theme.spacing(4) }}
          >
            {isLoadingProjectCommunicationsTable ||
            isValidatingProjectCommunicationsTable ||
            isLoadingReferenceData ||
            isValidatingReferenceData ? (
              <TableDataLoadingMessage
                programId={programId}
                title={isTableLoadingMessage.title}
                subTitle={isTableLoadingMessage.subtitle}
                isTableLoading
                type={TableType.COMMUNICATIONS}
              />
            ) : !isLoadingProjectCommunicationsTable && errorCommunicationTable !== '' ? (
              <NoDataMessage
                programId={programId}
                content={noDataMessageCommunicationsContent.table}
                isLoadingError
              />
            ) : (
              showCommsTableContent
            )}
          </SkeletonLoading>
        </Stack>
      </Box>
    </Fade>
  );
};

export default CommsTable;
