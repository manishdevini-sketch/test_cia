// react
import { useState, useMemo } from 'react';
// utils
import { monthNames } from 'src/utils/generateMonthDates';
// constant
import {
  ComparisonFieldCommunication,
  ComparisonFieldProgramProject,
  ComparisonFieldStakeholder,
} from 'src/constants/insightsDashboard';
import { EstNoOfEmployees } from 'src/constants/stakeholder';

// function
import { compareRiskProfiles } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsProjectRisk';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

const SORT_ORDER_HML = ['High', 'Medium', 'Low', null];
const SORT_ORDER_PNN = ['Positive', 'Neutral', 'Negative', null];
const SORT_ORDER_EST_OF_EMPLOYEES: EstNoOfEmployees[] = Object.values(EstNoOfEmployees);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getTotalUnmitigatedCI = (item: any) => {
  const { unmitigatedChangeImpacts, changeImpactOverall } = item;
  return unmitigatedChangeImpacts !== undefined &&
    unmitigatedChangeImpacts !== null &&
    changeImpactOverall
    ? Math.round((unmitigatedChangeImpacts / changeImpactOverall) * 100)
    : 0;
};

const useTableMods = (
  data,
  isStakeholder,
  defaultSortKey = '',
  defaultSortOrder = 'asc',
  defaultSize = 5,
  tableType = ''
) => {
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [sortOrder, setSortOrder] = useState(
    defaultSortKey === ComparisonFieldProgramProject.riskProfile ||
      ComparisonFieldStakeholder.priority
      ? 'desc'
      : defaultSortOrder
  );
  const [size, setSize] = useState(defaultSize);
  let modifiedData = data;
  if (data[0].plannedCommunicationForStakeholders) {
    modifiedData = data[0].plannedCommunicationForStakeholders;
  }
  const customSort = (list, dataSortKey) =>
    list.sort((a, b) => {
      let aEntityName;
      let bEntityName;

      // eslint-disable-next-line no-restricted-globals
      if (isNaN(a[dataSortKey]) || isNaN(b[dataSortKey])) {
        if (typeof a[dataSortKey] === 'number' || typeof b[dataSortKey] === 'number') {
          aEntityName = typeof a[dataSortKey] === 'number' ? a[dataSortKey] : 0;
          bEntityName = typeof b[dataSortKey] === 'number' ? b[dataSortKey] : 0;
        } else {
          aEntityName = a[dataSortKey] || '';
          bEntityName = b[dataSortKey] || '';
        }
      } else {
        aEntityName = Number(a[dataSortKey]) || 0;
        bEntityName = Number(b[dataSortKey]) || 0;
      }

      if (typeof aEntityName !== 'number') {
        return sortOrder === SortOrder.ASC
          ? aEntityName.localeCompare(bEntityName, undefined, {
              sensitivity: 'base',
              ignorePunctuation: true,
              numeric: true,
              caseFirst: 'upper',
            })
          : bEntityName.localeCompare(aEntityName, undefined, {
              sensitivity: 'base',
              ignorePunctuation: true,
              numeric: true,
              caseFirst: 'upper',
            });
      }
      if (aEntityName < bEntityName) return sortOrder === SortOrder.ASC ? -1 : 1;
      if (aEntityName > bEntityName) return sortOrder === SortOrder.ASC ? 1 : -1;
      return 0;
    });

  const modData = useMemo(() => {
    let sortedData = [...modifiedData];
    if (tableType === 'commsProgramORProject') {
      const HeaderKeyMapsProgOrProj = {
        [ComparisonFieldCommunication.commsByProgramProject]: 'entityName',
        [ComparisonFieldCommunication.plannedCommsThisMonth]: 'plannedComms',
        [ComparisonFieldCommunication.plannedCommsNextMonth]: 'actualComms',
        [ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth]: 'unmitigatedComms',
        [ComparisonFieldCommunication.groupWithMostCommsThisMonth]: 'numberofCommsChannel',
      };

      sortedData = [...data[0].thisMonthTopComms];
      const dataSortKey = HeaderKeyMapsProgOrProj[sortKey];

      if (dataSortKey) {
        sortedData = customSort(sortedData, dataSortKey);
      }
    } else if (tableType === 'commsStakeholder') {
      if (sortKey !== 'Project' && monthNames.includes(sortKey)) {
        sortedData = sortedData.map((dataItem) => {
          dataItem = { ...dataItem };
          dataItem?.plannedMonth?.map((monthList) => {
            const manthName = monthNames[monthList.month - 1];
            dataItem[manthName] = monthList.noOfCommunication;
          });
          return dataItem;
        });
      }
      let dataSortKey = sortKey;
      if (sortKey === 'Project') dataSortKey = 'projectName';

      sortedData = customSort(sortedData, dataSortKey);
    } else if (tableType === 'communication') {
      const HeaderKeyMapsComms = {
        [ComparisonFieldCommunication.enterpriseCommsByProgram]: 'programName',
        [ComparisonFieldCommunication.plannedCommsThisMonth]: 'plannedCommsThisMonth',
        [ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth]: 'unmitigatedCIThismonth',
        [ComparisonFieldCommunication.groupWithMostCommsThisMonth]: 'numOfCommsThisMonthGroup',
        [ComparisonFieldCommunication.plannedCommsNextMonth]: 'PlannedCommsNextMonth',
        [ComparisonFieldCommunication.changeImpactsWithoutCommsNextMonth]: 'unmitigatedCINextMonth',
        [ComparisonFieldCommunication.GroupwithMostCommsNextMonth]: 'numOfCommsNextMonthGroup',
      };
      const dataSortKey = HeaderKeyMapsComms[sortKey];
      let enterpriseCommsByProgram: any[] = [];
      sortedData.map((dataItem, index) => {
        const enterpriseComms = dataItem.enterpriseCommsByProgram[0];
        enterpriseCommsByProgram.push({ ...enterpriseComms, IIndex: index });
      });

      if (dataSortKey) {
        enterpriseCommsByProgram = customSort(enterpriseCommsByProgram, dataSortKey);
        sortedData = enterpriseCommsByProgram.map((dataItem) => ({
          ...sortedData[dataItem.IIndex],
          enterpriseCommsByProgram: [dataItem],
        }));
      }
    } else {
      // SORT THE DATA
      sortedData = sortedData.sort((a, b) => {
        if (sortKey === ComparisonFieldProgramProject.riskProfile) {
          const aValue = {
            riskProfileScore: a.riskProfile?.score || 0,
            ...a,
          };
          const bValue = {
            riskProfileScore: b.riskProfile?.score || 0,
            ...b,
          };

          return sortOrder === SortOrder.DESC
            ? compareRiskProfiles(aValue, bValue)
            : compareRiskProfiles(bValue, aValue);
        }

        if (
          sortKey === ComparisonFieldProgramProject.businessImpactRisk ||
          sortKey === ComparisonFieldStakeholder.priority ||
          sortKey === ComparisonFieldStakeholder.changeIntensity ||
          sortKey === ComparisonFieldStakeholder.influence
        ) {
          const aScore = SORT_ORDER_HML.indexOf(a[sortKey]);
          const bScore = SORT_ORDER_HML.indexOf(b[sortKey]);
          if (aScore !== bScore) {
            return sortOrder === SortOrder.DESC ? aScore - bScore : bScore - aScore;
          }
        }

        if (sortKey === ComparisonFieldProgramProject.averageAnticipatedPerception) {
          const aScore = SORT_ORDER_PNN.indexOf(a[sortKey]);
          const bScore = SORT_ORDER_PNN.indexOf(b[sortKey]);

          if (aScore !== bScore) {
            return sortOrder === SortOrder.DESC ? aScore - bScore : bScore - aScore;
          }
        }

        if (isStakeholder && sortKey === ComparisonFieldStakeholder.unmitigatedChangeImpacts) {
          const aScore = getTotalUnmitigatedCI(a);
          const bScore = getTotalUnmitigatedCI(b);

          if (aScore !== bScore) {
            return sortOrder === SortOrder.DESC ? bScore - aScore : aScore - bScore;
          }
        }

        if (
          sortKey === ComparisonFieldProgramProject.unmitigatedChangeImpacts ||
          sortKey === ComparisonFieldProgramProject.totalPercentOfChangeImpacts
        ) {
          const aValue = a[sortKey];
          const bValue = b[sortKey];

          const aString = `${!aValue && aValue !== 0 ? -1 : aValue}`;
          const bString = `${!bValue && bValue !== 0 ? -1 : bValue}`;

          if (sortOrder === SortOrder.DESC) {
            return bString.localeCompare(aString, undefined, { numeric: true });
          }
          return aString.localeCompare(bString, undefined, { numeric: true });
        }

        if (sortKey === ComparisonFieldStakeholder.estNumberOfEmployees) {
          const aScore = SORT_ORDER_EST_OF_EMPLOYEES.indexOf(a[sortKey]);
          const bScore = SORT_ORDER_EST_OF_EMPLOYEES.indexOf(b[sortKey]);

          if (aScore !== bScore) {
            return sortOrder === SortOrder.ASC ? aScore - bScore : bScore - aScore;
          }
        }

        const aString = `${a[sortKey]}`;
        const bString = `${b[sortKey]}`;

        if (sortOrder === SortOrder.ASC) {
          return aString.localeCompare(bString);
        }
        return bString.localeCompare(aString);
      });

      if (sortKey === ComparisonFieldStakeholder.priority) {
        sortedData = sortedData.slice(0, size);

        sortedData.sort((a, b) => {
          const aScore = a.priorityScore;
          const bScore = b.priorityScore;

          const aIsNull = aScore == null;
          const bIsNull = bScore == null;

          if (aIsNull && !bIsNull) return sortOrder === SortOrder.ASC ? -1 : 1;
          if (!aIsNull && bIsNull) return sortOrder === SortOrder.ASC ? 1 : -1;
          if (aIsNull && bIsNull) {
            return a.title.localeCompare(b.title);
          }

          const scoreComparison = sortOrder === SortOrder.ASC ? aScore - bScore : bScore - aScore;

          if (scoreComparison !== 0) return scoreComparison;
          return a.title.localeCompare(b.title);
        });
      }

      if (sortKey === ComparisonFieldCommunication.enterpriseCommsByProgram) {
        // eslint-disable-next-line @typescript-eslint/no-shadow
        sortedData = [...data].sort((a, b) => {
          const aProgramName = a.enterpriseCommsByProgram[0]?.programName || '';
          const bProgramName = b.enterpriseCommsByProgram[0]?.programName || '';

          if (aProgramName < bProgramName) return sortOrder === SortOrder.ASC ? -1 : 1;
          if (aProgramName > bProgramName) return sortOrder === SortOrder.ASC ? 1 : -1;
          return 0;
        });
      }

      if (sortKey === ComparisonFieldCommunication.plannedCommsThisMonth) {
        sortedData = [...data].sort((a, b) => {
          const aPlannedCommsThisMonth =
            Number(a.enterpriseCommsByProgram[0]?.plannedCommsThisMonth) || 0;
          const bPlannedCommsThisMonth =
            Number(b.enterpriseCommsByProgram[0]?.plannedCommsThisMonth) || 0;

          if (aPlannedCommsThisMonth === null) return 1;
          if (bPlannedCommsThisMonth === null) return -1;

          return sortOrder === SortOrder.DESC
            ? bPlannedCommsThisMonth - aPlannedCommsThisMonth
            : aPlannedCommsThisMonth - bPlannedCommsThisMonth;
        });
      }

      if (sortKey === ComparisonFieldCommunication.commsByProgramProject) {
        // eslint-disable-next-line @typescript-eslint/no-shadow
        sortedData = [...data[0].thisMonthTopComms].sort((a, b) => {
          const aEntityName = a.entityName || '';
          const bEntityName = b.entityName || '';
          if (aEntityName < bEntityName) return sortOrder === SortOrder.ASC ? -1 : 1;
          if (aEntityName > bEntityName) return sortOrder === SortOrder.ASC ? 1 : -1;
          return 0;
        });
      } else if (sortKey === ComparisonFieldProgramProject.name) {
        sortedData = customSort(sortedData, sortKey);
      }
    }

    // SIZE THE DATA
    sortedData = sortedData.slice(0, size);
    return sortedData;
  }, [data, sortKey, sortOrder, size]);

  const handleSort = (key) => {
    setSortKey(key);
    if (sortKey === key) {
      setSortOrder(sortOrder === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
    } else {
      setSortOrder(SortOrder.ASC);
    }
  };

  const handleSize = (s) => {
    setSize(s);
  };

  return {
    data: modData,
    sortKey,
    sortOrder,
    handleSort,
    handleSize,
    size,
    rowLimit: defaultSize,
    stakeholderGroupName: data[0]?.stakeholderGroupName,
  };
};

export default useTableMods;
