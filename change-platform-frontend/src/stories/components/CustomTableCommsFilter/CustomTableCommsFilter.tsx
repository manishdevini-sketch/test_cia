// react
import { useEffect, useState } from 'react';
import FilterPanel from 'src/stories/components/FilterPanel/FilterPanel';

// @mui
import { CommonItemProps } from 'src/@types/tableData';
// utils
import { formatDate } from 'src/utils/formatTime';

// type
import {
  riskColumns,
  TableType,
  sortDirection,
  sortOrderAssertedInvention,
  changeImpactStatuses,
  changeImapctstates,
} from 'src/constants/commonValues';
import { SortDirection } from '@mui/material';

interface ICustomTableCommsFilter<ItemProps extends CommonItemProps> {
  column: string;
  items: ItemProps[];
  tableEntireData?: ItemProps[];
  filterColumnsAllValue: string[][];
  filterData: string[][];
  filterColumn: string[];
  open: boolean;
  type?: string;
  updateFilterValueIfRecordDeleted?: (column, filteredList, filteredListWithPreviousData) => void;
  postToServer: (data: string[], list: string[]) => void;
  sortBy: string;
  sortDir: SortDirection;
}

const getUniqueValuesByType = <T extends CommonItemProps>(
  data: T[],
  column: string,
  type: 'string' | 'date' | 'array' | 'objectArray' | 'number',
  sortBy: string,
  sortDir: SortDirection
): string[] => {
  const replaceToHyphenFilter = (value: any): any => {
    if (
      !value ||
      (typeof value === 'string' && value.trim().length === 0) ||
      (Array.isArray(value) && value.length === 0)
    ) {
      return '—';
    }
    return value;
  };
  switch (type) {
    case 'string':
      if (column === 'changeImpactStatus') {
        return [
          ...new Set(data.filter((item) => item[column]).flatMap((item) => item[column])),
        ].sort((a, b) => changeImpactStatuses.indexOf(a) - changeImpactStatuses.indexOf(b));
      }
      if (column === 'changeImpactState') {
        return [
          ...new Set(data.filter((item) => item[column]).flatMap((item) => item[column])),
        ].sort((a, b) => changeImapctstates.indexOf(a) - changeImapctstates.indexOf(b));
      }
      return [
        ...new Set(
          data.flatMap((item) => {
            const rawValue = replaceToHyphenFilter(item[column]);
            if ((column === 'owner' || column === 'approver') && typeof rawValue === 'string') {
              return rawValue.split('|').map((val) => replaceToHyphenFilter(val.trim()));
            }
            return [rawValue];
          })
        ),
      ].sort((a, b) => {
        if (column === 'noOfEmployees') {
          const extractStart = (str) => {
            if (str.includes('+')) {
              // For cases like "5001+", extract the number before '+'
              return parseInt(str.replace('+', ''), 10);
            }
            if (str.includes('-')) {
              // For cases like "[11-50]", extract the first number
              return parseInt(str.split('-')[0].replace(/\[|\]/g, ''), 10);
            }
            return Infinity; // Default for invalid cases
          };

          const startA = extractStart(a);
          const startB = extractStart(b);

          // Sort based on the extracted start numbers
          return column === sortBy && sortDir === sortDirection.DESC
            ? startB - startA
            : startA - startB;
        }

        if (riskColumns.includes(column)) {
          const riskLevels = ['TBD', 'No Impact', 'Very Low', 'Low', 'Medium', 'High', 'Very High'];
          return column === sortBy && sortDir === sortDirection.DESC
            ? riskLevels.indexOf(b) - riskLevels.indexOf(a)
            : riskLevels.indexOf(a) - riskLevels.indexOf(b);
        }

        const aNum = parseFloat(a);
        const bNum = parseFloat(b);

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return column === sortBy && sortDir === sortDirection.DESC ? bNum - aNum : aNum - bNum;
        }

        return column === sortBy && sortDir === sortDirection.DESC
          ? b.localeCompare(a)
          : a.localeCompare(b);
      });
    case 'number':
      return [...new Set(data.map((item) => replaceToHyphenFilter(item[column]).toString()))].sort(
        (a, b) => {
          const aNum = a === '—' ? 0 : parseFloat(a);
          const bNum = b === '—' ? 0 : parseFloat(b);

          return column === sortBy && sortDir === sortDirection.DESC ? bNum - aNum : aNum - bNum;
        }
      );
    case 'date':
      return [
        ...new Set(
          data.map((item) => {
            const value = replaceToHyphenFilter(item[column]);
            return value === '—' ? '—' : formatDate(value);
          })
        ),
      ].sort((a, b) => {
        const dateA = a === '—' ? new Date(0) : new Date(a);
        const dateB = b === '—' ? new Date(0) : new Date(b);

        return column === sortBy && sortDir === sortDirection.DESC
          ? dateB.getTime() - dateA.getTime()
          : dateA.getTime() - dateB.getTime();
      });
    case 'array':
      const getArrayValues = (item: any) =>
        Array.isArray(item[column]) && item[column].length > 0
          ? item[column].map(replaceToHyphenFilter)
          : ['—'];
      if (column === 'assignedInterventions') {
        return [...new Set(data.flatMap((item) => getArrayValues(item)))].sort((a, b) => {
          const isDesc = column === sortBy && sortDir === sortDirection.DESC;

          if (a === '—' && b !== '—') return isDesc ? -1 : 1;
          if (a !== '—' && b === '—') return isDesc ? 1 : -1;
          if (a === '—' && b === '—') return 0;

          return isDesc
            ? sortOrderAssertedInvention.indexOf(b) - sortOrderAssertedInvention.indexOf(a)
            : sortOrderAssertedInvention.indexOf(a) - sortOrderAssertedInvention.indexOf(b);
        });
      }
      return [
        ...new Set(
          data.flatMap((item) => {
            const values = getArrayValues(item);
            return values;
          })
        ),
      ].sort((a, b) => {
        return column === sortBy && sortDir === sortDirection.DESC
          ? b.localeCompare(a)
          : a.localeCompare(b);
      });
    case 'objectArray':
      return [
        ...new Set(
          data.flatMap((item) => {
            const valueArr = item[column];
            if (
              Array.isArray(valueArr) &&
              valueArr.length > 0 &&
              valueArr.every((val) => typeof val === 'object' && val !== null)
            ) {
              return valueArr.map((val) => replaceToHyphenFilter(val.name));
            }
            return ['—'];
          })
        ),
      ].sort((a, b) =>
        column === sortBy && sortDir === sortDirection.DESC
          ? b.localeCompare(a)
          : a.localeCompare(b)
      );
    default:
      return [];
  }
};

