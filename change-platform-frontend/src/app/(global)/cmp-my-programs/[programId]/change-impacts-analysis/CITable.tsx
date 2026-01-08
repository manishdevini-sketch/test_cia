'use client';

// react
import { useEffect, useMemo, useRef, useState } from 'react';

// next
import { useRouter } from 'next/navigation';

// mui
import { Box, Fade, Stack, TableContainer, useTheme, SortDirection } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveColumns } from 'src/redux/slices/programChangeImpact';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProgramChangeImpacts from 'src/hooks/backend/useProgramChangeImpacts';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useSearch from 'src/hooks/useSearch';
import { useSelection } from 'src/hooks/useSelection';

// components
import { cellStylesProgramChangeImpact } from '@/[programId]/change-impacts-analysis/TableStyles';
import { NoDataMessage } from '@/stories/components/NoDataMessage';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { CustomTable } from 'src/stories/components/CustomTable';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { DropdownButtonsState, TableListSearch } from 'src/stories/components/TableListSearch';

// types
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { Filters, ProgramChangeImpactState } from 'src/@types/changeImpact';
import { TableType } from 'src/constants/commonValues';
import { FilterOptionProps } from 'src/stories/components/DropdownButton';

// validator
import { CITableConfig, ProgramChangeImpactTableData } from 'src/validator/change-impacts';

// utils
import { formatDate } from 'src/utils/formatTime';

// static
import {
  cITableData,
  fadeInTimeout,
  noDataMessageChangeImpactContent,
  isTableLoadingMessage,
} from 'src/_cmp_static';
import { PageType } from 'src/@types/organizationFilters';
import { DISABLED_MANAGE_ITEM_CI } from 'src/_cmp_static/_validation_modal';
import useUserPreference from 'src/hooks/backend/useUserPreference';
import useAuth from 'src/hooks/useAuth';
import { dispatch } from 'src/redux/store';
import { setCISummary, setProgramChangeImpactTableConfig } from 'src/redux/slices/changeImpact';
import { setUserPreferenceTableData } from 'src/redux/slices/userPreferenceTable';
import { LevelType } from 'src/@types/global';
import { initialCIColMinWidth } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-table)/TableStyles';
import TableDataLoadingMessage from '@/stories/components/NoDataMessage/TableDataLoadingMessage';

export const useChangeImpactsIds = (changeImpacts: ProgramChangeImpactTableData[] | null = []) =>
  useMemo(
    () => (changeImpacts !== null ? changeImpacts.map((changeImpact) => changeImpact.id) : []),
    [changeImpacts]
  );
interface IProgramChangeImpactsTable {
  programId: string;
  hideDescription: boolean;
  showContent: boolean;
  filterName: any;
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
export const CITable = ({
  programId,
  hideDescription,
  showContent,
  filterName,
}: IProgramChangeImpactsTable) => {
  const theme = useTheme();
  const router = useRouter();

  const {
    programChangeImpactTable,
    isLoadingProgramChangeImpacts,
    isValidatingProgramChangeImpacts,
    errorProgramChangeImpactTable,
    mutateProgramChangeImpactsTableGet,
  } = useProgramChangeImpacts(programId);

  const { isLoadingReferenceData, isValidatingReferenceData } = useReferenceData({
    programId,
    pageType: PageType.ChangeImpact,
  });

  const { clientLabel } = useClientLabel();

  const [filterNameTable, setFilterName] = useState(filterName);

  // store
  const programChangeImpactsSearch = useSearch<Filters>();
  const programChangeImpactsIds = useChangeImpactsIds(programChangeImpactTable);
  const programChangeImpactsSelection = useSelection<string>(programChangeImpactsIds);
  const [filterColumn, setFilterColumn] = useState<string[]>([]);
  const [filterData, setFilterData] = useState<string[][] | Item | any>([]);
  const [filteredItems, setFilteredItems] = useState<ProgramChangeImpactTableData[]>([]);
  const [filterColumnsAllValue, setFilterColumnsAllValue] = useState<[][]>([]);
  // upload and download variables
  const changeImpactState = useSelector((state: TRootState) => state.programChangeImpact);

  const changeImpactStateProj = useSelector((state: TRootState) => state.changeImpact);
  const preferanceTableState = useSelector(
    (state: any) => state.userPreferenceTable?.userPreferenceTableData?.columns?.activeColumns
  );

  const ciProgramTableData: ProgramChangeImpactTableData[] = programChangeImpactTable || [];

  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);
  const [isOpenDropdowns, setIsOpenDropdowns] = useState<DropdownButtonsState>({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });

