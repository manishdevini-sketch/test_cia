// react
import { Dispatch, SetStateAction } from 'react';
import { ModalType } from 'src/@types/formPageConfiguration';

// types
import { IOption } from 'src/@types/option';
import {
  Filter,
  FilterOption,
} from 'src/stories/components/AddCategoryListModal/AddCategoryListModalFilters';
import { Option } from 'src/stories/components/AddCategoryListModal/AddCategoryListModalSelection';

// utils
import deepCopy from 'src/utils/deepCopy';

/**
 * Reduces a list of Option[] into a smaller list of Option[] based on one or many filters.
 * @param  {Filter[] | null} filters A list of one or many filters. Filters are applied with a logical AND.
 * @param  {Option[]} options A flat array of options.
 * @return {Option[]} A flat array of options that match all filter criteria, if the filterKey exists.
 */
export const applyFilters = (filters: Filter[] | null, options: Option[]) => {
  // if no filter has been set, return original array
  if (!filters) return deepCopy(options);

  let remainingOptions = deepCopy(options);

  // filter for only those that do have a corresponding entry with same filterKey and filterValue
  filters.forEach((filter) => {
    remainingOptions = remainingOptions.filter((option) =>
      option.filters.some(
        (elem) =>
          elem.filterKey === filter.filterOption && elem.filterValue === filter.filterValue.value
      )
    );
  });

  return remainingOptions;
};

// example output data type
export type FlattenedData = {
  id: string;
  name: string;
  filters?: { filterKey: string; filterValue: string }[];
  // this is an additional field we need just for stakeholder groups
  personas?: { id: string; name: string; personaId?: string }[];
};

export type NestedData = {
  // Below: index signature to allow dynamic key access, needs to be type unknown,
  // otherwise there are problems with the type of filters
  [key: string]: unknown;
} & FlattenedData;

/**
 * Flattens a list of objects with variable degree of nesting into a flat array. Each element in the output array contains
 * the nested path in the filters key. All objects are included.
 * @param  {NestedData[]} nestedData A list of objects with variable keys. Some keys may be of type NestedData as well.
 * @param  { Object.<string, string> } mapping is used to map the filterKey from key in input data to value in output data.
 * @param  {string} outermostKey The key that will be used for the filterKey on elements in the outermost level.
 * @return {FlattenedData[]} A flat array with filters containing the nested path to this element.
 * @example
 * const nestedArray = [
 *   {
 *     id: 'outer-1',
 *     name: 'Outer element',
 *     from: [
 *       {
 *         id: 'inner-1',
 *         name: 'Inner element',
 *       },
 *     ],
 *   },
 * ];
 * const mappingRule = {
 *   from: 'to',
 * };
 * const flattenedData = flattenNestedData(
 * nestedArray,
 * mappingRule,
 * 'nameForOutermostLevel'
 * );
 * // flattenedData will be:
 * [
 *   {
 *     id: 'outer-1',
 *     name: 'Outer element',
 *     filters: [],
 *   },
 *   {
 *     id: 'inner-1',
 *     name: 'Inner element',
 *     filters: [
 *       {
 *         filterKey: 'nameForOutermostLevel',
 *         filterValue: 'outer-1',
 *       },
 *     ],
 *   },
 * ];
 */
export function flattenNestedData(
  nestedData: NestedData[],
  mapping: { [key: string]: string },
  outermostKey: string
): FlattenedData[] {
  return deepCopy(nestedData).reduce((acc: NestedData[], curr: NestedData) => {
    // initiate the outermost level with an empty filter list
    const updatedCurr = { ...curr, filters: curr.filters ? curr.filters : [] };

    acc.push(updatedCurr);

    Object.keys(mapping).forEach((key) => {
      // go through each entry in the mapping object
      if (key in updatedCurr) {
        const nestedElements = updatedCurr[key] as NestedData[];

        // check if key is not null or undefined
        if (nestedElements !== undefined && nestedElements !== null) {
          acc.push(
            ...flattenNestedData(
              nestedElements.map((dataElement: NestedData) => ({
                ...dataElement,
                filters: updatedCurr.filters
                  ? [
                      ...updatedCurr.filters,
                      { filterKey: outermostKey, filterValue: updatedCurr.id },
                    ]
                  : [
                      { filterKey: outermostKey, filterValue: updatedCurr.id },
                      { filterKey: mapping[key], filterValue: updatedCurr.id },
                    ],
              })),
              mapping,
              // the current key becomes the new outermostKey
              mapping[key]
            )
          );
        }
        // remove the nested elements from the current object
        delete updatedCurr[key];
      }
    });
    return acc;
  }, []);
}

