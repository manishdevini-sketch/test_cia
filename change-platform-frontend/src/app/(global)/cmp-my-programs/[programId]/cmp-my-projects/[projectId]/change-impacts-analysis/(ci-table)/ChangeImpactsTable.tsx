'use client';

// react
import { useEffect, useMemo, useRef, useState } from 'react';

// next
import { useRouter } from 'next/navigation';

// @mui
import { Box, Fade, SortDirection, Stack, SxProps, TableContainer, useTheme } from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setChangeImpactTableConfig,
  setCISummary,
  updateActiveColumns,
  updateChangeImpactTableData,
} from 'src/redux/slices/changeImpact';
import { impactDetailInitialState, setImpactDetails } from 'src/redux/slices/changeImpactDetail';
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import { addNotification } from 'src/redux/slices/notification';
import { dispatch } from 'src/redux/store';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useProjectChangeImpactsBatchDelete from 'src/hooks/backend/useProjectChangeImpactsBatchDelete';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useRoles from 'src/hooks/useRoles';
import useSearch from 'src/hooks/useSearch';
import { useSelection } from 'src/hooks/useSelection';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import {
  cellStylesChangeImpact,
  initialCIColMinWidth,
} from '@/change-impacts-analysis/(ci-table)/TableStyles';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { CustomTable } from 'src/stories/components/CustomTable';
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { DropdownButtonsState, TableListSearch } from 'src/stories/components/TableListSearch';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// types
import { NotificationAlert } from '@/stories/components/Notification';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { ChangeImpactState, Filters } from 'src/@types/changeImpact';
import { TableType } from 'src/constants/commonValues';
import { FilterOptionProps } from 'src/stories/components/DropdownButton';

// validator
import { ChangeImpactTableData, CITableConfig } from 'src/validator/change-impacts';

// utils
import { formatDate } from 'src/utils/formatTime';

// auth
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// static
import {
  actionTitle,
  cITableData,
  fadeInTimeout,
  noDataMessageChangeImpactContent,
  isTableLoadingMessage,
} from 'src/_cmp_static';
import {
  ciTblDeleteErrorMessage,
  ciTblDeleteSuccessMessage,
  deleteChangeImpact,
  DISABLED_MANAGE_ITEM_CI,
} from 'src/_cmp_static/_validation_modal';

import useAuth from 'src/hooks/useAuth';
import useUserPreference from 'src/hooks/backend/useUserPreference';
import { setUserPreferenceTableData } from 'src/redux/slices/userPreferenceTable';
import { DataPayloadProps, PageType, setupDataPayload } from 'src/@types/organizationFilters';
import { LevelType } from 'src/@types/global';
import { TableDataLoadingMessage } from '@/stories/components/NoDataMessage/TableDataLoadingMessage';
import useProjectChangeImpactSummary from 'src/hooks/backend/useProjectChangeImpactSummary';

export const useChangeImpactsIds = (changeImpacts: ChangeImpactTableData[] | null = []) =>
  useMemo(
    () => (changeImpacts !== null ? changeImpacts.map((changeImpact) => changeImpact.id) : []),
    [changeImpacts]
  );

interface IChangeImpactsTable {
  programId: string;
  projectId: string;
  showContent: boolean;
  hideDescription: boolean;
  sx?: SxProps;
  filterName: string[][];
}

interface FilterOptions {
  columnName: string;
  options: string[] | number[] | null;
  type: 'checkbox';
  subtitle: string;
}

interface Item {
  name: string;
  value: string;
}

