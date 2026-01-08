'use client';

// react
import { useMemo, useState, useEffect, ChangeEvent, useRef } from 'react';

// next
import { useRouter } from 'next/navigation';

// @mui
import {
  Box,
  Fade,
  Grid,
  Stack,
  SxProps,
  TableContainer,
  useTheme,
  SortDirection,
} from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProjectStakeholders from 'src/hooks/backend/useProjectStakeholders';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useRoles from 'src/hooks/useRoles';
import useSearch from 'src/hooks/useSearch';
import { useSelection } from 'src/hooks/useSelection';
import useProjectStakeholderDelete from 'src/hooks/backend/useProjectStakeholderDelete';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import { setStakeholderTableConfig, updateActiveColumns } from 'src/redux/slices/stakeholder';
import { dispatch } from 'src/redux/store';
import { addNotification } from 'src/redux/slices/notification';

// components
import {
  cellStylesStakeholder,
  initialSGMinWidth,
} from '@/[projectId]/stakeholder-analysis/(stakeholder-table)/TableStyles';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { CustomTable } from 'src/stories/components/CustomTable';
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';
import { FilterOptionProps } from 'src/stories/components/DropdownButton';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { DropdownButtonsState, TableListSearch } from 'src/stories/components/TableListSearch';
import { NotificationAlert } from '@/stories/components/Notification';
import { StakeholderGroupAssociationModal } from '@/stories/components/StakeholderGroupAssociationModal/StakeholderGroupAssociationModal';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// static
import {
  fadeInTimeout,
  stakeholderGroupDeleteError,
  stakeholderGroupReassignError,
  noDataMessageStakeholderContent,
  isTableLoadingMessage,
} from 'src/_cmp_static';
import { stakeholderTableStatic } from 'src/_cmp_static/_cmp_stakeholder';
import {
  stakeholderErrorDelete,
  stakeholderErrorValidate,
  stakeholderSuccessDelete,
  DISABLED_MANAGE_ITEM_SHG,
} from 'src/_cmp_static/_validation_modal';

// types
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { Filters, StakeholderState } from 'src/@types/stakeholder';
import { IOption } from 'src/@types/option';

// constant
import { totalTimeoutValue, TableType } from 'src/constants/commonValues';

// validator
import {
  Stakeholder,
  Stakeholders,
  StakeholderDeleteValidationData,
  StakeholderTableConfig,
} from 'src/validator/stakeholder';
import { formatDate } from 'src/utils/formatTime';
// auth
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// utils
import { getMaxLocationLevel } from 'src/utils/customTableUtils';
import useGetLevelLocationInfo from 'src/hooks/backend/useGetMinLevelLocation';
import useUserPreference from 'src/hooks/backend/useUserPreference';
import useAuth from 'src/hooks/useAuth';
import { LevelType } from 'src/@types/global';
import { setUserPreferenceTableData } from 'src/redux/slices/userPreferenceTable';
import { setOrgLevel3Filter } from 'src/redux/slices/program';
import { TableDataLoadingMessage } from '@/stories/components/NoDataMessage/TableDataLoadingMessage';
import { PageType } from 'src/@types/organizationFilters';
import { updateInsightsCards } from 'src/redux/slices/calculations';

export const useStakeholderIds = (stakeholders: Stakeholders = []) =>
  useMemo(() => stakeholders.map((stakeholder) => stakeholder?.id), [stakeholders]);

interface IParams {
  programId: string;
  projectId: string;
  rowGap: string | number;
  showContent: boolean;
  sx?: SxProps;
  filterCriteria?: string[][];
}