export const CustomTableCommsFilter = <ItemProps extends CommonItemProps>(
  props: ICustomTableCommsFilter<ItemProps>
) => {
  const {
    column = '',
    items = [],
    tableEntireData = [],
    updateFilterValueIfRecordDeleted,
    open,
    type = '',
    postToServer,
    filterColumnsAllValue,
    filterColumn,
    filterData,
    sortBy,
    sortDir,
  } = props;

  const [columnItems, setColumnItems] = useState<string[]>([]);
  const [columnItemsAllValue, setColumnItemsAllValue] = useState<string[]>([]);
  const handleOnClick = (selectedList: string[], list: string[]) => {
    postToServer(selectedList, list);
  };

  const strValueColumns: string[] = [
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
    'noOfEmployees',
    'stakeholder',
    'description',
    'ciPeople',
    'ciProcess',
    'ciTechnology',
    'influence',
    'impact',
    'teamPerformance',
    'barriers',
    'motValueDrivers',
    'PersonaName',
    'changeImpactStatus',
    'changeImpactState',
  ];
  const strValueDateColumns: string[] = ['date', 'endDate', 'startDate'];
  const arrValueColumns: string[] = [
    'contentEventType',
    'stakeholderGroups',
    'level03Ids',
    'level02Ids',
    'level01Ids',
    'locations',
    'location2Ids',
    'location3Ids',
    'languages',
    'workstreams',
    'location1',
    'location2',
    'location3',
    'businessProcessLevel1',
    'businessProcessLevel2',
    'businessProcessLevel3',
    'perceptionOfChangeTbd',
    'projectDependencies',
    'assignedInterventions',
  ];
  const objArrValueColumns: string[] = [
    'PersonaName',
    'persona',
    'level03',
    'level02',
    'level01',
    'orgLevel1',
    'orgLevel2',
    'orgLevel3',
    'personas',
    'workstreams',
    'location1',
    'location2',
    'location3',
  ];

  const numValueColumns: string[] = [
    'numCommsPlanned',
    'noOfLinkedCI',
    'noOfLinkedComms',
    'changeImpacts',
  ];
  useEffect(() => {
    if (column === 'PersonaName' && items.length > 0) {
      const uniquePersonas = [
        ...new Set(
          items.flatMap((item) => {
            let valueStr = '';
            if (typeof item['PersonaName'] === 'string') {
              valueStr = item['PersonaName'];
            }
            return valueStr
              .split(',')
              .map((val) => val.trim())
              .filter((val) => val.length > 0);
          })
        ),
      ];
      // only if Aready filter applied for column
      if (filterColumn.length) {
        const indexOfCol = filterColumn.indexOf(column);
        if (indexOfCol > -1) {
          const uniquePersonasAll = [
            ...new Set(
              tableEntireData.flatMap((item) => {
                let valueStr = '';
                if (typeof item['PersonaName'] === 'string') {
                  valueStr = item['PersonaName'];
                }
                return valueStr
                  .split(',')
                  .map((val) => val.trim())
                  .filter((val) => val.length > 0);
              })
            ),
          ];
          setColumnItemsAllValue(uniquePersonasAll);
        }
      }
      setColumnItems(uniquePersonas);
    }
  }, [items, column]);

  useEffect(() => {
    if (type === TableType.STAKEHOLDER && objArrValueColumns.includes(column)) {
      setColumnItems(getUniqueValuesByType(items, column, 'objectArray', sortBy, sortDir));
    } else if (column === 'PersonaName') {
      return;
    } else if (open && column && items.length) {
      if (strValueColumns.includes(column)) {
        setColumnItems(getUniqueValuesByType(items, column, 'string', sortBy, sortDir));
      } else if (strValueDateColumns.includes(column)) {
        setColumnItems(getUniqueValuesByType(items, column, 'date', sortBy, sortDir));
      } else if (arrValueColumns.includes(column)) {
        setColumnItems(getUniqueValuesByType(items, column, 'array', sortBy, sortDir));
      } else if (objArrValueColumns.includes(column)) {
        setColumnItems(getUniqueValuesByType(items, column, 'objectArray', sortBy, sortDir));
      } else if (numValueColumns.includes(column)) {
        setColumnItems(getUniqueValuesByType(items, column, 'number', sortBy, sortDir));
      } else {
        setColumnItems(['—']);
      }
    }
  }, [items, column, open]);

  useEffect(() => {
    if (filterColumn.length) {
      const indexOfCol = filterColumn.indexOf(column);
      if (indexOfCol > -1) {
        if (type === TableType.STAKEHOLDER && objArrValueColumns.includes(column)) {
          setColumnItemsAllValue(
            getUniqueValuesByType(tableEntireData, column, 'objectArray', sortBy, sortDir)
          );
        } else if (column === 'PersonaName') {
          return;
        } else if (open && column && tableEntireData.length) {
          if (strValueColumns.includes(column)) {
            setColumnItemsAllValue(
              getUniqueValuesByType(tableEntireData, column, 'string', sortBy, sortDir)
            );
          } else if (strValueDateColumns.includes(column)) {
            setColumnItemsAllValue(
              getUniqueValuesByType(tableEntireData, column, 'date', sortBy, sortDir)
            );
          } else if (arrValueColumns.includes(column)) {
            setColumnItemsAllValue(
              getUniqueValuesByType(tableEntireData, column, 'array', sortBy, sortDir)
            );
          } else if (objArrValueColumns.includes(column)) {
            setColumnItemsAllValue(
              getUniqueValuesByType(tableEntireData, column, 'objectArray', sortBy, sortDir)
            );
          } else if (numValueColumns.includes(column)) {
            setColumnItemsAllValue(
              getUniqueValuesByType(tableEntireData, column, 'number', sortBy, sortDir)
            );
          } else {
            setColumnItemsAllValue([]);
          }
        }
      }
    }
  }, [tableEntireData, column, open]);

  const getList = (): string[] => {
    if (filterColumn.length) {
      const indexOfCol = filterColumn.indexOf(column);
      if (indexOfCol > -1) {
        if (columnItemsAllValue.length) {
          const filterColumnsAllValueDummy = filterColumnsAllValue[indexOfCol]
            ? filterColumnsAllValue[indexOfCol]
            : filterData[indexOfCol];
          const filterListDummy = filterData[indexOfCol];
          const filteredListWithPreviousData = filterColumnsAllValueDummy.filter((item) =>
            columnItemsAllValue.includes(item)
          );
          const filteredList = filterListDummy.filter((item) => columnItemsAllValue.includes(item));
          if (
            updateFilterValueIfRecordDeleted &&
            filteredListWithPreviousData.length < filterColumnsAllValueDummy.length
          )
            updateFilterValueIfRecordDeleted(column, filteredList, filteredListWithPreviousData);
          return filteredListWithPreviousData;
        }
        if (filterColumnsAllValue[indexOfCol]) return filterColumnsAllValue[indexOfCol];
        return filterData[indexOfCol];
      }
    }
    if (column === 'changeImpactState') {
      return columnItems.sort();
    }
    return columnItems;
  };

  const getDefaultList = (): string[] => {
    if (filterColumn.length) {
      const indexOfCol = filterColumn.indexOf(column);
      if (indexOfCol > -1) {
        if (columnItemsAllValue.length) {
          const filterList = filterData[indexOfCol];
          const filteredArray = filterList.filter((item) => columnItemsAllValue.includes(item));
          return filteredArray;
        }
        return filterData[indexOfCol];
      }
    }
    return [];
  };

  return (
    <FilterPanel
      list={getList()}
      defaultSelected={getDefaultList()}
      onApply={(selectedList, list) => {
        handleOnClick(selectedList, list);
      }}
      columnName={column}
    />
  );
};