  const [disableClearFilter, setDisableClearFilter] = useState<boolean>(true);
  const [clearColumnFilter, setClearColumnFilter] = useState<boolean>(false);
  const programState = useSelector((state: TRootState) => state.program);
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

  const applyFilter = (criteriaLength, filterCriteriaData) => {
    if (criteriaLength > 0 && filterCriteriaData[0].length && filterCriteriaData[0]) {
      setFilterColumn(['title']);
      setFilterData([[filterCriteriaData[0][0].name]]);
      const allValue: any = ciProgramTableData?.map((item) => item.title).sort() || [];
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

  const handleOnRowClick = (e, item: ProgramChangeImpactTableData) => {
    const eTargetId = e.target.id;
    if (!eTargetId?.toLowerCase().includes('checkbox')) {
      const changeImpactId = programChangeImpactTable?.find((ci) => ci.id === item.id)?.id ?? '';
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${item?.projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}`;
      router.push(`${baseUrl}/${changeImpactId}`);
    }
  };

  const handleDeleteSelected = () => {
    setIsDeletionModalOpen(true);
  };

  const filterGroup: FilterOptions[] = [
    {
      columnName: 'id',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => (item?.startDate ? formatDate(item.startDate) : item.startDate))
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Start date',
    },
    {
      columnName: 'title',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => item?.owner)
            .filter((value) => value !== null && value !== undefined)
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => item?.numCommsPlanned)
            .filter((value) => value !== null && value !== undefined)
            .map(Number)
        ),
      ],
      type: 'checkbox',
      subtitle: 'No. of comms planned',
    },
    {
      columnName: 'currentState',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => item?.degreeOfImpactPeople)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: People',
    },
    {
      columnName: 'degreeImpactTech',
      options: [
        ...new Set(
          ciProgramTableData
            .map((item) => item?.degreeOfImpactPeople)
            .flat(2)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: Technology',
    },
    {
      columnName: 'riskLevel',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => [item?.workstreams])
            .flat(Infinity)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Workstream',
    },
    {
      columnName: 'projectDependencies',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
            .map((item) => item?.degreeOfImpactProcess)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: 'Degree of impact: Process',
    },
    {
      columnName: 'riskLikelihood',
      options: [
        ...new Set(
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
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
          ciProgramTableData
            .flatMap((item) => item?.assignedInterventions)
            .filter((value) => value !== null && value !== undefined)
            .map(String)
        ),
      ],
      type: 'checkbox',
      subtitle: clientLabel.processLevel3,
    },
  ].filter(
    (filterOption): filterOption is FilterOptionProps =>
      filterOption.options.length > 0 && filterOption.type === 'checkbox'
  );

  useEffect(() => {
    // Check if any filter is present
    if (filterColumn.length && filterData.length && programChangeImpactTable) {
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
      let filteredData: ProgramChangeImpactTableData[] = [];
      let exploreNewItems: ProgramChangeImpactTableData[] = [];
      const filterItems = () => {
        filteredData = filteredData.length ? filteredData : ciProgramTableData;
        filterColumn.forEach((fcItem, indeOfFcItem) => {
          if (stringColumns.includes(fcItem)) {
            // strings;
            const newItems: ProgramChangeImpactTableData[] = filteredData.filter(
              (item: ProgramChangeImpactTableData) => {
                const option =
                  fcItem === 'owner' || fcItem === 'approver'
                    ? item[fcItem]?.split('|').filter((val) => val.trim())
                    : item[fcItem];
                if (!option)
                  return programChangeImpactsSearch.matchesHyphenFilter(
                    filterData[indeOfFcItem],
                    option
                  );
                const value: ProgramChangeImpactTableData[] = [];
                if (filterData[0][0].name) {
                  ciProgramTableData.map((val) => {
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
                        programChangeImpactsSearch.matchesHyphenFilter(
                          filterData[indeOfFcItem],
                          element
                        )
                    );
                  }
                  if (fcItem === 'PersonaName') {
                    return filterData[indeOfFcItem].some((value) => option.includes(value));
                  }
                  return (
                    filterData[indeOfFcItem].includes(option) ||
                    programChangeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                  );
                }
                return (
                  filterData[indeOfFcItem].includes(option) ||
                  programChangeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                );
              }
            );
            filteredData = newItems;
          } else if (['numCommsPlanned'].includes(fcItem)) {
            // number
            const newItems: ProgramChangeImpactTableData[] = filteredData.filter(
              (item: ProgramChangeImpactTableData) => {
                const option = item[fcItem];
                if (
                  programChangeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                )
                  return true;

                return filterData[indeOfFcItem].includes(option.toString());
              }
            );
            filteredData = newItems;
          } else if (['startDate', 'endDate'].includes(fcItem)) {
            // date strings
            const newItems: ProgramChangeImpactTableData[] = filteredData.filter(
              (item: ProgramChangeImpactTableData) => {
                const option = item[fcItem];
                if (
                  programChangeImpactsSearch.matchesHyphenFilter(filterData[indeOfFcItem], option)
                )
                  return true;
                if (option?.length > 0) {
                  const value = formatDate(option);
                  return filterData[indeOfFcItem].includes(value);
                }
                return false;
              }
            );
            filteredData = exploreNewItems.length ? exploreNewItems : newItems;
          } else if (['persona', 'level03', 'level02', 'level01'].includes(fcItem)) {
            // object array
            const newItems: ProgramChangeImpactTableData[] = filteredData.filter(
              (item: ProgramChangeImpactTableData) => {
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
                      programChangeImpactsSearch.matchesHyphenFilter(
                        filterData[indeOfFcItem],
                        obj.name
                      )
                  );

                return programChangeImpactsSearch.matchesHyphenFilter(
                  filterData[indeOfFcItem],
                  valueArr
                );
              }
            );
            filteredData = exploreNewItems.length ? exploreNewItems : newItems;
          } else {
            // string array
            const newItems: ProgramChangeImpactTableData[] = filteredData.filter(
              (item: ProgramChangeImpactTableData) => {
                const valueArr = item[fcItem];
                if (
                  Array.isArray(valueArr) &&
                  valueArr.length > 0 &&
                  valueArr.every((val) => typeof val === 'string')
                )
                  return valueArr.some(
                    (element) =>
                      filterData[indeOfFcItem].includes(element) ||
                      programChangeImpactsSearch.matchesHyphenFilter(
                        filterData[indeOfFcItem],
                        element
                      )
                  );

                return programChangeImpactsSearch.matchesHyphenFilter(
                  filterData[indeOfFcItem],
                  valueArr
                );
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
    } else if (programChangeImpactTable) {
      setFilteredItems(ciProgramTableData);
    }
  }, [filterData, programChangeImpactTable]);

  const getRefineItems = useMemo(() => {
    // Check if any filter is present
    const hasFilters = Object.values(programChangeImpactsSearch.state.filters)
      .flat(2)
      .some((value) => value !== undefined);
    const hasSearch =
      programChangeImpactsSearch.state.searchValue &&
      programChangeImpactsSearch.state.searchValue.length > 0;

    if (hasFilters || hasSearch) {
      const filteredTable = hasFilters
        ? filteredItems.filter((item) => {
            const filters = programChangeImpactsSearch.state.filters;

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
            const assignedInterventionsFilters = filters.AssignedInterventions || '';
            const changeImpactStatusFilter = filters.ChangeImpactStatus || '';
            const changeImpactStateFilter = filters.ChangeImpactState || '';

            const filtersList = {
              matchID: numIDFilter.length > 0 && numIDFilter.includes(item.id),
              matchStartDate:
                startDateFilter.length > 0 && startDateFilter.includes(formatDate(item.startDate)),
              matchTitle: titleFilter.length > 0 && titleFilter.includes(item.title),
              matchOwner: ownerFilter.length > 0 && ownerFilter.includes(item.owner),
              matchStakeholderGroup:
                stakeholderGroupsFilter.filter((stakeholder) => stakeholder !== null).length > 0 &&
                [item.stakeholderGroups]
                  .flat(2)
                  .filter((stakeholder): stakeholder is string => stakeholder !== null)
                  .some((stakeholder) => stakeholderGroupsFilter.includes(stakeholder)),
              matchNumCommsPlanned:
                Array.isArray(numCommsPlannedFilter) &&
                numCommsPlannedFilter.filter((numCommsPlanned) => numCommsPlanned !== null).length >
                  0 &&
                [item.numCommsPlanned]
                  .flat(2)
                  .some((numCommsPlanned) =>
                    numCommsPlannedFilter.includes(numCommsPlanned as number)
                  ),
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
                Array.isArray(assignedInterventionsFilters) &&
                assignedInterventionsFilters.filter(
                  (assignedInterventions) => assignedInterventions !== null
                ).length > 0 &&
                [item.assignedInterventions]
                  .flat(2)
                  .some((assignedInterventions) =>
                    assignedInterventionsFilters.includes(assignedInterventions as string)
                  ),
              matchChangeImpactStatus:
                Array.isArray(changeImpactStatusFilter) &&
                changeImpactStatusFilter.filter((changeImpactStatus) => changeImpactStatus !== null)
                  .length > 0 &&
                [item.changeImpactStatus]
                  .flat(2)
                  .some((processLevel3) =>
                    changeImpactStatusFilter.includes(processLevel3 as string)
                  ),
              matchChangeImpactState:
                Array.isArray(changeImpactStateFilter) &&
                changeImpactStateFilter.filter((changeImpactState) => changeImpactState !== null)
                  .length > 0 &&
                [item.changeImpactState]
                  .flat(2)
                  .some((processLevel3) =>
                    changeImpactStateFilter.includes(processLevel3 as string)
                  ),
            };
            const checkFiltersMatch = Object.values(filtersList).some((value) => value === true);

            return checkFiltersMatch;
          })
        : filteredItems;
      const searchValue = programChangeImpactsSearch.state.searchValue?.toLowerCase();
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
  }, [programChangeImpactsSearch.state, filteredItems]);

  const { page, rowsPerPage, sortBy, sortDir } = programChangeImpactsSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const changeImpactTableConfig: CITableConfig =
    changeImpactStateProj.programChangeImpactTableConfig || null;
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
  }, [changeImpactStateProj.programChangeImpactTableConfig]);

  useEffect(() => {
    if (shouldUpdateCITableConfig) {
      if (changeImpactTableConfig?.sortBy && changeImpactTableConfig?.sortDir) {
        programChangeImpactsSearch.setState((prevState) => ({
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
        dispatch(setProgramChangeImpactTableConfig(null));
        setIsPreferredSet(false);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      dispatch(
        setCISummary({
          ...changeImpactStateProj?.overAllCISummary,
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
        dispatch(setProgramChangeImpactTableConfig(null));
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
            level: LevelType.PROGRAM, // as per component
            columns: preferredDataItem.current,
          })
        );
      }
    }
  }, [filteredActiveColumns, sortBy, sortDir, isFreezeConfig, columnWidthsConfig]);

  const showChangeImpactTable = programChangeImpactTable ? (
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
      <TableListSearch<Filters, ProgramChangeImpactState>
        updateActiveColumns={updateActiveColumns}
        onFiltersChange={programChangeImpactsSearch.handleFiltersChange}
        showManageImpact={false}
        filterOptions={filterGroup as FilterOptionProps[]}
        state={changeImpactState}
        isOpenDropdowns={isOpenDropdowns}
        setIsOpenDropdowns={setIsOpenDropdowns}
        showFiltersLoading={false}
        showFilter={false}
        defaultFilters={changeImpactStateProj.overAllCISummary?.filteredCIs}
        type={TableType.CHANGE_IMPACTS}
        disabledItem={DISABLED_MANAGE_ITEM_CI}
        disableClearFilter={disableClearFilter}
        handleClearFilter={handleClearFilter}
        showSearch
        handleOnSearch={programChangeImpactsSearch.handleSearch}
        programId={programId}
        onChangedActiveColumns={onChangedActiveColumns}
      />
      {!flickTable && (
        <CustomTable
          count={getRefineItems.length}
          items={programChangeImpactsSearch
            .applySorting(getRefineItems)
            .slice(startIndex, endIndex)}
          commsItems={getRefineItems}
          state={changeImpactState}
          onDeselectOne={programChangeImpactsSelection.handleDeselectOne}
          onDeleteSelected={handleDeleteSelected}
          onPageChange={programChangeImpactsSearch.handlePageChange}
          onRowsPerPageChange={programChangeImpactsSearch.handleRowsPerPageChange}
          onSelectOne={programChangeImpactsSelection.handleSelectOne}
          onSortChange={programChangeImpactsSearch.handleSortChange}
          sortBy={programChangeImpactsSearch.state.sortBy}
          sortDir={programChangeImpactsSearch.state.sortDir}
          page={programChangeImpactsSearch.state.page}
          rowsPerPage={programChangeImpactsSearch.state.rowsPerPage}
          selected={programChangeImpactsSelection.selected}
          shouldBlur={
            isOpenDropdowns.isOpenFilter ||
            isOpenDropdowns.isOpenManageImpacts ||
            isOpenDropdowns.isOpenAttribute
          }
          cellStyles={cellStylesProgramChangeImpact()}
          handleOnRowClick={handleOnRowClick}
          showResultPerPage
          filterColumn={filterColumn}
          handleFilterColumn={setFilterColumn}
          filterData={filterData}
          handleFilterData={setFilterData}
          isSortingEnable
          isFilterEnable
          type={TableType.CHANGE_IMPACTS}
          isDisabledDelete
          setDisableClearFilter={setDisableClearFilter}
          clearColumnFilter={clearColumnFilter}
          onColumnFilterChange={onColumnFilterChange}
          isShowCheckbox={false}
          setFilteredActiveColumns={setFilteredActiveColumns}
          isPreferredSet={isPreferredSet}
          isFreezeConfig={isFreezeConfig}
          setIsFreezeConfig={setIsFreezeConfig}
          columnWidthsConfig={columnWidthsConfig}
          setColumnWidthsConfig={setColumnWidthsConfig}
          CIData={ciProgramTableData}
          changeImpactState={changeImpactStateProj}
          defaultFilterColumnsAllValue={filterColumnsAllValue}
        />
      )}
    </TableContainer>
  ) : (
    <NoDataMessage
      programId={programId}
      content={noDataMessageChangeImpactContent.table}
      isDataEmpty
    />
  );

  const isLoading = isLoadingProgramChangeImpacts || isValidatingProgramChangeImpacts;
  const isError = errorProgramChangeImpactTable;

  const showLoadingMessage = (
    <TableDataLoadingMessage
      programId={programId}
      title={isTableLoadingMessage.title}
      subTitle={isTableLoadingMessage.subtitle}
      isTableLoading
      type={TableType.CHANGE_IMPACTS}
    />
  );

  const showChangeImpactContent = isLoading ? (
    <TableDataLoadingMessage
      programId={programId}
      title={isTableLoadingMessage.title}
      subTitle={isTableLoadingMessage.subtitle}
      isTableLoading
      type={TableType.CHANGE_IMPACTS}
    />
  ) : isError ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageChangeImpactContent.table}
      isLoadingError
    />
  ) : (
    showChangeImpactTable
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Box id="CITable">
        <Stack>
          <SectionTitle
            title={cITableData?.title}
            subtitle={cITableData?.subtitle}
            hideDescription={hideDescription}
          />
          {/* table */}
          {/* TODO: update this when there is the ticket for the delete in program level */}
          {/* <DeletionModal
            numItems={changeImpactsSelection.selected.length}
            open={isDeletionModalOpen}
            closeModal={handleCloseModal}
            handleClick={handleConfirmDeletion}
          /> */}
          <SkeletonLoading
            variant={SkeletonLoadingType.TABLE}
            crossFadeChildren
            fadeInTimeout={fadeInTimeout}
            sx={{ mt: theme.spacing(4) }}
          >
            {isLoading || isLoadingReferenceData || isValidatingReferenceData
              ? showLoadingMessage
              : showChangeImpactContent}
          </SkeletonLoading>
        </Stack>
      </Box>
    </Fade>
  );
};