function StakeholderTable({
  programId,
  projectId,
  rowGap,
  showContent,
  sx,
  filterCriteria,
}: IParams) {
  const theme = useTheme();
  const router = useRouter();
  const { roleProvidesAccess } = useRoles();
  const { clientLabel } = useClientLabel();
  const levelLocationInfo = useGetLevelLocationInfo();
  const categoryState = useSelector((state: TRootState) => state.calculations.navigationCategory);

  const preferanceTableState = useSelector(
    (state: any) => state.userPreferenceTable?.userPreferenceTableData?.columns?.activeColumns
  );

  const {
    stakeholderTable,
    isLoadingStakeholderTableData,
    isValidatingStakeholderTableData,
    mutateProjectStakeholderTable,
    mutateProjectStakeholderInsights,
    mutateProjectStakeholderPrioritization,
    mutateRecommendations,
    errorStakeholderTable,
  } = useProjectStakeholders(projectId, undefined, categoryState);

  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.Stakeholder,
  });

  // store
  const stakeholderSearch = useSearch<Filters>();
  const stakeholderIds = useStakeholderIds(stakeholderTable);
  const stakeholderSelection = useSelection<string>(stakeholderIds);

  const selectedStakeholders = stakeholderTable.filter((stakeholder) =>
    stakeholderSelection.selected.includes(stakeholder.id)
  );

  const stakeholderSelectedIds = selectedStakeholders.map((stakeholder) => stakeholder.id);
  const stakeholderSelectedName = selectedStakeholders.map(
    (stakeholder) => stakeholder.stakeholder
  );

  const [selectedStakeholder, setSelectedStakeholder] = useState<string[]>([]);
  const programState = useSelector((state: TRootState) => state.program);
  const [associatedStakeholderGroups, setAssociatedStakeholderGroups] =
    useState<StakeholderDeleteValidationData>([]);
  const [associatedCIs, setAssociatedCIs] = useState<StakeholderDeleteValidationData>([]);
  const [associatedComms, setAssociatedComms] = useState<StakeholderDeleteValidationData>([]);
  const [errorField, setErrorField] = useState<boolean>(false);
  const [errorFieldMessage, setErrorFieldMessage] = useState<string>('');
  const [filterColumn, setFilterColumn] = useState<string[]>([]);
  const [filterData, setFilterData] = useState<string[][]>([]);
  const [filteredItems, setFilteredItems] = useState<Stakeholders>([]);
  const [disableClearFilter, setDisableClearFilter] = useState<boolean>(true);
  const [clearColumnFilter, setClearColumnFilter] = useState<boolean>(false);
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<string[][]>([]);
  const [flickTable, setFlickTable] = useState<boolean>(false);

  const onChangedActiveColumns = () => {
    setFlickTable(true);
    setTimeout(() => {
      setFlickTable(false);
    }, 0);
  };

  const handleClearFilter = (e: boolean) => {
    setDisableClearFilter(e);
    setClearColumnFilter(e);
  };

  const onColumnFilterChange = (e: boolean) => {
    setClearColumnFilter(e);
  };

  const associatedCommsNames = associatedComms
    .filter((comm) => comm !== null && comm?.name !== undefined) // Filter out null items
    .map((comm) => comm?.name as string); // Extract the name

  const associatedChangeImpactNames = associatedCIs
    .filter((impact) => impact !== null && impact?.name !== undefined) // Filter out null items
    .map((impact) => impact?.name as string); // Extract the name

  const associatedStakeholderGroupsNames = associatedStakeholderGroups.map((stakeholder) => ({
    id: stakeholder?.id,
    name: stakeholder?.name,
    value: stakeholder?.name,
  }));

  const selectedReassignStakeholderId = associatedStakeholderGroupsNames.find(
    (stakeholder) => stakeholder.name === selectedStakeholder[0]
  )?.id;

  const { deleteValidationStakeholder, deleteStakeholder, deleteReassignStakeholder } =
    useProjectStakeholderDelete(
      projectId,
      stakeholderSelectedIds[0],
      selectedReassignStakeholderId ?? ''
    );

  // upload and download variables
  const stakeholderState = useSelector((state: TRootState) => state.stakeholder);

  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);
  const [isDeletionModalUniqueOpen, setIsDeletionModalUniqueOpen] = useState<boolean>(false);

  const [isOpenDropdowns, setIsOpenDropdowns] = useState<DropdownButtonsState>({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });

  // enable manage data based on role
  const [isManageEnabled] = useState<boolean>(roleProvidesAccess(ProjectEditorAccess));

  const { page, rowsPerPage, sortBy, sortDir } = stakeholderSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const handleCloseModal = () => {
    setIsDeletionModalOpen(false);
    setIsDeletionModalUniqueOpen(false);
  };

  useEffect(() => {
    if (clearColumnFilter) {
      setFilterColumn([]);
      setFilterData([]);
    }
  }, [clearColumnFilter]);

  const handleValidateDeletion = async () => {
    try {
      setIsDeletionModalOpen(false);
      setIsDeletionModalUniqueOpen(false);

      const res = await deleteValidationStakeholder();

      if (res?.data?.hasUniqueAssociation === true) {
        setIsDeletionModalUniqueOpen(true);
        setAssociatedStakeholderGroups(res?.data.stakeholders || []);
        setAssociatedCIs(res?.data?.impactedChangeImpacts || []);
        setAssociatedComms(res?.data?.impactedCommunications || []);
      } else {
        setIsDeletionModalOpen(true);
        setAssociatedStakeholderGroups([]);
        setAssociatedCIs([]);
        setAssociatedComms([]);
      }
    } catch (error) {
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: stakeholderErrorValidate.validateMessage || error,
          state: NotificationAlert.ALERT,
          timeout: totalTimeoutValue.error,
        })
      );
    }
  };

  const handleDelete = async () => {
    if (selectedStakeholder.length === 1) {
      setErrorField(true);
      setErrorFieldMessage(stakeholderGroupDeleteError);
      return;
    }
    setErrorField(false);
    setErrorFieldMessage('');
    try {
      const res = await deleteStakeholder();

      if (res?.success && roleProvidesAccess(ProjectEditorAccess)) {
        setTimeout(() => {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: stakeholderSuccessDelete.successMessage(res?.data?.name),
              state: NotificationAlert.SUCCESS,
              timeout: totalTimeoutValue.success,
            })
          );
        }, 4000);

        setIsDeletionModalOpen(false);
        setIsDeletionModalUniqueOpen(false);
        await mutateProjectStakeholderTable();
        setTimeout(async () => {
          await dispatch(updateInsightsCards({ category: 'needsAttention', period: 'This month' }));
          mutateProjectStakeholderInsights();
        }, 0);
        setTimeout(async () => {
          await dispatch(updateInsightsCards({ category: 'mostImpacted', period: 'This month' }));
          mutateProjectStakeholderInsights();
        }, 1000);
        mutateProjectStakeholderPrioritization();
        mutateRecommendations();
      } else {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: stakeholderErrorDelete.deleteMessage || res?.error,
            state: NotificationAlert.ALERT,
            timeout: totalTimeoutValue.error,
          })
        );
      }
    } catch (error) {
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: stakeholderErrorDelete.deleteMessage || error,
          state: NotificationAlert.ALERT,
          timeout: totalTimeoutValue.error,
        })
      );
    }
  };

  const handleReassignAndDelete = async () => {
    if (!selectedStakeholder || selectedStakeholder.length === 0) {
      setErrorField(true);
      setErrorFieldMessage(stakeholderGroupReassignError);
      return;
    }
    setErrorField(false);
    setErrorFieldMessage('');
    try {
      const res = await deleteReassignStakeholder();

      if (res?.success && roleProvidesAccess(ProjectEditorAccess)) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: stakeholderSuccessDelete.successMessage(res?.data?.name || ''),
            state: NotificationAlert.SUCCESS,
            timeout: totalTimeoutValue.success,
          })
        );
        setIsDeletionModalOpen(false);
        setIsDeletionModalUniqueOpen(false);
        await mutateProjectStakeholderTable();
        setTimeout(async () => {
          await dispatch(updateInsightsCards({ category: 'needsAttention', period: 'This month' }));
          mutateProjectStakeholderInsights();
        }, 0);
        setTimeout(async () => {
          await dispatch(updateInsightsCards({ category: 'mostImpacted', period: 'This month' }));
          mutateProjectStakeholderInsights();
        }, 1000);

        mutateProjectStakeholderPrioritization();
        mutateRecommendations();
        setSelectedStakeholder([]);
      } else {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: stakeholderErrorDelete.deleteMessage,
            state: NotificationAlert.ALERT,
            timeout: totalTimeoutValue.error,
          })
        );
      }
    } catch (error) {
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: stakeholderErrorDelete.deleteMessage || error,
          state: NotificationAlert.ALERT,
          timeout: totalTimeoutValue.error,
        })
      );
    }
  };

  // TODO: reimplement getMatchingCount when filter is revised.
  // const getMatchingCount = async (filters: Filters) => {
  //   return stakeholderTable.length;
  // };

  const handleOnRowClick = (e, item: Stakeholder) => {
    const eTargetId = e.target.id;
    if (!eTargetId?.toLowerCase().includes('checkbox')) {
      const stakeholderId = stakeholderTable.find((sh) => sh.id === item.id)?.id ?? '';
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpStakeholderAnalysis}${PATH_PAGE.stakeholderDetail}`;
      router.push(`${baseUrl}/${stakeholderId}`);
    }
  };

  // Filter options to be displayed in the dropdown
  const filterGroup: FilterOptionProps[] = [
    {
      columnName: 'stakeholder',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.stakeholder)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.level04,
    },
    {
      columnName: 'noOfEmployees',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.noOfEmployees)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Number of Employees',
    },
    {
      columnName: 'influence',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.influence)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Influence',
    },
    {
      columnName: 'Involvement',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.impact)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Impact',
    },
    {
      columnName: 'ciPeople',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.ciPeople)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: People',
    },
    {
      columnName: 'ciProcess',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.ciProcess)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: Process',
    },
    {
      columnName: 'ciTechnology',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.ciTechnology)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: Technology',
    },
    {
      columnName: 'orgLevel1',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.orgLevel1?.map((organization) => organization?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.level01,
    },
    {
      columnName: 'orgLevel2',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.orgLevel2?.map((organization) => organization?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.level02,
    },
    {
      columnName: 'orgLevel3',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.orgLevel3?.map((organization) => organization?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.level03,
    },
    {
      columnName: 'personas',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.personas?.map((persona) => persona?.name))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Persona',
    },
    {
      columnName: 'description',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.description)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Description',
    },
    {
      columnName: 'motValueDrivers',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.motValueDrivers)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Motivations and value drivers',
    },
    {
      columnName: 'barriers',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.barriers)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Concerns and barriers',
    },
    {
      columnName: 'location1',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.location1?.map((location) => location?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location1,
    },
    {
      columnName: 'location2',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.location2?.map((location) => location?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location2,
    },
    {
      columnName: 'location3',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.location3?.map((location) => location?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel?.location3,
    },
    {
      columnName: 'link',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.link)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'TGPS Link',
    },
    {
      columnName: 'zoneMap',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.zoneMap)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Change readiness',
    },
    {
      columnName: 'noOfLinkedCI',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.noOfLinkedCI)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Number of linked CIs',
    },
    {
      columnName: 'noOfLinkedComms',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.noOfLinkedComms)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Number of linked comms',
    },
    {
      columnName: 'workstreams',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.workstreams?.map((workstream) => workstream?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Workstream',
    },
    {
      columnName: 'teamPerformance',
      options: [
        ...new Set(
          stakeholderTable
            .map((item) => item?.teamPerformance)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Team Performance',
    },
  ].filter(
    (filterOption): filterOption is FilterOptionProps =>
      filterOption.options.length > 0 && filterOption.type === 'checkbox'
  );

  const applyFilter = (criteriaLength, filterCriteria) => {
    if (criteriaLength > 0) {
      setFilterColumn(['stakeholder']);
      setFilterData(filterCriteria || []);
      const allValue = stakeholderTable?.map((item) => item.stakeholder).sort() || [];
      setFilterColumnsAllValue([allValue]);
    }
  };

  useEffect(() => {
    const criteriaLength = filterCriteria?.length || 0;
    applyFilter(criteriaLength, filterCriteria);
  }, [filterCriteria]);

  useEffect(() => {
    const orgFilter = programState.orgLevel3Filter;
    const criteriaLength = orgFilter.length || 0;
    const filterCriteriaData = [orgFilter];
    applyFilter(criteriaLength, filterCriteriaData);
  }, [programState.orgLevel3Filter]);

  useEffect(() => {
    // Check if any filter is present
    if (filterColumn.length && filterData.length && stakeholderTable) {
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
        'changeimpactId',
        'degreeOfImpactPeople',
        'degreeOfImpactTechnology',
        'degreeOfImpactProcess',
        'riskLevel',
        'riskLikelihood',
        'CultureBehavior',
        'DataAnalytics',
        'EmployeeExperience',
        'Governance',
        'InclusioAndDiversity',
        'InsightsReporting',
        'Leadership',
        'LearningSkilling',
        'OperationalModel',
        'OrgDesign',
        'ProcessProcedures',
        'RolesResponsibilities',
        'Security',
        'Sustainability',
        'SystemPlatform',
        'ToolsTemplate',
        'WaysOfWorking',
        'currentState',
        'futureState',
        'perceptionChange',
        'riskScore',
        'ciProcess',
        'ciPeople',
        'ciTechnology',
        'impact',
        'stakeholder',
        'noOfEmployees',
        'influence',
        'description',
        'motValueDrivers',
        'barriers',
      ];
      let filteredData: Stakeholders = [];
      const filterItems = () => {
        filteredData = filteredData.length ? filteredData : stakeholderTable;
        filterColumn.forEach((fcItem, indeOfFcItem) => {
          if (stringColumns.includes(fcItem)) {
            // strings;
            const newItems: Stakeholders = filteredData.filter((item) => {
              const option =
                fcItem === 'owner' || fcItem === 'approver'
                  ? item[fcItem]?.split('|').filter((val) => val.trim())
                  : item[fcItem];
              if (!option)
                return stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);

              if (option?.length > 0 && (fcItem === 'owner' || fcItem === 'approver')) {
                return option.some(
                  (element) =>
                    filterData[indeOfFcItem].includes(element) ||
                    stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                );
              }

              return (
                filterData[indeOfFcItem].includes(option) ||
                stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
              );
            });
            filteredData = newItems;
          } else if (['noOfLinkedComms', 'noOfLinkedCI'].includes(fcItem)) {
            // number
            const newItems: Stakeholders = filteredData.filter((item) => {
              const option = item[fcItem];
              if (stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], option))
                return true;
              if (option === null || option === undefined) return false;
              return filterData[indeOfFcItem].includes(option.toString());
            });
            filteredData = newItems;
          } else if (['startDate', 'endDate'].includes(fcItem)) {
            // date strings
            const newItems: Stakeholders = filteredData.filter((item) => {
              const option = item[fcItem];
              if (stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], option))
                return true;
              if (option?.length > 0) {
                const value = formatDate(option);
                return filterData[indeOfFcItem].includes(value);
              }
              return false;
            });
            filteredData = newItems;
          } else if (
            [
              'personas',
              'orgLevel1',
              'orgLevel2',
              'orgLevel3',
              'location1',
              'location2',
              'location3',
              'workstreams',
            ].includes(fcItem)
          ) {
            // object array
            const newItems: Stakeholders = filteredData.filter((item) => {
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
                    stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], obj.name)
                );

              return stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
            });
            filteredData = newItems;
          } else {
            // string array
            const newItems: Stakeholders = filteredData.filter((item) => {
              const valueArr = item[fcItem];
              if (
                Array.isArray(valueArr) &&
                valueArr.length > 0 &&
                valueArr.every((val) => typeof val === 'string')
              )
                return valueArr.some(
                  (element) =>
                    filterData[indeOfFcItem].includes(element) ||
                    stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                );
              return stakeholderSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
            });

            filteredData = newItems;
          }
        });
        return filteredData;
      };
      const filteredItemsData = filterItems();
      setFilteredItems(filteredItemsData);
    } else if (stakeholderTable) {
      setFilteredItems(stakeholderTable);
    }
  }, [filterData, stakeholderTable]);

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    if (stakeholderSearch.state.searchValue !== event.target.value) {
      stakeholderSearch.handleSearch(event);
      stakeholderSearch.handlePageChange(null, 0);
    }
  };

  const getRefineItems = useMemo(() => {
    // Check if any filter is present
    const hasFilters = Object.values(stakeholderSearch.state.filters)
      .flat(2)
      .some((value) => value !== undefined);
    const hasSearch =
      stakeholderSearch.state.searchValue && stakeholderSearch.state.searchValue.length > 0;

    if (hasFilters || hasSearch) {
      const filters = stakeholderSearch.state.filters;
      const filteredTable = hasFilters
        ? filteredItems.filter((item) => {
            const stakeholderGroupsFilter = filters.stakeholder || [];
            const noOfEmployeesFilter = filters.noOfEmployees || '';
            const influenceFilter = filters.influence || '';
            const impactFilter = filters.impact || '';
            const ciPeopleFilter = filters.ciPeople || '';
            const ciProcessFilter = filters.ciProcess || '';
            const ciTechnologyFilter = filters.ciTechnology || '';
            const orgLevel1Filter = filters.orgLevel1 || [];
            const orgLevel2Filter = filters.orgLevel2 || [];
            const orgLevel3Filter = filters.orgLevel3 || [];
            const personaFilter = filters.persona || '';
            const descriptionFilter = filters.description || '';
            const motValueDriversFilter = filters.motValueDrivers || '';
            const barriersFilter = filters.barriers || '';
            const location1Filter = filters.location1 || '';
            const location2Filter = filters.location2 || '';
            const location3Filter = filters.location3 || '';
            const linkFilter = filters.link || '';
            const zoneMapFilter = filters.zoneMap || '';
            const noOfLinkedCIFilter = filters.noOfLinkedCI || '';
            const noOfLinkedCommsFilter = filters.noOfLinkedComms || '';
            const workstreamsFilter = filters.workstream || '';
            const teamPerformanceFilter = filters.teamPerformance || '';

            const filtersList = {
              matchStakeholderGroups:
                stakeholderGroupsFilter.length > 0 &&
                stakeholderGroupsFilter.includes(item.stakeholder),
              matchNoOfEmployees:
                noOfEmployeesFilter.length > 0 && noOfEmployeesFilter.includes(item.noOfEmployees),
              matchInfluence:
                influenceFilter.length > 0 && influenceFilter.includes(item.influence),
              matchImpact: impactFilter.length > 0 && impactFilter.includes(item.impact),
              matchCiPeople:
                ciPeopleFilter.length > 0 &&
                ciPeopleFilter.includes(item.ciPeople !== null ? item.ciPeople : ''),
              matchCiProcess:
                ciProcessFilter.length > 0 && ciProcessFilter.includes(String(item.ciProcess)),
              matchCiTechnology:
                ciTechnologyFilter.length > 0 &&
                item.ciTechnology !== null &&
                ciTechnologyFilter.includes(item.ciTechnology),
              matchOrgLevel1:
                Array.isArray(orgLevel1Filter) &&
                orgLevel1Filter.filter((orgLevel1) => orgLevel1 !== null).length > 0 &&
                [item.orgLevel1]
                  .flat(2)
                  .some((orgLevel1) => orgLevel1Filter.includes(orgLevel1?.name as string)),
              matchOrgLevel2:
                Array.isArray(orgLevel2Filter) &&
                orgLevel2Filter.filter((orgLevel2) => orgLevel2 !== null).length > 0 &&
                [item.orgLevel2]
                  .flat(2)
                  .some((orgLevel2) => orgLevel2Filter.includes(orgLevel2?.name as string)),
              matchOrgLevel3:
                Array.isArray(orgLevel3Filter) &&
                orgLevel3Filter.filter((orgLevel3) => orgLevel3 !== null).length > 0 &&
                [item.orgLevel3]
                  .flat(2)
                  .some((orgLevel3) => orgLevel3Filter.includes(orgLevel3?.name as string)),
              matchPersona:
                Array.isArray(personaFilter) &&
                personaFilter.filter((persona) => persona !== null).length > 0 &&
                [item.personas]
                  .flat(2)
                  .some((persona) => personaFilter.includes(persona?.name as string)),
              matchDescription:
                descriptionFilter.length > 0 && descriptionFilter.includes(item?.description),
              matchMotValueDrivers:
                motValueDriversFilter.length > 0 &&
                motValueDriversFilter.includes(item.motValueDrivers),
              matchBarriers: barriersFilter.length > 0 && barriersFilter.includes(item.barriers),
              matchLocation1:
                Array.isArray(location1Filter) &&
                location1Filter.filter((location1) => location1 !== null).length > 0 &&
                [item.location1]
                  .flat(2)
                  .some((location1) => location1Filter.includes(location1?.name as string)),
              matchLocation2:
                Array.isArray(location2Filter) &&
                location2Filter.filter((location2) => location2 !== null).length > 0 &&
                [item.location2]
                  .flat(2)
                  .some((location2) => location2Filter.includes(location2?.name as string)),
              matchLocation3:
                Array.isArray(location3Filter) &&
                location3Filter.filter((location3) => location3 !== null).length > 0 &&
                [item.location3]
                  .flat(2)
                  .some((location3) => location3Filter.includes(location3?.name as string)),
              matchLink: linkFilter.length > 0 && linkFilter.includes(item.link ?? ''),
              matchZoneMap: zoneMapFilter.length > 0 && zoneMapFilter.includes(item.zoneMap ?? ''),
              matchNoOfLinkedCI:
                noOfLinkedCIFilter.length > 0 &&
                noOfLinkedCIFilter.includes(String(item.noOfLinkedCI)),
              matchNoOfLinkedComms:
                noOfLinkedCommsFilter.length > 0 &&
                noOfLinkedCommsFilter.includes(String(item.noOfLinkedComms)),
              matchWorkstreams:
                Array.isArray(workstreamsFilter) &&
                workstreamsFilter.filter((workstream) => workstream !== null).length > 0 &&
                [item.workstreams]
                  .flat(2)
                  .filter((workstream) => workstream !== null)
                  .some((workstream) => workstreamsFilter.includes(workstream?.name as string)),
              matchTeamPerformance:
                teamPerformanceFilter.length > 0 &&
                teamPerformanceFilter.includes(item.teamPerformance ?? ''),
            };

            const checkFiltersMatch = Object.values(filtersList).some((value) => value === true);

            return checkFiltersMatch;
          })
        : filteredItems;

      // Search
      const searchValue = stakeholderSearch.state.searchValue?.toLowerCase();
      if (hasSearch && searchValue) {
        const exactSearch = filteredTable?.filter((option) =>
          stakeholderState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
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
          stakeholderState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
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
          stakeholderState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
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
  }, [filteredItems, stakeholderSearch.state]);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  const clearField = () => {
    setErrorField(false);
    setErrorFieldMessage('');
  };

  useEffect(() => {
    if (levelLocationInfo?.shgMapping?.length) {
      const minLevel = getMaxLocationLevel(levelLocationInfo.shgMapping);
      const newColumnNames = [...(stakeholderState?.defaultColumns || [])]; // Default to an empty array if undefined
      const index = newColumnNames?.indexOf('location3');
      if (minLevel === 3 || index === -1) {
        return;
      }
      newColumnNames[index] = `location${minLevel}`;
      dispatch(updateActiveColumns(newColumnNames));
    }
  }, [levelLocationInfo?.shgMapping]);

  const sgTableConfig: StakeholderTableConfig = stakeholderState.stakeholderTableConfig || null;
  const { presistUserPreference } = useUserPreference();
  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;
  const [filteredActiveColumns, setFilteredActiveColumns] = useState<string[]>([]);
  const [isPreferredSet, setIsPreferredSet] = useState<boolean>(false);
  const preferredDataItem = useRef<StakeholderTableConfig | null>(null);
  const userPreferenceTableDataItem = useSelector((state: TRootState) => state.userPreferenceTable);
  const [isFreezeConfig, setIsFreezeConfig] = useState<boolean>(false);
  const [columnWidthsConfig, setColumnWidthsConfig] = useState(initialSGMinWidth);

  useEffect(() => {
    const fetchUserTablePreference = () => {
      const newColumnWidthsConfig = { ...columnWidthsConfig };
      if (sgTableConfig !== null && sgTableConfig?.activeColumns) {
        const activeColumnData = sgTableConfig.activeColumns.map((column, index) => {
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
        if (sgTableConfig?.sortBy && sgTableConfig?.sortDir) {
          stakeholderSearch.setState((prevState) => ({
            ...prevState,
            sortBy: sgTableConfig?.sortBy,
            sortDir: sgTableConfig?.sortDir as SortDirection,
          }));
        }
        setIsPreferredSet(true);
      } else {
        stakeholderSearch.setState((prevState) => ({
          ...prevState,
          sortBy: 'stakeholder',
          sortDir: 'asc',
        }));
      }
    };
    fetchUserTablePreference();
  }, [stakeholderState.stakeholderTableConfig]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setStakeholderTableConfig(null));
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
        dispatch(setStakeholderTableConfig(null));
        setIsPreferredSet(false);
      }
    };
  }, []);

  useEffect(() => {
    if (sgTableConfig != null) {
      const activeColumnData =
        filteredActiveColumns.length > 0 ? filteredActiveColumns : stakeholderState?.activeColumns;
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
            table: 'Stakeholder',
            level: LevelType.PROJECT, // as per component
            columns: preferredDataItem.current,
          })
        );
      }
    }
  }, [filteredActiveColumns, sortBy, sortDir, isFreezeConfig, columnWidthsConfig]);
  useEffect(
    () => () => {
      dispatch(setOrgLevel3Filter([])); // Dispatching action to clear the Redux state
    },
    [dispatch]
  );
  return (
    <Fade in={showContent} unmountOnExit>
      <Box id="stakeholderTable" sx={sx}>
        <Stack rowGap={rowGap}>
          <Grid display={'flex'}>
            <SectionTitle
              title={stakeholderTableStatic.title}
              subtitle={stakeholderTableStatic.subtitle}
              hideDescription={hideDescription}
            />
          </Grid>
          {/* table */}
          <DeletionModal
            header={stakeholderSuccessDelete.modalHeader(stakeholderSelectedName[0])}
            body={stakeholderSuccessDelete.stakeholderModalBody}
            open={isDeletionModalOpen}
            closeModal={handleCloseModal}
            handleClick={handleDelete}
          />
          <StakeholderGroupAssociationModal
            open={isDeletionModalUniqueOpen}
            setIsOpen={setIsDeletionModalUniqueOpen}
            shgName={stakeholderSelectedName[0]}
            shgToReassign={associatedStakeholderGroupsNames as IOption[]}
            associatedCIs={associatedChangeImpactNames}
            associatedComms={associatedCommsNames}
            deleteAllWithoutReassigning={handleDelete}
            reassignAndDelete={handleReassignAndDelete}
            selectedOptions={selectedStakeholder}
            setSelectedOptions={setSelectedStakeholder}
            hasError={errorField}
            errorMessage={errorFieldMessage}
            clearField={clearField}
          />
          <SkeletonLoading
            variant={SkeletonLoadingType.TABLE}
            crossFadeChildren
            fadeInTimeout={fadeInTimeout}
            sx={{ mt: theme.spacing(4) }}
          >
            {(isLoadingStakeholderTableData && isValidatingStakeholderTableData) ||
            isLoadingReferenceData ||
            isValidatingReferenceData ? (
              <TableDataLoadingMessage
                programId={programId}
                title={isTableLoadingMessage.title}
                subTitle={isTableLoadingMessage.subtitle}
                isTableLoading
                type={TableType.STAKEHOLDER}
              />
            ) : !isLoadingStakeholderTableData &&
              !isValidatingStakeholderTableData &&
              errorStakeholderTable !== '' ? (
              <NoDataMessage
                programId={programId}
                content={noDataMessageStakeholderContent.table}
                isLoadingError
              />
            ) : (
              <Box sx={{ width: '100%' }}>
                <TableListSearch<Filters, StakeholderState>
                  updateActiveColumns={updateActiveColumns}
                  onFiltersChange={stakeholderSearch.handleFiltersChange}
                  showManageImpact={isManageEnabled}
                  filterOptions={filterGroup as FilterOptionProps[]}
                  state={stakeholderState}
                  isOpenDropdowns={isOpenDropdowns}
                  setIsOpenDropdowns={setIsOpenDropdowns}
                  showSearch
                  showFiltersLoading={false}
                  showFilter={false}
                  elementsData={[
                    {
                      title: 'Update stakeholders data for this project',
                      onClick: () => dispatch(setIsBulkUploadOpen(true)),
                    },
                  ]}
                  disabledItem={DISABLED_MANAGE_ITEM_SHG}
                  handleOnSearch={handleSearch}
                  selected={stakeholderSelection.selected}
                  onDeleteSelected={() => handleValidateDeletion()}
                  showEditButtons={isManageEnabled}
                  disableClearFilter={disableClearFilter}
                  handleClearFilter={handleClearFilter}
                  isDisabledDelete
                  type={TableType.STAKEHOLDER}
                  onChangedActiveColumns={onChangedActiveColumns}
                />
                <TableContainer
                  id="stakeholderTable"
                  sx={{ backgroundColor: 'transparent', position: 'relative' }}
                >
                  {!flickTable && (
                    <CustomTable
                      count={getRefineItems.length}
                      items={stakeholderSearch
                        .applySorting(getRefineItems)
                        .slice(startIndex, endIndex)}
                      commsItems={getRefineItems}
                      tableEntireData={stakeholderTable}
                      state={stakeholderState}
                      showEditButtons={isManageEnabled}
                      selected={stakeholderSelection.selected}
                      onSelectOne={stakeholderSelection.handleSelectOne}
                      onDeselectOne={stakeholderSelection.handleDeselectOne}
                      onDeleteSelected={() => handleValidateDeletion()}
                      onPageChange={stakeholderSearch.handlePageChange}
                      onRowsPerPageChange={stakeholderSearch.handleRowsPerPageChange}
                      onSortChange={stakeholderSearch.handleSortChange}
                      sortBy={stakeholderSearch.state.sortBy}
                      sortDir={stakeholderSearch.state.sortDir}
                      page={stakeholderSearch.state.page}
                      rowsPerPage={stakeholderSearch.state.rowsPerPage}
                      shouldBlur={
                        isOpenDropdowns.isOpenFilter ||
                        isOpenDropdowns.isOpenManageImpacts ||
                        isOpenDropdowns.isOpenAttribute
                      }
                      cellStyles={cellStylesStakeholder()}
                      handleOnRowClick={handleOnRowClick}
                      showResultPerPage
                      isDisabledDelete
                      filterColumn={filterColumn}
                      handleFilterColumn={setFilterColumn}
                      filterData={filterData}
                      handleFilterData={setFilterData}
                      isSortingEnable
                      isFilterEnable
                      type={TableType.STAKEHOLDER}
                      setDisableClearFilter={setDisableClearFilter}
                      clearColumnFilter={clearColumnFilter}
                      onColumnFilterChange={onColumnFilterChange}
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
              </Box>
            )}
          </SkeletonLoading>
        </Stack>
      </Box>
    </Fade>
  );
}

export default StakeholderTable;