/**
 * Flattens a list of objects with variable degree of nesting into a flat array. Each element in the output array contains
 * the nested path in the filters key. Only leaf objects are included.
 * @param  {NestedData[]} nestedData A list of objects with variable keys. Some keys may be of type NestedData as well.
 * @param  { Object.<string, string> } mapping is used to map the filterKey from key in input data to value in output data.
 * @param  {string} outermostKey The key that will be used for the filterKey on elements in the outermost level.
 * @return {FlattenedData[]} A flat array with filters containing the nested path to this element.
 */
export function getLeafNodes(
  nestedData: NestedData[],
  mapping: { [key: string]: string },
  outermostKey: string,
  filters: { filterKey: string; filterValue: string }[] = []
): FlattenedData[] {
  let leafNodes: FlattenedData[] = [];

  nestedData.forEach((data) => {
    const currentFilters = [...filters, { filterKey: outermostKey, filterValue: data.id }];
    let isLeaf = true;

    Object.keys(mapping).forEach((key) => {
      if (data[key] && Array.isArray(data[key]) && (data[key] as unknown[]).length > 0) {
        isLeaf = false;
        leafNodes = leafNodes.concat(
          getLeafNodes(data[key] as NestedData[], mapping, mapping[key], currentFilters)
        );
      }
    });

    if (isLeaf) {
      leafNodes.push({
        ...data,
        id: data.id as string,
        name: data.name as string,
        filters,
      });
    }
  });

  return leafNodes;
}

/**
 * Returns a list of flattened data (FlattenedData[]) with combined filters.
 * @param  {FlattenedData[]} data A flat list of objects that contain the nested path in the filters key.
 * @return {FlattenedData[]} Returns the list of options where a specific searchKey (default `id`) is unique for all entries. Filters will be combined.
 */
export function deduplicateFlattenedData(data: FlattenedData[], uniqueKey = 'id'): FlattenedData[] {
  const deduplication = new Map();

  data.forEach((flattenedData: FlattenedData) => {
    if (deduplication.has(flattenedData[uniqueKey])) {
      // append filters
      deduplication.set(flattenedData[uniqueKey], {
        ...deduplication.get(flattenedData[uniqueKey]),
        filters: [
          ...(deduplication.get(flattenedData[uniqueKey]).filters ?? []),
          ...(flattenedData.filters ?? []),
        ],
      });
    } else {
      // copy over values
      deduplication.set(flattenedData[uniqueKey], flattenedData);
    }
  });
  return [...deduplication.values()];
}

/**
 * Returns a list of options (IOption[]) that were nested at depth===level from a flattenedArray (FlattenedData[]).
 * @param  {FlattenedData[]} flattenedArray A flat list of objects that contain the nested path in the filters key.
 * @param  {number} level The depth level at which the object is nested in: Based on how many elements exist in the filters key array.
 * @returns {IOption[]} Returns the list of options that match the level count.
 */
export const getOptionsFromNestedLevel = (flattenedArray: FlattenedData[], level: number) =>
  [...flattenedArray]
    .filter((elem) => elem.filters?.length === level)
    .map((elem) => ({ id: elem.id, name: elem.name, value: elem.id }) as IOption);

/**
 * Removes all conflicting filters wrt. to the available filter options. If a filter is set to an option that does not exist, it is removed from the filters state through the dispatch.
 * @param  {Filter[] | null} filters A list of all filters set.
 * @param  {Dispatch<SetStateAction<Filter[] | null>>} setFilters The dispatch function to set the filters array.
 * @param  {FilterOption[]} filterOptions The available options the filters can be set to for different labels.
 * @returns {} No return value.
 */
export const removeConflictingFilters = ({
  filters,
  setFilters,
  filterOptions,
}: {
  filters: Filter[] | null;
  setFilters: Dispatch<SetStateAction<Filter[] | null>>;
  filterOptions: FilterOption[];
}) => {
  // if any of the filters is not included in the filterOptions, remove it from the filters
  const conflictingFilters = filters?.filter((f) => {
    // check only the options that match the right level
    const relevantOptions = filterOptions
      .filter((option) => option.label === f.filterOption)
      // unpack the options into one array
      .reduce((acc, filterOption) => [...acc, ...filterOption.options], [] as IOption[]);
    return !relevantOptions.some((option) => option.value === f.filterValue.value);
  });

  // reset the filters to avoid the conflicts
  if (conflictingFilters && conflictingFilters.length !== 0) {
    setFilters(
      (prevVal) =>
        prevVal?.filter(
          (filter) => !conflictingFilters.map((f) => f.filterOption).includes(filter.filterOption)
        ) ?? []
    );
  }
};

