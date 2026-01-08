'use client';

// React
import { useEffect, useMemo, useState } from 'react';

// MUI
import { Stack } from '@mui/material';

// Components
import {
  AddLocationsModal,
  AddStakeholderGroupsModal,
} from '@/stories/components/AddCategoryListModal';
import {
  ITableData,
  TableDataAdd,
  TableDataAddStakeholder,
} from '@/stories/components/TableDataAdd';

// Types
import { AttributesConfigurationProps } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/communication-detail/PageConfiguration';
import { ModalType } from 'src/@types/formPageConfiguration';
import { CommunicationDetails } from 'src/validator/communications/communications';

// Static
import {
  stakeholderButtonText,
  stakeholderNoDataTextForComm,
  locationButtonText,
  onlyLocationAlertMsgText,
  communicationlocationNoDataText,
  communicationlocationErrorText,
} from 'src/_cmp_static';

// Utils
import {
  flattenNestedData,
  getLowestLevel,
  removeDuplicates,
} from '@/stories/components/AddCategoryListModal/utils';
import { getUniqueItems } from 'src/utils/utils';

// validator
import { OrganizationOptions } from 'src/validator/organization-filters';
import { ReferenceData } from 'src/validator/referenceData';
import SelectAllCheckbox from '@/stories/components/TableDataAdd/SelectAllCheckbox';

interface ICommDisplayModalForm {
  content: AttributesConfigurationProps;
  items: string[];
  errorText?: string;
  // This function allows us to apply a customizable `func` to the form
  manipulate?: ({ name, func }: { name: string; func: (value: string[]) => string[] }) => void;
  handleGetlevel04Ids?: (data: CommunicationDetails) => any[];
  communicationTemporary: CommunicationDetails;
  organizationOptions: ReferenceData;
  hasLocationError?: boolean;
}
interface ILevel3 {
  id: any;
  name: any;
  level2Id: any;
  level2Name: any;
}

