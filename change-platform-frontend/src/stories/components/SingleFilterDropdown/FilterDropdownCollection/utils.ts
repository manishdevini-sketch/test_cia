// types
import { OptionType } from 'src/@types/organizationFilters';
import type { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';
import {
  OrganizationOptions,
  OrganizationOptionsNew,
  OrganizationOption,
  OrganizationSHGMapping,
} from 'src/validator/organization-filters';
import { ReferenceData } from 'src/validator/referenceData';
import { LevelType } from 'src/@types/global';
import {
  Data,
  Level4,
  LevelStructure,
  LevelIds,
  SelectedItem,
} from 'src/stories/components/SingleFilterDropdown/FilterDropdownCollection/types';

export const sortByName = (a, b) => (a.name < b.name ? -1 : 1);

export const generateSingleListItems = <T extends { id: string; name: string }>(
  list: T[],
  selectedItems?: T[]
): Item<T>[] => {
  const newItems: Item<T>[] = list.map((option) => ({
    ...option,
    selected:
      selectedItems === undefined
        ? false
        : selectedItems.some((selectedItem) => selectedItem.id === option.id),
  }));

  return newItems.sort(sortByName);
};

export const getItems = <T extends { id: string; name: string }>(
  keyName: string,
  filterMetaData?: OrganizationOptions | undefined
): Item<T>[] => {
  if (filterMetaData !== null && filterMetaData !== undefined) {
    const specificData = filterMetaData[keyName];
    if (specificData !== null) return generateSingleListItems(specificData);
  }
  return [];
};

export const getItemsNew = <T extends { id: string; name: string }>(
  keyName: string,
  filterMetaData?: OrganizationOptionsNew | undefined
): Item<T>[] => {
  if (filterMetaData !== null && filterMetaData !== undefined) {
    const specificData = filterMetaData[keyName];
    if (specificData !== null) return generateSingleListItems(specificData);
  }
  return [];
};

export const getItem = <T extends { id: string; name: string }>(
  keyName: string,
  filterMetaData?: OrganizationOption | undefined
): Item<T>[] => {
  if (filterMetaData !== null && filterMetaData !== undefined) {
    const specificData = filterMetaData[keyName];
    if (specificData !== null) return generateSingleListItems(specificData);
  }
  return [];
};

export const removeDuplicatesById = <T extends { id: string }>(dirtyArray: T[]): T[] => {
  const cleanArray: T[] = [];
  const uniqueIds = new Set<string>();

  dirtyArray.forEach((element) => {
    if (!uniqueIds.has(element.id)) {
      cleanArray.push(element);
      uniqueIds.add(element.id);
    }
  });

  return cleanArray;
};

export const mapOptionsToMultipleStakeholders = <T extends { id: string }>(
  haveFilterData: boolean,
  options: T[] | null | undefined,
  optionType: OptionType,
  shgMapping: OrganizationSHGMapping[]
): (T & { stakeholders: OrganizationSHGMapping[] })[] => {
  if (!haveFilterData || !options) return [];

  return options
    .map((option) => {
      const optionToMultiStakeholders = {
        ...option,
        stakeholders: shgMapping.filter((stakeholder) => {
          const stakeholderOption = stakeholder[optionType];
          if (stakeholderOption !== null) {
            return stakeholderOption.some(
              (stakeholderOptionData) => stakeholderOptionData.id === option.id
            );
          }
          return false;
        }),
      };
      return optionToMultiStakeholders;
    })
    .sort(sortByName);
};

export const generateUniqueItemList = <T extends { id: string; name: string }>(
  items
): Item<T>[] => {
  const uniqueItems = removeDuplicatesById<T>(items);
  return generateSingleListItems(uniqueItems);
};

// function to remove the suffix and underscore from the id
export const removeUnderscoreAndSuffix = (id: string): string => {
  const underscoreIndex = id?.indexOf('_');
  return underscoreIndex !== -1 ? id?.substring(0, underscoreIndex) : id;
};

// function to get all level 4 ids from a list of level 1, 2, 3 ids
export const getAllLevel4Ids = (ids, referenceData: ReferenceData): string[] => {
  const processedIds = ids.map(removeUnderscoreAndSuffix);
  const level4Ids: Set<string> = new Set();

  const processLevel4 = (level4) => {
    level4?.forEach((level) => level4Ids.add(level.id));
  };

  const processLevel3 = (level3) => {
    level3?.forEach((level) => processLevel4(level.level4 ?? []));
  };

  const processLevel2 = (level2) => {
    level2?.forEach((level) => processLevel3(level.level3 ?? []));
  };

  referenceData.orgLevels?.forEach((level1) => {
    if (processedIds.includes(level1.id)) {
      processLevel2(level1.level2 ?? []);
    } else {
      level1.level2?.forEach((level2) => {
        if (processedIds.includes(level2.id)) {
          processLevel3(level2.level3 ?? []);
        } else {
          level2.level3?.forEach((level3) => {
            if (processedIds.includes(level3.id)) {
              processLevel4(level3.level4 ?? []);
            } else {
              level3.level4?.forEach((level4) => {
                if (processedIds.includes(level4.id)) {
                  level4Ids.add(level4.id);
                }
              });
            }
          });
        }
      });
    }
  });

  return Array.from(level4Ids);
};

const isDuplicate = (arr, id, level, name) =>
  arr.some((item) => item.id === id && item.level === level && item.name === name);

export const getLevelsForLevel4 = (data: Data) => {
  const result: { [key: string]: { id: string; level: number; name: string; level4?: Level4 }[] } =
    {};
  let index = 0;
  data?.forEach((level1) => {
    level1?.level2?.forEach((level2) => {
      level2?.level3?.forEach((level3) => {
        level3?.level4?.forEach((level4) => {
          // eslint-disable-next-line no-plusplus
          index++;
          if (!result[level4.id]) {
            result[level4.id] = [];
          }
          if (!isDuplicate(result[level4.id], level1.id, 1, level1.name)) {
            result[level4.id].push({ id: level1.id, level: 1, name: level1.name });
          }
          if (!isDuplicate(result[level4.id], level2.id, 2, `${level1.name} -> ${level2.name}`)) {
            result[level4.id].push({
              id: level2.id,
              level: 2,
              name: `${level1.name} -> ${level2.name}`,
            });
          }
          if (
            !isDuplicate(
              result[level4.id],
              level3.id,
              3,
              `${level1.name} -> ${level2.name} -> ${level3.name}`
            )
          ) {
            result[level4.id].push({
              id: level3.id,
              level: 3,
              name: `${level1.name} -> ${level2.name} -> ${level3.name}`,
            });
          }
          result[level4.id].push({
            id: `${level4.id}_${index}`,
            level: 4,
            name: `${level1.name} -> ${level2.name} -> ${level3.name} -> ${level4.name}`,
          });
        });
      });
    });
  });

  return result;
};

export const getAllLevelsByLevel4Id = (orgLevels, level4Ids, levelType) => {
  // Combine all levels for each level4 id sent in level4Ids
  const uniqueLevel4Ids = level4Ids.filter((level4) => level4 !== undefined && level4 !== null);
  const levels = uniqueLevel4Ids
    .map((level4Id) => {
      const result: any[] = [];
      orgLevels.forEach((level1) => {
        level1.level2?.forEach((level2) => {
          level2.level3?.forEach((level3) => {
            level3.level4?.forEach((level4) => {
              if (level4.id === level4Id) {
                result.push(
                  { id: level1.id, level: 1, name: level1.name },
                  { id: level2.id, level: 2, name: level2.name },
                  {
                    id: level3.id,
                    level: 3,
                    name: level3.name,
                  },
                  {
                    id: level4.id,
                    level: 4,
                    name: level4.name,
                  }
                );
              }
            });
          });
        });
      });
      return result;
    })
    .flat();

  // Ensure unique combinations of id, name, and level
  const uniqueCombinations = new Set<string>();
  const result: LevelStructure[] = [];
  let index = 0;

  levels.forEach((level) => {
    if (level?.id && level?.level && level?.name) {
      // eslint-disable-next-line no-plusplus
      index++;
      const uniqueKey = `${level.id}-${level.level}-${level.name}`;
      if (!uniqueCombinations.has(uniqueKey)) {
        uniqueCombinations.add(uniqueKey);
        if (levelType === LevelType.PROJECT) {
          result.push({
            ...level,
          });
        } else if (level.level !== 4) {
          result.push(level);
        }
      }
    }
  });

  return result;
};

export const getLevelIds = (data: SelectedItem[], level: LevelType): LevelIds => {
  const level01Ids = data.filter((item) => item.level === 1).map((item) => item.id);
  const level02Ids = data.filter((item) => item.level === 2).map((item) => item.id);
  const level03Ids = data.filter((item) => item.level === 3).map((item) => item.id);
  const stakeholders =
    level === LevelType.PROJECT
      ? Array.from(
          new Set(data.filter((item) => item.level === 4).map((item) => item.id.split('_')[0]))
        )
      : [];
  return {
    level01Ids,
    level02Ids,
    level03Ids,
    stakeholders,
  };
};