// Clean the data by removing empty levels
export const cleanData = (inputData: NestedData[]) =>
  inputData
    ?.map((level1) => {
      if (!level1.level2) return null;
      const level2 = (level1.level2 as NestedData[])
        ?.map((level2Item) => {
          if (!level2Item.level3) return null;
          const level3 = (level2Item.level3 as NestedData[])
            ?.map((level3Item) => {
              if (!level3Item.level4) return null;
              const level4 = Array.isArray(level3Item.level4)
                ? level3Item.level4?.filter((level4Item) => level4Item !== null)
                : [];
              return level4?.length > 0 ? { ...level3Item, level4 } : null;
            })
            ?.filter((level3Item) => level3Item !== null);
          return level3?.length > 0 ? { ...level2Item, level3 } : null;
        })
        ?.filter((level2Item) => level2Item !== null);
      return level2?.length > 0 ? { ...level1, level2 } : null;
    })
    ?.filter((level1Item) => level1Item !== null);

/**
 * Determines the lowest level of a nested data structure based on the provided type.
 *
 * @param {NestedData[]} list - The list of nested data to evaluate.
 * @param {ModalType} [type=ModalType.BUSINESS_PROCESS] - The type of modal to determine the structure of the nested data.
 * @returns {string} - The lowest level in the nested data structure. Possible values are 'level_1', 'level_2', or 'level_3'.
 *
 * @example
 * const data = [
 *   {
 *     bph2: [
 *       {
 *         bph3: []
 *       }
 *     ]
 *   }
 * ];
 * const lowestLevel = getLowestLevel(data, ModalType.BUSINESS_PROCESS);
 * console.log(lowestLevel); // Output: 'level_2'
 */
export const getLowestLevel = (
  list: NestedData[],
  type: ModalType = ModalType.BUSINESS_PROCESS
) => {
  let lowestLevel = 'level_3';
  let level2;
  let level3;

  if (type === ModalType.BUSINESS_PROCESS) {
    level2 = list?.flatMap((elem) => elem?.bph2 ?? []);
    level3 = level2?.flatMap((elem) => elem?.bph3 ?? []);
  } else if (type === ModalType.LOCATION) {
    level2 = list?.flatMap((elem) => elem?.level2 ?? []);
    level3 = level2?.flatMap((elem) => elem?.level3 ?? []);
  }
  if (!level2 || level2.length === 0) {
    lowestLevel = 'level_1';
  } else if (!level3 || level3.length === 0) {
    lowestLevel = 'level_2';
  }
  return lowestLevel;
};

// TODO: this need to be page specific especially for comms and CI
export const getLowestColumnName = (list: NestedData[], type: ModalType) => {
  const level = getLowestLevel(list, type);

  if (type === ModalType.LOCATION) {
    return level === 'level_1'
      ? 'location1Ids'
      : level === 'level_2'
        ? 'location2Ids'
        : 'location3Ids';
  }
  if (type === ModalType.BUSINESS_PROCESS) {
    return level === 'level_1'
      ? 'businessProcessLevel1Ids'
      : level === 'level_2'
        ? 'businessProcessLevel2Ids'
        : 'businessProcessLevel3Ids';
  }
  return '';
};

export const getLowestColumnNumber = (list: NestedData[], type: ModalType) => {
  const level = getLowestLevel(list, type);

  if (type === ModalType.LOCATION) {
    return level === 'level_1' ? 1 : level === 'level_2' ? 2 : 3;
  }
  if (type === ModalType.BUSINESS_PROCESS) {
    return level === 'level_1' ? 1 : level === 'level_2' ? 2 : 3;
  }
  return 0;
};

// display modal utils function

const getUnique = (list) =>
  list?.filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id && t.name === item.name)
  );

export const removeDuplicates = (data) => {
  // filter level1 unique
  const uniqueLevel1s = getUnique(data);
  uniqueLevel1s?.forEach((level1) => {
    if (level1.level2) {
      const uniqlevel2 = getUnique(level1.level2);
      uniqlevel2?.forEach((level2) => {
        if (level2.level3) {
          const uniqLevel3 = getUnique(level2.level3);
          level2.level3 = uniqLevel3;
        }
      });
      level1.level2 = uniqlevel2;
    }
  });

  return uniqueLevel1s;
};