const CommDisplayModalForm = ({
  content,
  items,
  manipulate,
  errorText,
  handleGetlevel04Ids,
  communicationTemporary,
  organizationOptions,
  hasLocationError,
}: ICommDisplayModalForm) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [associatedLocation04WithShg, setAssociatedLocation04WithShg] = useState<string[]>([]);

  const type: ModalType = content.modalType || ModalType.STAKEHOLDER_GROUP;
  const [isUniqueLocation, setIsUniqueLocation] = useState<boolean>(false);
  const [getDeleteLocationId, setGetDeleteLocationId] = useState('');
  const [addLocationDisabled, setAddLocationDisabled] = useState<number | ''>(0);
  const [editCount, setEditCount] = useState<number>(0);
  const locationlevel = ['location1Ids', 'location2Ids', 'location3Ids'];

  const [uniqueLocationsIdToDelete, setUniqueLocationsIdToDelete] = useState<string[]>([]);

  // Define the level ids
  const LEVEL_1_KEY = 'level_1';
  const LEVEL_2_KEY = 'level_2';
  const LEVEL_3_KEY = 'level_3';
  const LEVEL_4_KEY = 'level_4';

  // Define the mapping logic and flatten the data array
  const mappingRule = {
    // Location keys
    level2: LEVEL_2_KEY,
    level3: LEVEL_3_KEY,
    // organization level keys
    lvl2: LEVEL_2_KEY,
    lvl3: LEVEL_3_KEY,
    lvl4: LEVEL_4_KEY,
    // Business process hierarchy keys
    bph2: LEVEL_2_KEY,
    bph3: LEVEL_3_KEY,
    // Stakeholder group keys
    level4: 'level4',
  };
  const getColumnName = {
    // Note: this is specific to each modal
    level_1: 'location1Ids',
    level_2: 'location2Ids',
    level_3: 'location3Ids',
  };
  // Flatten stakeholder data - will give all the levels, must pass deep-set level to flatten
  const flattenedStakehoderData = useMemo(
    () => flattenNestedData(content.modalData ?? [], mappingRule, 'level4'),
    [content.modalData]
  );

  const flattenedData = useMemo(
    () => flattenNestedData(content.modalData ?? [], mappingRule, LEVEL_3_KEY),
    [content.modalData]
  );

  // Stakeholder table data items
  const stakeholderTableDataItems = items.map((item) => {
    const dataLookup = flattenedStakehoderData?.find((md) => md.id === item);
    return {
      id: item,
      text: dataLookup?.name,
      subtext: `${dataLookup?.filters
        ?.map((f) => flattenedStakehoderData.find((flat) => flat.id === f.filterValue)?.name)
        .join(' / ')} /`,
      personaText: dataLookup?.personas?.map((persona) => persona.name),
    };
  }) as ITableData[];
  // START: Keeping the code for reference if any issue arises
  // Location table data items
  // const tableDataItems = items?.map((item) => {
  //   const dataLookup = flattenedData?.find((md) => md.id === item);
  //   return {
  //     id: item,
  //     text: dataLookup?.name,
  //     subtext: `${dataLookup?.filters
  //       // get display name
  //       ?.map((f) => flattenedData.find((flat) => flat.id === f.filterValue)?.name)
  //       // concatenate with / and add trailing /
  //       .join(' / ')} /`,
  //   };
  // }) as ITableData[];
  const tableDataItems = items?.map((item) => {
    const dataLookup = flattenedData?.find((md) => md.id === item);
    return {
      id: item,
      text: dataLookup?.name,
      subtext:
        dataLookup?.filters && dataLookup?.filters.length > 0
          ? `${dataLookup?.filters
              // get display name
              ?.map((f) => flattenedData.find((flat) => flat.id === f.filterValue)?.name)
              // concatenate with / and add trailing /
              .join(' / ')} /`
          : '',
    };
  }) as ITableData[];
  // END: Keeping the code for reference if any issue arises

  // Helper functions to add/remove items
  const locationWithShgId = (stackholdersData, organizationOptionsComm) => {
    // Check if stackholdersData has level04 and organizationOptionsComm is defined
    if (!stackholdersData?.stakeholderGroups || !organizationOptionsComm) {
      return []; // Return an empty array if data is not available
    }

    // Get unique IDs from level04
    const uniqueLevel04Ids = [...new Set(stackholdersData.stakeholderGroups.map((item) => item))];

    // Filter organizationOptionsComm based on unique IDs
    const get04Location = organizationOptionsComm.shgMapping?.filter((item) =>
      uniqueLevel04Ids.includes(item.id)
    );

    // Return the mapped results if get04Location is found
    if (get04Location && get04Location.length > 0) {
      return get04Location.map((location) => ({
        id: location.id,
        name: location.name,
        locations: location.locations,
      }));
    }

    return []; // Return an empty array if no locations found
  };

  const associatedLowerLevelLocationWithShg = locationWithShgId(
    communicationTemporary,
    organizationOptions
  );

  // last location(particular stackholders) delete error
  const handleCheckShgMappingWithAssociatedLocation04 = () => {
    const getMaxLevelLocations = (associatedLowerLevelLocationWithShg) =>
      associatedLowerLevelLocationWithShg.map((item) => {
        // Find the maximum level
        const maxLevel = Math.max(...item.locations.map((location) => location.level));
        // Filter locations that have the maximum level
        const maxLevelLocations = item.locations.filter((location) => location.level === maxLevel);
        return {
          id: item.id,
          name: item.name,
          locations: maxLevelLocations, // Return all locations with the max level
        };
      });

    const result = getMaxLevelLocations(associatedLowerLevelLocationWithShg);
    if (communicationTemporary.communicationId !== '' && editCount == 0) {
      const filteredArr = result
        .map((item) => {
          const filteredLocations = item.locations.filter((location: any) => {
            const lowestLevel = getLowestLevel(content.modalData ?? [], ModalType.LOCATION);
            const lowestColumn =
              lowestLevel === 'level_1'
                ? 'location1Ids'
                : lowestLevel === 'level_2'
                  ? 'location2Ids'
                  : 'location3Ids';
            return (
              communicationTemporary &&
              communicationTemporary[lowestColumn] &&
              communicationTemporary[lowestColumn]?.includes(location.id)
            );
          });
          return {
            ...item,
            locations: filteredLocations,
          };
        })
        .filter((item) => item.locations.length > 0);
      setAssociatedLocation04WithShg(filteredArr);
    } else {
      setAssociatedLocation04WithShg(result);
    }
  };

  function checkLocationBelongsToSingleId(shgLocationsCollection, locationId) {
    for (const item of shgLocationsCollection) {
      const locations = item.locations;

      // If this SHG contains the locationId and has only one location, disallow deletion
      if (locations.some((location) => location.id === locationId) && locations.length === 1) {
        return true; // The locationId is the only location in this SHG
      }
    }

    return false;
  }

  const filterAndSetData = (locationIds: string[]) => {
    const stackHoldersIds =
      communicationTemporary && communicationTemporary?.stakeholderGroups?.map((item: any) => item);
    const filteredshgMapping =
      organizationOptions &&
      organizationOptions?.shgMapping?.filter((item: any) => stackHoldersIds?.includes(item.id));

    const filterArr1ByLocationIds = (filteredshgMapping, locationIds) =>
      filteredshgMapping
        .map((item: any) => {
          // Filter locations based on locationIds
          const filteredLocations = item.locations.filter((location: any) =>
            locationIds.includes(location.id)
          );

          // Return a new object with the filtered locations
          return {
            ...item,
            locations: filteredLocations,
          };
        })
        .filter((item: any) => item.locations.length > 0); // Optional: Remove items with no locations
    // Usage
    const filteredArr1 = filterArr1ByLocationIds(filteredshgMapping, locationIds);

    const convertArr1ToArr2 = (filteredArr1: string[]) =>
      filteredArr1.flatMap((item: any) =>
        item.locations.map((location: any) => ({
          id: item.id,
          name: item.name,
          locations: [
            {
              id: location.id,
              name: location.name,
              level: location.level,
            },
          ],
        }))
      );

    // Usage
    const addedLocationFromModal = convertArr1ToArr2(filteredArr1);

    setAssociatedLocation04WithShg((prev: any) => [...prev, ...addedLocationFromModal]);
  };

  function deleteFromArr(value: string): (strArr: string[]) => string[] {
    //  Check if the location belongs to a single ID
    if (locationlevel.includes(content.column)) {
      // Function to remove a location by ID
      const removeLocationById = (associatedLocation04WithShg, value) =>
        associatedLocation04WithShg.map((item) => {
          const updatedLocations = item.locations.filter((location) => location.id !== value);
          return {
            ...item,
            locations: updatedLocations,
          };
        });

      const result = removeLocationById(associatedLocation04WithShg, value);
      setAssociatedLocation04WithShg(result);
      // Return a filtering function that removes the specified value from an array
      return function (strArr: string[]): string[] {
        return strArr?.filter((item) => item !== value);
      };
    }
    return function (strArr: string[]): string[] {
      return strArr.filter((item) => item !== value);
    };
  }

  function multipleDeleteFromArr(selected: string[]): (strArr: string[]) => string[] {
    if (locationlevel.includes(content.column)) {
      const removeLocationById = (associatedLocation04WithShgParas, locationIds) =>
        associatedLocation04WithShgParas.map((item) => {
          const updatedLocations = item.locations.filter(
            (location) => !locationIds.includes(location.id)
          );

          return {
            ...item,
            locations: updatedLocations,
          };
        });

      const result = removeLocationById(associatedLocation04WithShg, selected);
      setAssociatedLocation04WithShg(result);
      return (strArr: string[]): string[] => strArr.filter((item) => !selected.includes(item));
    }
    return (strArr: string[]): string[] => strArr.filter((item) => !selected.includes(item));
  }

  const addToArr = (selected: string[], type = '') => {
    if (locationlevel.includes(content.column)) {
      filterAndSetData(selected);
      return (strArr: string[]) => {
        // Combine the arrays and remove duplicates using Set
        let combinedArray: string[] = [];
        if (type == 'stakeholder') {
          combinedArray = [...selected];
        } else {
          combinedArray = [...(strArr ?? []), ...selected];
        }
        return Array.from(new Set(combinedArray));
      };
    }
    return (strArr: string[]) => {
      // Combine the arrays and remove duplicates using Set
      const combinedArray = [...(strArr ?? []), ...selected];
      return Array.from(new Set(combinedArray));
    };
  };

  const textMapping: { [key: string]: { noDataText: string; buttonText: string } } = {
    [ModalType.STAKEHOLDER_GROUP]: {
      noDataText: stakeholderNoDataTextForComm,
      buttonText: stakeholderButtonText,
    },
    [ModalType.LOCATION]: {
      noDataText: communicationlocationNoDataText,
      buttonText: locationButtonText,
    },
  };

  const transformData = () => {
    const associatedLocationWithLevel04 = handleGetlevel04Ids
      ? handleGetlevel04Ids(communicationTemporary)
      : [];
    const level1 =
      associatedLocationWithLevel04?.length &&
      associatedLocationWithLevel04.filter((item: any) => item.level === 1);

    const data =
      level1 &&
      level1?.map((level1Item: { id: string; name: string; level: number }) => {
        const shglevel2 =
          associatedLocationWithLevel04 &&
          associatedLocationWithLevel04?.length &&
          associatedLocationWithLevel04?.filter(
            (item: { id: string; name: string; level: number }) =>
              item.level === 2 && item.name.startsWith(level1Item.name)
          );

        const level2 = getUniqueItems(shglevel2 as { id: string; name: string; level: number }[]);

        const level2Details =
          level2 &&
          level2?.map((level2Item: { id: string; name: string; level: number }) => {
            const level3 =
              associatedLocationWithLevel04 &&
              associatedLocationWithLevel04?.length &&
              associatedLocationWithLevel04?.filter(
                (item: { id: string; name: string; level: number }) =>
                  item.level === 3 &&
                  item.name.startsWith(level1Item.name) &&
                  item.name.split(' -> ')[1] === level2Item.name.split(' -> ')[1]
              );
            return {
              id: level2Item.id,
              name: level2Item.name,
              level3:
                level3 &&
                level3?.map((level3Item: { id: string; name: string }) => ({
                  id: level3Item.id,
                  name: level3Item.name,
                })),
            };
          });

        return {
          id: level1Item.id,
          name: level1Item.name,
          level2: level2Details,
        };
      });
    return removeDuplicates(data);
  };

  const handleLocationOnRemoveStakeHolder = () => {
    const hasCommonIds = (associatedLocation04WithShg) => {
      const seenIds = new Set();
      const duplicates = new Set();

      for (const item of associatedLocation04WithShg) {
        if (seenIds.has(item.id)) {
          duplicates.add(item.id); // Add to duplicates if already seen
        } else {
          seenIds.add(item.id); // Add to seen IDs
        }
      }

      return duplicates.size > 0; // Return true if there are duplicates
    };

    // Check for common IDs
    const commonIdsExist = hasCommonIds(associatedLocation04WithShg);

    if (commonIdsExist) {
      const merged = {};
      associatedLocation04WithShg.forEach((item: any) => {
        const { id, name, locations } = item;
        // If the id is not already in the merged object, initialize it
        if (!merged[id]) {
          merged[id] = {
            id,
            name,
            locations: [],
          };
        }
        // Concatenate the locations
        merged[id].locations = merged[id].locations.concat(locations);
      });
      // Convert the merged object back to an array
      setAssociatedLocation04WithShg(Object.values(merged));
    }

    const associatedLocationItem = associatedLocation04WithShg.flatMap((item: any) =>
      item.locations.map((location) => {
        // Create the text and subtext
        const text = location.level === 1 ? location.name : location?.name?.split(' -> ').pop(); // The name of the location
        const subtext =
          location.level === 1
            ? null // For level 1, use the parent item's name
            : `${location.name.split(' -> ').slice(0, -1).join(' / ')} /`; // For levels 2 and 3, create subtext from the name

        return {
          id: location.id,
          text,
          subtext,
        };
      })
    );

    const getUniqueItems = (associatedLocationItem) => {
      const uniqueIds = new Set();
      return associatedLocationItem.filter((item) => {
        if (!uniqueIds.has(item.id)) {
          uniqueIds.add(item.id);
          return true; // Keep this item
        }
        return false; // Skip this item
      });
    };

    const uniqueItems = getUniqueItems(associatedLocationItem);

    if (uniqueItems) {
      return uniqueItems;
    }
    return [];
  };

  useEffect(() => {
    if (communicationTemporary?.stakeholderGroups) {
      const communcationLevel04 = communicationTemporary?.stakeholderGroups;
      setEditCount(communcationLevel04?.length);
    }
  }, []);

  useEffect(() => {
    if (associatedLowerLevelLocationWithShg.length) {
      const formData: string[] = [];
      associatedLowerLevelLocationWithShg.forEach((item) => {
        if (item.locations && item.locations.length > 0) {
          // Find the maximum level in locations
          const maxLevel = Math.max(...item.locations.map((location) => location.level));

          // Find the IDs of locations that have the maximum level
          const idsAtMaxLevel = item.locations
            .filter((location) => location.level === maxLevel)
            .map((location) => location.id);
          // Add the IDs to the result array
          formData.push(idsAtMaxLevel);
        }
      });

      const getUniqueIds = (arr: string[]) => [...new Set(arr)];

      const uniqueIds = getUniqueIds(formData.flat());
      setAddLocationDisabled(uniqueIds.length);

      const handleReturnMergeIds = (formData): string[] => {
        // Assuming changeImpactTemporary?.location3Ids and formData are defined and valid
        const location3Ids = communicationTemporary?.location3Ids || [];
        const matchingIds = location3Ids.filter((id) =>
          associatedLowerLevelLocationWithShg.some((item) =>
            item.locations.some((location) => location.id === id)
          )
        );

        // Combine the arrays and create a unique set
        const combinedIds = [...new Set([...matchingIds])];
        return combinedIds;
      };
      const columnName = locationlevel.includes(content.column)
        ? content.column
        : getColumnName[content.column];
      manipulate?.({
        name: columnName,
        func: addToArr(
          communicationTemporary.communicationId == ''
            ? formData.flat()
            : editCount == 0
              ? handleReturnMergeIds(formData)
              : formData.flat(),
          'stakeholder'
        ),
      });

      handleCheckShgMappingWithAssociatedLocation04();
    }
  }, [associatedLowerLevelLocationWithShg.length]);

  useEffect(() => {
    if (isUniqueLocation) {
      setTimeout(() => {
        setIsUniqueLocation(false);
      }, 4000);
    }
  }, [isUniqueLocation]);

  const flattenLevel3 = (arr): ILevel3[] => {
    const result: ILevel3[] = [];
    arr.forEach((item) => {
      // Check if level2 exists
      if (item.level2) {
        item.level2.forEach((level2) => {
          // Check if level3 exists
          if (level2.level3) {
            level2.level3.forEach((level3) => {
              // Push the level3 item into the result
              const level3Obj: ILevel3 = {
                id: level3.id,
                name: level3.name,
                level2Id: level2.id,
                level2Name: level2.name,
              };
              result.push(level3Obj);
            });
          }
        });
      }
    });
    return result;
  };

  const flattenLevel4Unique = (arr) => {
    const result = [];
    const seenIds = new Set();
    arr.forEach((item) => {
      if (item.level2) {
        item.level2.forEach((level2) => {
          if (level2.level3) {
            level2.level3.forEach((level3) => {
              if (Array.isArray(level3.level4)) {
                level3.level4.forEach((level4Item) => {
                  if (!seenIds.has(level4Item.id)) {
                    seenIds.add(level4Item.id);
                    // @ts-ignore
                    result.push(level4Item);
                  }
                });
              }
            });
          }
        });
      }
    });

    return result;
  };
  const flattenedLevel4 = flattenLevel4Unique(content.modalData);
  const flattenedLevel3 = flattenLevel3(content.modalData);

  return (
    <Stack>
      {/* Render the Stakeholder Table or Location Table based on modal type */}

      {type === ModalType.STAKEHOLDER_GROUP ? (
        <TableDataAddStakeholder
          noDataText={textMapping[type].noDataText ?? ''}
          buttonText={textMapping[type].buttonText ?? ''}
          onButtonClick={() => setIsModalOpen(true)}
          errorText={errorText ?? ''}
          isError={!!errorText && errorText.length > 0}
          items={stakeholderTableDataItems}
          selectOptions={[]}
          selectedValues={{}}
          handleRemoveItem={(item) => {
            manipulate?.({ name: content.column, func: deleteFromArr(item.id) });
          }}
          isDisabled={flattenedLevel4?.length === communicationTemporary?.stakeholderGroups?.length}
        />
      ) : (
        <TableDataAdd
          type={type}
          buttonText={textMapping[type].buttonText ?? ''}
          onButtonClick={() => setIsModalOpen(true)}
          handleRemoveItem={(item) => {
            // remove deepest level only
            manipulate?.({ name: content.column, func: deleteFromArr(item.id) });
          }}
          items={
            locationlevel.includes(content.column)
              ? handleLocationOnRemoveStakeHolder()
              : tableDataItems
          }
          noDataText={textMapping[type].noDataText ?? ''}
          isError={
            (type === ModalType.LOCATION &&
              hasLocationError &&
              communicationTemporary[content.column].length === 0) ||
            !!errorText
          }
          errorText={
            type === ModalType.LOCATION
              ? communicationlocationErrorText
              : textMapping[type].noDataText
          }
          isAlertShown={uniqueLocationsIdToDelete.length > 0 || isUniqueLocation}
          alertText={onlyLocationAlertMsgText}
          getDeleteLocationId={getDeleteLocationId}
          isDisabled={
            locationlevel.includes(content.column)
              ? addLocationDisabled === handleLocationOnRemoveStakeHolder().length ||
                (!communicationTemporary[content.column] &&
                  communicationTemporary[content.column]?.length === 0)
              : false
          }
          showCheckbox={type === ModalType.LOCATION}
          handleRemoveMultipleItems={(selected) => {
            // remove all selected items
            manipulate?.({ name: content.column, func: multipleDeleteFromArr(selected) });
          }}
          uniqueLocationIdsToDelete={uniqueLocationsIdToDelete}
        />
      )}

      {/* Modal Logic */}
      {isModalOpen &&
        (() => {
          switch (type) {
            case ModalType.STAKEHOLDER_GROUP:
              return (
                <AddStakeholderGroupsModal
                  showClassifySelection={false}
                  isOpen={isModalOpen}
                  data={content.modalData ?? []}
                  personaOptions={content?.personas ?? []}
                  handleConfirm={(formData) => {
                    manipulate?.({
                      name: 'stakeholderGroups',
                      func: addToArr(formData.selected),
                    });

                    setIsModalOpen(false);
                  }}
                  closeModal={() => setIsModalOpen(false)}
                  omitIds={items}
                />
              );
            case ModalType.LOCATION: {
              return (
                <AddLocationsModal
                  key={content.column}
                  isOpen={isModalOpen}
                  handleConfirm={(formData) => {
                    const lowestLevel = getLowestLevel(content.modalData ?? [], ModalType.LOCATION);
                    manipulate?.({
                      name: getColumnName[lowestLevel],
                      func: addToArr(formData.selected),
                    });

                    setIsModalOpen(false);
                  }}
                  closeModal={() => setIsModalOpen(false)}
                  data={transformData()?.filter((md) => !(items as string[]).includes(md.id)) ?? []}
                  omitIds={items as string[]}
                />
              );
            }

            default:
              return null;
          }
        })()}
    </Stack>
  );
};

export default CommDisplayModalForm;