function ChangeImpactsTable({
  programId,
  projectId,
  showContent,
  hideDescription,
  filterName,
  sx,
}: IChangeImpactsTable) {
  const theme = useTheme();
  const router = useRouter();
  const { roleProvidesAccess } = useRoles();
  // store
  const changeImpactsSearch = useSearch<Filters>();

  const {
    changeImpactTable,
    isLoadingChangeImpacts,
    isValidatingChangeImpacts,
    errorChangeImpactTable,

    mutateProjectCIStakeholderPerc,
    mutateProjectCIInsights,
  } = useProjectChangeImpacts(projectId);
  const [summaryDataPayload, setsummaryDataPayload] = useState<DataPayloadProps>(
    setupDataPayload(projectId, LevelType.PROJECT)
  );
  const { mutateProjectCISummary } = useProjectChangeImpactSummary(
    projectId,
    undefined,
    summaryDataPayload
  );

  const { ciBatchDelete } = useProjectChangeImpactsBatchDelete();

  const { clientLabel } = useClientLabel();

  const changeImpactsIds = useChangeImpactsIds(changeImpactTable);
  const changeImpactsSelection = useSelection<string>(changeImpactsIds);
  // upload and download variables
  const changeImpactState = useSelector((state: TRootState) => state.changeImpact);
  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    projectId,
    pageType: PageType.ChangeImpact,
  });
  // Custom table data setting
  const [filterColumn, setFilterColumn] = useState<string[]>([]);
  const [filterData, setFilterData] = useState<string[][] | Item | any>([]);
  const [filteredItems, setFilteredItems] = useState<ChangeImpactTableData[]>([]);
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);
  const [isOpenDropdowns, setIsOpenDropdowns] = useState<DropdownButtonsState>({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });
  const programState = useSelector((state: TRootState) => state.program);

  const preferanceTableState = useSelector(
    (state: any) => state.userPreferenceTable?.userPreferenceTableData?.columns?.activeColumns
  );

  const [disableClearFilter, setDisableClearFilter] = useState<boolean>(true);
  const [clearColumnFilter, setClearColumnFilter] = useState<boolean>(false);
  const [isLoadingDeleteConfirm, setIsLoadingDeleteConfirm] = useState<boolean>(false);
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<string[][]>([]);
  const [filterNameTable, setFilterName] = useState(filterName);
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

  useEffect(() => {
    if (clearColumnFilter) {
      setFilterColumn([]);
      setFilterData([]);
    }
  }, [clearColumnFilter]);

  // enable manage data based on role
  const [isManageEnabled] = useState<boolean>(roleProvidesAccess(ProjectEditorAccess));
  const ciTableData: ChangeImpactTableData[] = changeImpactTable || [];

  const applyFilter = (criteriaLength, filterCriteriaData) => {
    if (criteriaLength > 0 && filterCriteriaData[0].length && filterCriteriaData[0]) {
      setFilterColumn(['title']);
      setFilterData([[filterCriteriaData[0][0].name]]);
      const allValue: any = ciTableData?.map((item) => item.title).sort() || [];
      setFilterColumnsAllValue([allValue]);
    }
  };
  useEffect(() => {
    const criteriaLength = filterName?.length || 0;
    applyFilter(criteriaLength, [filterName]);
  }, [filterName]);

  useEffect(() => {
    const ciFilter = programState.changeImpactFiler;
    const criteriaLength = [ciFilter].length || 0;
    const filterCriteriaData = [ciFilter];

    applyFilter(criteriaLength, filterCriteriaData);
  }, [programState.changeImpactFiler]);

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
          ciTableData
            .map((item) => item?.changeimpactId)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'ID',
    },
    {
      columnName: 'startDate',
      options: [
        ...new Set(
          ciTableData
            .map((item) => (item?.startDate ? formatDate(item.startDate) : item.startDate))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Start date',
    },
    {
      columnName: 'endDate',
      options: [
        ...new Set(
          ciTableData
            .map((item) => (item?.endDate ? formatDate(item.endDate) : item.endDate))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'End date',
    },
    {
      columnName: 'title',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.title)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Title',
    },
    {
      columnName: 'owner',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.owner?.split(';').map((name) => name.trim()))
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Owners',
    },
    {
      columnName: 'stakeholderGroups',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.stakeholderGroups)
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level04,
    },
    {
      columnName: 'numStakeholders',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.numStakeholders)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Number of stakeholders',
    },
    {
      columnName: 'riskScore',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.riskScore)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Risk score',
    },
    {
      columnName: 'numCommsPlanned',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.numCommsPlanned)
            .filter((value) => value !== null && value !== undefined)
            .map(Number)
        ),
      ],
      type: 'checkbox',
      subtitle: 'No. Of comms planned',
    },
    {
      columnName: 'currentState',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.currentState)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Current state',
    },
    {
      columnName: 'futureState',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.futureState)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Future state',
    },
    {
      columnName: 'degreeImpactPeople',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.degreeOfImpactPeople)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI People',
    },
    {
      columnName: 'CultureBehaviorChange',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.CultureBehavior)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Culture and behavior',
    },
    {
      columnName: 'EmployeeExperience',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.EmployeeExperience)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Employee experience',
    },
    {
      columnName: 'IDE',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.InclusioAndDiversity)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Inclusion and diversity',
    },
    {
      columnName: 'Leadership',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.Leadership)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Leadership',
    },
    {
      columnName: 'LearningSkilling',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.LearningSkilling)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Learning skills',
    },
    {
      columnName: 'degreeImpactTech',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.degreeOfImpactPeople)
            .flat(2)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI Technology',
    },
    {
      columnName: 'DataAnalytics',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.DataAnalytics)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Data analytics',
    },
    {
      columnName: 'InsightsReporting',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.InsightsReporting)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Insights and reporting',
    },
    {
      columnName: 'Security',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.Security)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Security',
    },
    {
      columnName: 'SystemPlatform',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.SystemPlatform)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Systems and platforms',
    },
    {
      columnName: 'ToolsTemplate',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.ToolsTemplate)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Tools and templates',
    },
    {
      columnName: 'riskLevel',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.riskLevel)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Risk level',
    },
    {
      columnName: 'workstreams',
      options: [
        ...new Set(
          ciTableData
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
      columnName: 'projectDependencies',
      options: [
        ...new Set(
          ciTableData
            .map((item) => [item?.projectDependencies])
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Project dependencies',
    },
    {
      columnName: 'location1',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.location1)
            .flat()
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location1,
    },
    {
      columnName: 'location2',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.location2)
            .flat()
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location2,
    },
    {
      columnName: 'location3',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.location3)
            .flat()
            .filter((value) => value !== null && value !== undefined && value !== '')
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.location3,
    },
    {
      columnName: 'summary',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.summary)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Summary',
    },
    {
      columnName: 'degreeImpactProcess',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.degreeOfImpactProcess)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI Process',
    },
    {
      columnName: 'Governance',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.Governance)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Governance',
    },
    {
      columnName: 'OpModel',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.OperationalModel)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Operational model',
    },
    {
      columnName: 'OrgDesign',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.OrgDesign)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Org design',
    },
    {
      columnName: 'ProcessProcedures',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.ProcessProcedures)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Process procedures',
    },
    {
      columnName: 'RolesResponsibilities',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.RolesResponsibilities)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Roles responsibilities',
    },
    {
      columnName: 'Sustainability',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.Sustainability)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Sustainability',
    },
    {
      columnName: 'WorkingWays',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.WaysOfWorking)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'DOI SC: Ways of working',
    },
    {
      columnName: 'riskLikelihood',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.riskLikelihood)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Risk likehood',
    },
    {
      columnName: 'level01',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.level01?.map((level) => level?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level01,
    },
    {
      columnName: 'level02',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.level02?.map((level) => level?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level02,
    },
    {
      columnName: 'level03',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.level03?.map((level) => level?.name))
            .flat()
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.level03,
    },
    {
      columnName: 'projectName',
      options: [
        ...new Set(
          ciTableData
            .map((item) => item?.projectName)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Project',
    },
    {
      columnName: 'businessProcessLevel1',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.businessProcessLevel1)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel1,
    },
    {
      columnName: 'businessProcessLevel2',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.businessProcessLevel2)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel2,
    },
    {
      columnName: 'businessProcessLevel3',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.businessProcessLevel3)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel3,
    },
    {
      columnName: 'changeImpactState',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.changeImpactState)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel3,
    },
    {
      columnName: 'changeImpactStatus',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.changeImpactStatus)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel3,
    },
    {
      columnName: 'assignedInterventions',
      options: [
        ...new Set(
          ciTableData
            .flatMap((item) => item?.assignedInterventions)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel3,
    },
  ];

  const selectedChangeImpacts = ciTableData.filter((impact) =>
    changeImpactsSelection.selected.includes(impact.id)
  );
  const changeImpactUidsToDelete = selectedChangeImpacts.map((impact) => impact.id);
  const changeImpactsToDelete = selectedChangeImpacts.map((impact) => impact.title);

  const handleDeleteSelected = () => {
    setIsDeletionModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDeletionModalOpen(false);
  };

  const handleConfirmDeletion = async () => {
    try {
      setIsLoadingDeleteConfirm(true);
      setIsDeletionModalOpen(false);
      const res = await ciBatchDelete({ changeImpactIds: changeImpactUidsToDelete });
      const updatedCITableData = ciTableData.filter(
        (impact) => !changeImpactsSelection.selected.includes(impact.id)
      );
      await mutateProjectCISummary();
      await mutateProjectCIStakeholderPerc();
      await mutateProjectCIInsights();
      dispatch(updateChangeImpactTableData(updatedCITableData));
      if (res) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: ciTblDeleteSuccessMessage(changeImpactsToDelete),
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
          title: ciTblDeleteErrorMessage(changeImpactsToDelete),
          state: NotificationAlert.ALERT,
        })
      );
      setIsLoadingDeleteConfirm(false);
    }
  };

  const handleOnRowClick = (e, item: ChangeImpactTableData) => {
    const eTargetId = e.target.id;
    if (!eTargetId?.toLowerCase().includes('checkbox')) {
      const changeImpactId = ciTableData.find((ci) => ci.id === item.id)?.id ?? '';
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}`;
      router.push(`${baseUrl}/${changeImpactId}`);
    }
  };

  const handleAddImpact = () => {
    dispatch(setImpactDetails(impactDetailInitialState));
    if (!isLoadingReferenceData) {
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}?isAddImpact=${true}`
      );
    }
  };

  const { page, rowsPerPage, sortBy, sortDir } = changeImpactsSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  useEffect(() => {
    // Check if any filter is present

    if (filterColumn.length && filterData.length && changeImpactTable) {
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
        'PersonaName',
        'changeImpactStatus',
        'changeImpactState',
      ];
      let filteredData: ChangeImpactTableData[] = [];
      let exploreNewItems: ChangeImpactTableData[] = [];
      const filterItems = () => {
        filteredData = filteredData.length ? filteredData : ciTableData;
        filterColumn.forEach((fcItem, indeOfFcItem) => {
          if (stringColumns.includes(fcItem)) {
            // strings;
            const newItems: ChangeImpactTableData[] = filteredData.filter(
              (item: ChangeImpactTableData) => {
                const option =
                  fcItem === 'owner' || fcItem === 'approver'
                    ? item[fcItem]?.split('|').filter((val) => val.trim())
                    : item[fcItem];
                if (!option)
                  return changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option);
                const value: ChangeImpactTableData[] = [];
                if (filterData[0][0].name) {
                  ciTableData.map((val) => {
                    if (val.title === filterData[0][0].name) {
                      value.push(val);
                    }
                  });
                  exploreNewItems = value;
                  return false;
                }
                if (option.length > 0) {
                  if (fcItem === 'owner' || fcItem === 'approver') {
                    return option.some(
                      (element) =>
                        filterData[indeOfFcItem].includes(element) ||
                        changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                    );
                  }
                  if (fcItem === 'PersonaName') {
                    return filterData[indeOfFcItem].some(
                      (value) =>
                        option.includes(value) ||
                        changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], value)
                    );
                  }
                  return (
                    filterData[indeOfFcItem]?.includes(option) ||
                    changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                  );
                }

                return false;
              }
            );
            filteredData = newItems;
          } else if (['numCommsPlanned'].includes(fcItem)) {
            // number
            const newItems: ChangeImpactTableData[] = filteredData.filter(
              (item: ChangeImpactTableData) => {
                const option = item[fcItem];
                if (changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option))
                  return true;
                if (option === null || option === undefined) return false;

                return filterData[indeOfFcItem].includes(option.toString());
              }
            );
            filteredData = newItems;
          } else if (['startDate', 'endDate'].includes(fcItem)) {
            // date strings
            const newItems: ChangeImpactTableData[] = filteredData.filter(
              (item: ChangeImpactTableData) => {
                const option = item[fcItem];
                if (changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option))
                  return true;
                if (option?.length > 0) {
                  const value = formatDate(option);
                  return filterData[indeOfFcItem].includes(value);
                }
                return false;
              }
            );
            filteredData = newItems;
          } else if (['persona', 'level03', 'level02', 'level01'].includes(fcItem)) {
            // object array
            const newItems: ChangeImpactTableData[] = filteredData.filter(
              (item: ChangeImpactTableData) => {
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
                      changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], obj.name)
                  );
                return changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
              }
            );
            filteredData = exploreNewItems.length ? exploreNewItems : newItems;
          } else {
            // string array
            const newItems: ChangeImpactTableData[] = filteredData.filter(
              (item: ChangeImpactTableData) => {
                const valueArr = item[fcItem];
                if (
                  Array.isArray(valueArr) &&
                  valueArr.length > 0 &&
                  valueArr.every((val) => typeof val === 'string')
                )
                  return valueArr.some(
                    (element) =>
                      filterData[indeOfFcItem].includes(element) ||
                      changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], element)
                  );
                return changeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], valueArr);
              }
            );

            filteredData = exploreNewItems.length ? exploreNewItems : newItems;
          }
        });
        if (exploreNewItems.length) {
          filteredData = exploreNewItems;
          return filteredData;
        }
        return filteredData;
      };

      const filteredItemsData = filterItems();
      setFilteredItems(filteredItemsData);
    } else if (changeImpactTable) {
      setFilteredItems(ciTableData);
    }
  }, [filterData, changeImpactTable]);

  const getRefineItems = useMemo(() => {
    const hasFilters = Object.values(changeImpactsSearch.state.filters)
      .flat(2)
      .some((value) => value !== undefined);
    const hasSearch =
      changeImpactsSearch.state.searchValue && changeImpactsSearch.state.searchValue.length > 0;

    if (hasFilters || hasSearch) {
      const filteredTable = hasFilters
        ? filteredItems.filter((item) => {
            const filters = changeImpactsSearch.state.filters;

            const numIDFilter = filters.id || '';
            const startDateFilter = filters.startDate || '';
            const titleFilter = filters.title || '';
            const ownerFilter = filters.owner || '';
            const stakeholderGroupsFilter = filters.stakeholderGroups || [];
            const numCommsPlannedFilter = filters.numCommsPlanned || '';
            const degreeImpactPeopleFilter = filters.degreeImpactPeople || '';
            const degreeImpactTechFilter = filters.degreeImpactTech || '';
            const degreeImpactProcessFilter = filters.degreeImpactProcess || '';
            const riskLevelFilter = filters.riskLevel || '';
            const workstreamsFilter = filters.workstreams || [];
            const projectDependenciesFilter = filters.projectDependencies || '';
            const location1Filter = filters.location1 || '';
            const location2Filter = filters.location2 || '';
            const location3Filter = filters.location3 || '';
            const riskLikelihoodFilter = filters.riskLikelihood || '';
            const level01Filter = filters.level01 || '';
            const level02Filter = filters.level02 || '';
            const level03Filter = filters.level03 || '';
            const businessProcessLevel1Filter = filters.businessProcessLevel1 || '';
            const businessProcessLevel2Filter = filters.businessProcessLevel2 || '';
            const businessProcessLevel3Filter = filters.businessProcessLevel3 || '';
            const assignedInterventions = filters.AssignedInterventions || '';
            const changeImpactStatus = filters.ChangeImpactStatus || '';
            const changeImpactState = filters.ChangeImpactState || '';

            const filtersList = {
              matchID: numIDFilter.length > 0 && numIDFilter.includes(item.id),
              matchStartDate:
                startDateFilter.length > 0 && startDateFilter.includes(formatDate(item.startDate)),
              matchTitle: titleFilter.length > 0 && titleFilter.includes(item.title),
              matchOwner:
                ownerFilter.length > 0 &&
                item.owner
                  ?.split(';')
                  .map((owner) => owner.trim())
                  .some((owner) => ownerFilter.includes(owner)),
              matchStakeholderGroup:
                stakeholderGroupsFilter.filter((stakeholder) => stakeholder !== null).length > 0 &&
                [item.stakeholderGroups]
                  .flat(2)
                  .some((stakeholder) => stakeholderGroupsFilter.includes(stakeholder as string)),
              matchDegreeImpactPeople:
                degreeImpactPeopleFilter.length > 0 &&
                degreeImpactPeopleFilter.includes(item.degreeOfImpactPeople),
              matchDegreeImpactTech:
                degreeImpactTechFilter.length > 0 &&
                degreeImpactTechFilter.includes(item.degreeOfImpactTechnology),
              matchDegreeImpactProcess:
                degreeImpactProcessFilter.length > 0 &&
                degreeImpactProcessFilter.includes(item.degreeOfImpactProcess),
              matchRiskLevel:
                riskLevelFilter.length > 0 && riskLevelFilter.includes(item.riskLevel),
              matchWorkstreams:
                workstreamsFilter.filter((workstream) => workstream !== null).length > 0 &&
                [item.workstreams]
                  .flat(2)
                  .some((workstream) => workstreamsFilter.includes(workstream as string)),
              matchProjectDependencies:
                Array.isArray(projectDependenciesFilter) &&
                projectDependenciesFilter.filter((projectDependency) => projectDependency !== null)
                  .length > 0 &&
                [item.projectDependencies]
                  .flat(2)
                  .some((projectDependency) =>
                    projectDependenciesFilter.includes(projectDependency as string)
                  ),
              matchLocation1:
                Array.isArray(location1Filter) &&
                location1Filter.filter((location1) => location1 !== null).length > 0 &&
                [item.location1]
                  .flat(2)
                  .some((location1) => location1Filter.includes(location1 as string)),
              matchLocation2:
                Array.isArray(location2Filter) &&
                location2Filter.filter((location2) => location2 !== null).length > 0 &&
                [item.location2]
                  .flat(2)
                  .some((location2) => location2Filter.includes(location2 as string)),
              matchLocation3:
                Array.isArray(location3Filter) &&
                location3Filter.filter((location3) => location3 !== null).length > 0 &&
                [item.location3]
                  .flat(2)
                  .some((location3) => location3Filter.includes(location3 as string)),
              matchRiskLikelihood:
                riskLikelihoodFilter.length > 0 &&
                riskLikelihoodFilter.includes(item.riskLikelihood),
              matchLevel01:
                Array.isArray(level01Filter) &&
                level01Filter.filter((level01) => level01 !== null).length > 0 &&
                [item.level01]
                  .flat(2)
                  .some((level01) => level01Filter.includes(level01?.name as string)),
              matchLevel02:
                Array.isArray(level02Filter) &&
                level02Filter.filter((level02) => level02 !== null).length > 0 &&
                [item.level02]
                  .flat(2)
                  .some((level02) => level02Filter.includes(level02?.name as string)),
              matchLevel03:
                Array.isArray(level03Filter) &&
                level03Filter.filter((level03) => level03 !== null).length > 0 &&
                [item.level03]
                  .flat(2)
                  .some((level03) => level03Filter.includes(level03?.name as string)),
              matchBusinessProcessLevel1:
                Array.isArray(businessProcessLevel1Filter) &&
                businessProcessLevel1Filter.filter((processLevel1) => processLevel1 !== null)
                  .length > 0 &&
                [item.businessProcessLevel1]
                  .flat(2)
                  .some((processLevel1) =>
                    businessProcessLevel1Filter.includes(processLevel1 as string)
                  ),
              matchBusinessProcessLevel2:
                Array.isArray(businessProcessLevel2Filter) &&
                businessProcessLevel2Filter.filter((processLevel1) => processLevel1 !== null)
                  .length > 0 &&
                [item.businessProcessLevel2]
                  .flat(2)
                  .some((processLevel2) =>
                    businessProcessLevel2Filter.includes(processLevel2 as string)
                  ),
              matchBusinessProcessLevel3:
                Array.isArray(businessProcessLevel3Filter) &&
                businessProcessLevel3Filter.filter((processLevel3) => processLevel3 !== null)
                  .length > 0 &&
                [item.businessProcessLevel3]
                  .flat(2)
                  .some((processLevel3) =>
                    businessProcessLevel3Filter.includes(processLevel3 as string)
                  ),
              matchAssignedInterventions:
                Array.isArray(assignedInterventions) &&
                assignedInterventions.filter((processLevel3) => processLevel3 !== null).length >
                  0 &&
                [item.assignedInterventions]
                  .flat(2)
                  .some((processLevel3) => assignedInterventions.includes(processLevel3 as string)),
              matchChangeImpactStatus:
                Array.isArray(changeImpactStatus) &&
                changeImpactStatus.filter((changeImpactStatus) => changeImpactStatus !== null)
                  .length > 0 &&
                [item.changeImpactStatus]
                  .flat(2)
                  .some((processLevel3) => changeImpactStatus.includes(processLevel3 as string)),
              matchChangeImpactState:
                Array.isArray(changeImpactState) &&
                changeImpactState.filter((changeImpactState) => changeImpactState !== null).length >
                  0 &&
                [item.changeImpactState]
                  .flat(2)
                  .some((processLevel3) => changeImpactState.includes(processLevel3 as string)),
            };

            const checkFiltersMatch = Object.values(filtersList).some((value) => value === true);

            return checkFiltersMatch;
          })
        : filteredItems;
      const searchValue = changeImpactsSearch.state.searchValue?.toLowerCase();
      if (hasSearch && searchValue) {
        const exactSearch = filteredTable?.filter((option) =>
          changeImpactState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
              ? option[key].map((org) => (org.name ? org.name : org))
              : key === 'startDate' || key === 'endDate'
                ? [formatDate(option[key] as string | number | Date)]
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
          changeImpactState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
              ? option[key].map((org) => (org.name ? org.name : org))
              : key === 'startDate' || key === 'endDate'
                ? [formatDate(option[key] as string | number | Date)]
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
          changeImpactState.activeColumns.some((key) => {
            const value = Array.isArray(option[key])
              ? option[key].map((org) => (org.name ? org.name : org))
              : key === 'startDate' || key === 'endDate'
                ? [formatDate(option[key] as string | number | Date)]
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
  }, [changeImpactsSearch.state, filteredItems]);

  const handleFiltersChange = (filters: Filters) => {
    if (JSON.stringify(changeImpactsSearch.state.filters) !== JSON.stringify(filters)) {
      changeImpactsSearch.handleFiltersChange(filters);
      changeImpactsSearch.handlePageChange(null, 0);
    }
  };

  const changeImpactTableConfig: CITableConfig = changeImpactState.changeImpactTableConfig || null;
  const { presistUserPreference } = useUserPreference();
  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;
  const [filteredActiveColumns, setFilteredActiveColumns] = useState<string[]>([]);
  const [isPreferredSet, setIsPreferredSet] = useState<boolean>(false);
  const preferredDataItem = useRef<CITableConfig | null>(null);
  const userPreferenceTableDataItem = useSelector((state: TRootState) => state.userPreferenceTable);
  const [isFreezeConfig, setIsFreezeConfig] = useState<boolean>(false);
  const [columnWidthsConfig, setColumnWidthsConfig] = useState(initialCIColMinWidth);
  const [shouldUpdateCITableConfig, setShouldUpdateCITableConfig] = useState(false);

  useEffect(() => {
    const newColumnWidthsConfig = { ...columnWidthsConfig };
    const fetchUserTablePreference = () => {
      if (changeImpactTableConfig !== null && changeImpactTableConfig?.activeColumns) {
        const activeColumnData = changeImpactTableConfig.activeColumns.map((column, index) => {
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
        setShouldUpdateCITableConfig(true);
      }
    };
    fetchUserTablePreference();
  }, [changeImpactState.changeImpactTableConfig]);

  useEffect(() => {
    if (shouldUpdateCITableConfig) {
      if (changeImpactTableConfig?.sortBy && changeImpactTableConfig?.sortDir) {
        changeImpactsSearch.setState((prevState) => ({
          ...prevState,
          sortBy: changeImpactTableConfig?.sortBy,
          sortDir: changeImpactTableConfig?.sortDir as SortDirection,
        }));
      }
      setIsPreferredSet(true);
      setShouldUpdateCITableConfig(false);
    }
  }, [shouldUpdateCITableConfig]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setChangeImpactTableConfig(null));
        setIsPreferredSet(false);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      dispatch(
        setCISummary({
          ...changeImpactState?.overAllCISummary,
          filteredCIs: null,
          filteredSGName: null,
        })
      );
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (
        preferredDataItem?.current != null &&
        userPreferenceTableDataItem?.userPreferenceTableData != null
      ) {
        presistUserPreference();
        dispatch(setChangeImpactTableConfig(null));
        setIsPreferredSet(false);
      }
    };
  }, []);

  useEffect(() => {
    if (changeImpactTableConfig != null) {
      const activeColumnData =
        filteredActiveColumns.length > 0 ? filteredActiveColumns : changeImpactState?.activeColumns;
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
            table: 'ChangeImpact',
            level: LevelType.PROJECT, // as per component
            columns: preferredDataItem.current,
          })
        );
      }
    }
  }, [filteredActiveColumns, sortBy, sortDir, isFreezeConfig, columnWidthsConfig]);

  const showLoadingMessage = (
    <TableDataLoadingMessage
      programId={programId}
      title={isTableLoadingMessage.title}
      subTitle={isTableLoadingMessage.subtitle}
      isTableLoading
      type={TableType.CHANGE_IMPACTS}
    />
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Box id="CITable" sx={sx}>
        <Stack>
          <SectionTitle
            title={cITableData?.title}
            subtitle={cITableData?.subtitle}
            hideDescription={hideDescription}
          />
          {/* table */}
          <DeletionModal
            header={deleteChangeImpact.deleteModalHeader(changeImpactsToDelete)}
            body={`${deleteChangeImpact.deletionConfirmationMessage}`}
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
            {isLoadingChangeImpacts ||
            isValidatingChangeImpacts ||
            isLoadingReferenceData ||
            isValidatingReferenceData ? (
              showLoadingMessage
            ) : errorChangeImpactTable ? (
              <NoDataMessage
                programId={programId}
                content={noDataMessageChangeImpactContent.table}
                isLoadingError
              />
            ) : changeImpactTable && changeImpactTable?.length > 0 ? (
              <TableContainer
                id="ciTable"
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
                <TableListSearch<Filters, ChangeImpactState>
                  updateActiveColumns={updateActiveColumns}
                  onFiltersChange={handleFiltersChange}
                  showManageImpact={isManageEnabled}
                  filterOptions={filterGroup as FilterOptionProps[]}
                  state={changeImpactState}
                  isOpenDropdowns={isOpenDropdowns}
                  setIsOpenDropdowns={setIsOpenDropdowns}
                  showSearch
                  handleOnSearch={changeImpactsSearch.handleSearch}
                  elementsData={[
                    { title: actionTitle?.addImpact, onClick: handleAddImpact },
                    {
                      title: actionTitle?.manageData,
                      onClick: () => dispatch(setIsBulkUploadOpen(true)),
                    },
                  ]}
                  showFiltersLoading={false}
                  showFilter={false}
                  defaultFilters={changeImpactState.overAllCISummary?.filteredCIs}
                  type={TableType.CHANGE_IMPACTS}
                  disabledItem={DISABLED_MANAGE_ITEM_CI}
                  selected={changeImpactsSelection.selected}
                  onDeleteSelected={handleDeleteSelected}
                  showEditButtons={isManageEnabled}
                  disableClearFilter={disableClearFilter}
                  handleClearFilter={handleClearFilter}
                  isLoadingDelete={isLoadingDeleteConfirm}
                  onChangedActiveColumns={onChangedActiveColumns}
                />
                {!flickTable && (
                  <CustomTable
                    count={getRefineItems.length}
                    items={changeImpactsSearch
                      .applySorting(getRefineItems)
                      .slice(startIndex, endIndex)}
                    commsItems={getRefineItems}
                    tableEntireData={ciTableData}
                    state={changeImpactState}
                    clearColumnFilter={clearColumnFilter}
                    onDeselectOne={changeImpactsSelection.handleDeselectOne}
                    onDeleteSelected={handleDeleteSelected}
                    onPageChange={changeImpactsSearch.handlePageChange}
                    onRowsPerPageChange={changeImpactsSearch.handleRowsPerPageChange}
                    onSelectOne={changeImpactsSelection.handleSelectOne}
                    onSortChange={changeImpactsSearch.handleSortChange}
                    sortBy={changeImpactsSearch.state.sortBy}
                    sortDir={changeImpactsSearch.state.sortDir}
                    page={changeImpactsSearch.state.page}
                    rowsPerPage={changeImpactsSearch.state.rowsPerPage}
                    selected={changeImpactsSelection.selected}
                    shouldBlur={
                      isOpenDropdowns.isOpenFilter ||
                      isOpenDropdowns.isOpenManageImpacts ||
                      isOpenDropdowns.isOpenAttribute
                    }
                    cellStyles={cellStylesChangeImpact()}
                    showEditButtons={isManageEnabled}
                    handleOnRowClick={handleOnRowClick}
                    showResultPerPage
                    filterColumn={filterColumn}
                    handleFilterColumn={setFilterColumn}
                    filterData={filterData}
                    handleFilterData={setFilterData}
                    isSortingEnable
                    isFilterEnable
                    type={TableType.CHANGE_IMPACTS}
                    setDisableClearFilter={setDisableClearFilter}
                    onColumnFilterChange={onColumnFilterChange}
                    isShowCheckbox
                    setFilteredActiveColumns={setFilteredActiveColumns}
                    isPreferredSet={isPreferredSet}
                    isFreezeConfig={isFreezeConfig}
                    setIsFreezeConfig={setIsFreezeConfig}
                    columnWidthsConfig={columnWidthsConfig}
                    setColumnWidthsConfig={setColumnWidthsConfig}
                    defaultFilterColumnsAllValue={filterColumnsAllValue}
                    CIData={ciTableData}
                    changeImpactState={changeImpactState}
                  />
                )}
              </TableContainer>
            ) : (
              <NoDataMessage
                programId={programId}
                content={noDataMessageChangeImpactContent.table}
                isLoadingError
              />
            )}
          </SkeletonLoading>
        </Stack>
      </Box>
    </Fade>
  );
}

export default ChangeImpactsTable;
