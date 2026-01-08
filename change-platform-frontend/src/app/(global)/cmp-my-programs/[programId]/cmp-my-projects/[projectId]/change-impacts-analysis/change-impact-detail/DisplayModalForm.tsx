/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

// react
import { useMemo, useState, useEffect } from 'react';

// mui
import { Stack } from '@mui/material';

// components
import {
  AddBusinessProcessModal,
  AddLocationsModal,
  AddStakeholderGroupsModal,
} from '@/stories/components/AddCategoryListModal';
import {
  ITableData,
  TableDataAdd,
  TableDataAddStakeholder,
} from '@/stories/components/TableDataAdd';

// types
import { AttributesConfigurationProps } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/PageConfiguration';
import { ModalType } from 'src/@types/formPageConfiguration';
import { IChangeImpactTemporary } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/[impactId]/page';

// static
import {
  bphButtonText,
  locationButtonText,
  locationNoDataText,
  stakeholderButtonText,
  stakeholderNoDataErrorText,
  stakeholderNoDataText,
  subBusinessAreaButtonText,
  subBusinessAreaNoDataText,
  onlyLocationAlertMsgText,
  communicationlocationErrorText,
} from 'src/_cmp_static';

// validator

// utils
import {
  flattenNestedData,
  getLowestLevel,
  removeDuplicates,
} from '@/stories/components/AddCategoryListModal/utils';
import { classificationOptions } from '@/stories/components/AddCategoryListModal/AddStakeholderGroupsModal';
import { ReferenceData } from 'src/validator/referenceData';

interface IDisplayModalForm {
  content: AttributesConfigurationProps;
  items: string[] | { [key: string]: string }[];
  // this function allows us to apply a customizable `func` to the form
  manipulate?: ({ name, func }: { name: string; func: (value: any[]) => any[] }) => void;
  handleGetlevel04Ids?: (data: IChangeImpactTemporary) => any[];
  changeImpactTemporary: IChangeImpactTemporary;
  organizationOptions: ReferenceData;
  errors: { [key: string]: string };
  hasLocationError?: boolean;
}

const DisplayModalForm = ({
  content,
  items,
  manipulate,
  handleGetlevel04Ids,
  changeImpactTemporary,
  organizationOptions,
  errors,
  hasLocationError,
}: IDisplayModalForm) => {
  // this component is not very generic
  // it renders and updates the form data of the columns being filled through a modal
  // it is currently designed for these use-cases: locations, business process hierarchy, organization levels
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [associatedLocation04WithShg, setAssociatedLocation04WithShg] = useState<string[]>([]);
  const [isStakeholderButtonDisabled, setIsStakeholderButtonDisabled] = useState<boolean>(false);
  const [isBphDisabled, setIsBphDisabled] = useState<boolean>(false);
  const type: ModalType = content.modalType || ModalType.STAKEHOLDER_GROUP;
  const [isUniqueLocation, setIsUniqueLocation] = useState<boolean>(false);
  const [getDeleteLocationId, setGetDeleteLocationId] = useState('');
  const [addLocationDisabled, setAddLocationDisabled] = useState<number | ''>();
  const [editCount, setEditCount] = useState<number>(0);
  const locationlevel = ['location1Ids', 'location2Ids', 'location3Ids'];

  const [uniqueLocationsIdToDelete, setUniqueLocationsIdToDelete] = useState<string[]>([]);

  // define the level ids
  const LEVEL_1_KEY = 'level_1';
  const LEVEL_2_KEY = 'level_2';
  const LEVEL_3_KEY = 'level_3';
  const LEVEL_4_KEY = 'level_4';
  const KEY = 'changeimpactId';

  useEffect(() => {
    if (content.column === 'level04') {
      const level4Values = content.modalData?.flatMap((level1) =>
        Array.isArray(level1.level2)
          ? level1.level2.flatMap((level2) =>
              Array.isArray(level2.level3) ? level2.level3.flatMap((level3) => level3.level4) : []
            )
          : []
      );

      const uniqueLevel4Values = [...new Set(level4Values)];

      // Remove null values and get the length of the unique level4 values

      const uniqueLevel4Items = uniqueLevel4Values
        .filter((value) => value !== null)
        .reduce((acc, current) => {
          const x = acc.find((item) => item.id === current.id);
          if (!x) {
            return acc.concat([current]);
          }
          return acc;
        }, []);
      setIsStakeholderButtonDisabled(uniqueLevel4Items.length === items.length);
    }
    if (
      ['businessProcessLevel3Ids', 'businessProcessLevel2Ids', 'businessProcessLevel1Ids'].includes(
        content.column
      )
    ) {
      const lowestLevel = getLowestLevel(content.modalData ?? []);
      if (lowestLevel === LEVEL_1_KEY) {
        const bph1Names = content.modalData
          ?.map((level1) => level1.name)
          .filter((name) => name !== null);
        setIsBphDisabled(bph1Names?.length === items.length);
      }
      if (lowestLevel === LEVEL_2_KEY) {
        const bph2Names = content.modalData
          ?.flatMap((level1) =>
            Array.isArray(level1.bph2) ? level1.bph2.map((level2) => level2.name) : []
          )
          .filter((name) => name !== null);
        setIsBphDisabled(bph2Names?.length === items.length);
      }
      if (lowestLevel === LEVEL_3_KEY) {
        const bph3Names = content.modalData
          ?.flatMap((level1) =>
            Array.isArray(level1.bph2)
              ? level1.bph2?.flatMap((level2) =>
                  Array.isArray(level2.bph3) ? level2.bph3.map((level3) => level3.name) : []
                )
              : []
          )
          .filter((name) => name !== null);
        setIsBphDisabled(bph3Names?.length === items.length);
      }
    }
  }, [items]);

  // define the mapping logic and flatten the data array
  const mappingRule = {
    // here all keys have been used combined (from stakeholders, bph, location)
    // location keys
    level2: LEVEL_2_KEY,
    level3: LEVEL_3_KEY,
    // organization level keys
    lvl2: LEVEL_2_KEY,
    lvl3: LEVEL_3_KEY,
    lvl4: LEVEL_4_KEY,
    // business process hierarchy keys
    bph2: LEVEL_2_KEY,
    bph3: LEVEL_3_KEY,
    // stakeholder keys
    level4: 'level4',
  };

  const flattenedData = useMemo(
    () => flattenNestedData(content.modalData ?? [], mappingRule, LEVEL_1_KEY),
    [content.modalData]
  );
  // flatten stakeholder data-will give all the levels 04 ,must pass deepset level to flatten
  const flattenedStakehoderData = useMemo(
    () => flattenNestedData(content.modalData ?? [], mappingRule, 'level4'),
    [content.modalData]
  );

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

  const TableDataAddStakeholderItems = () =>
    items?.map((item) => {
      const dataLookup = flattenedStakehoderData?.find((md) => md.id === item.id);
      const personaName = item.personaIds
        ?.map((personaId) => content.personas?.find((persona) => persona.id === personaId)?.name)
        .join(', '); // get persona name
      return {
        id: item,
        text: dataLookup?.name,
        subtext: `${dataLookup?.filters
          // get display name
          ?.map((f) => flattenedData.find((flat) => flat.id === f.filterValue)?.name)
          // concatenate with / and add trailing /
          .join(' / ')} /`,
        personaText: dataLookup?.personas?.map((persona) => persona.name),
      };
    }) as ITableData[];

  // eslint-disable-next-line @typescript-eslint/no-shadow
  const locationWithShgId = (stackholdersData, organizationOptions) => {
    // Check if stackholdersData has level04 and organizationOptions is defined
    if (!stackholdersData?.level04 || !organizationOptions) {
      return []; // Return an empty array if data is not available
    }

    // Get unique IDs from level04
    const uniqueLevel04Ids = [...new Set(stackholdersData.level04.map((item) => item.id))];

    // Filter organizationOptions based on unique IDs
    const get04Location = organizationOptions.shgMapping?.filter((item) =>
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

  const associatedLowerLeverLocationWithShg = locationWithShgId(
    changeImpactTemporary,
    organizationOptions
  );

  // eslint-disable-next-line @typescript-eslint/no-shadow
  const getMaxLevelLocations = (associatedLowerLeverLocationWithShg) =>
    associatedLowerLeverLocationWithShg.map((item) => {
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

  // last location(particular stackholders) delete error
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleCheckShgMappingWithAssociatedLocation04 = (dAta) => {
    const result = getMaxLevelLocations(associatedLowerLeverLocationWithShg);
    if (changeImpactTemporary[KEY] !== '' && editCount === 0) {
      const filteredArr = result
        .map((item) => {
          const filteredLocations = item.locations.filter((location: { id: string }) => {
            const lowestLevel = getLowestLevel(content.modalData ?? [], ModalType.LOCATION);
            const lowestColumn =
              lowestLevel === 'level_1'
                ? 'location1Ids'
                : lowestLevel === 'level_2'
                  ? 'location2Ids'
                  : 'location3Ids';

            return (
              changeImpactTemporary &&
              changeImpactTemporary[lowestColumn] &&
              changeImpactTemporary[lowestColumn]?.includes(location.id)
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
    // Iterate through all items (SHGs)
    // eslint-disable-next-line no-restricted-syntax
    for (const item of shgLocationsCollection) {
      const locations = item.locations;

      // If this SHG contains the locationId and has only one location, disallow deletion
      if (locations.some((location) => location.id === locationId) && locations.length === 1) {
        return true; // The locationId is the only location in this SHG
      }
    }

    return false; // Location can be safely deleted
  }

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

  const filterAndSetData = (locationIds: string[]) => {
    const stackHoldersIds =
      changeImpactTemporary && changeImpactTemporary?.level04?.map((item: any) => item.id);
    const filteredshgMapping =
      organizationOptions &&
      organizationOptions?.shgMapping?.filter((item: any) => stackHoldersIds?.includes(item.id));
    // Usage
    const filteredArr1 = filterArr1ByLocationIds(filteredshgMapping, locationIds);

    // Usage
    const addedLocationFromModal = convertArr1ToArr2(filteredArr1);

    setAssociatedLocation04WithShg((prev: any) => [...prev, ...addedLocationFromModal]);
  };

  // Function to remove a location by ID
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const removeLocationById = (associatedLocation04WithShg, value) =>
    associatedLocation04WithShg.map((item) => {
      const updatedLocations = item.locations.filter((location) => location.id !== value);
      return {
        ...item,
        locations: updatedLocations,
      };
    });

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
        return strArr.filter((item) => item !== value);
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
        let combinedArray;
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

  const addToArrObj = (selected: unknown[]) => (strArr: unknown[]) => [
    // use set to get rid of duplicates, otherwise fails with BE
    ...new Set([...(strArr ?? []), ...selected]),
  ];

  const textMapping: {
    [key: string]: { noDataText: string; buttonText: string; noDataErrorText: string };
  } = {
    [ModalType.LOCATION]: {
      noDataText: locationNoDataText,
      buttonText: locationButtonText,
      noDataErrorText: stakeholderNoDataErrorText,
    },
    [ModalType.SUB_BUSINESS_AREA]: {
      noDataText: subBusinessAreaNoDataText,
      buttonText: subBusinessAreaButtonText,
      noDataErrorText: '',
    },
    [ModalType.STAKEHOLDER_GROUP]: {
      noDataText: stakeholderNoDataText,
      buttonText: stakeholderButtonText,
      noDataErrorText: stakeholderNoDataErrorText,
    },
    [ModalType.BUSINESS_PROCESS]: {
      noDataText: '',
      buttonText: bphButtonText,
      noDataErrorText: '',
    },
  };

  const transformData = () => {
    const associatedLocationWithLevel04 = handleGetlevel04Ids
      ? handleGetlevel04Ids(changeImpactTemporary)
      : [];

    const level1 =
      associatedLocationWithLevel04 &&
      associatedLocationWithLevel04?.length &&
      associatedLocationWithLevel04?.filter(
        (item: { id: string; name: string; level: number }) => item.level === 1
      );
    const data =
      level1 &&
      level1?.map((level1Item: { id: string; name: string; level: number }) => {
        const level2 =
          associatedLocationWithLevel04 &&
          associatedLocationWithLevel04?.length &&
          associatedLocationWithLevel04?.filter(
            (item: { id: string; name: string; level: number }) =>
              item.level === 2 && item.name.startsWith(level1Item.name)
          );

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

  // function to auto populated location if stakeholder delete
  const handleLocationOnRemoveStakeHolder = () => {
    // eslint-disable-next-line @typescript-eslint/no-shadow
    const hasCommonIds = (associatedLocation04WithShg) => {
      const seenIds = new Set();
      const duplicates = new Set();

      // eslint-disable-next-line no-restricted-syntax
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

  // auto-populated location
  const getColumnName = {
    level_1: 'location1Ids',
    level_2: 'location2Ids',
    level_3: 'location3Ids',
  };

  const handleReturnMergeIds = (formData): string[] => {
    if (content && content.modalData) {
      let lowestLocationIds: string[] = [];
      const lowestLevel = getLowestLevel(content.modalData ?? [], ModalType.LOCATION);

      if (lowestLevel === LEVEL_1_KEY)
        lowestLocationIds = changeImpactTemporary?.location1Ids || [];
      else if (lowestLevel === LEVEL_2_KEY)
        lowestLocationIds = changeImpactTemporary?.location2Ids || [];
      else if (lowestLevel === LEVEL_3_KEY)
        lowestLocationIds = changeImpactTemporary?.location3Ids || [];

      const matchingIds = lowestLocationIds.filter((id) =>
        associatedLowerLeverLocationWithShg.some((item) =>
          item.locations.some((location) => location.id === id)
        )
      );

      // Combine the arrays and create a unique set
      const combinedIds = [...new Set([...matchingIds])];

      return combinedIds;
    }
    return [];
  };

  useEffect(() => {
    if (changeImpactTemporary?.level04) {
      const changeImpactLevel04 = changeImpactTemporary?.level04;
      setEditCount(changeImpactLevel04?.length);
    }
  }, []);

  useEffect(() => {
    if (associatedLowerLeverLocationWithShg.length && content && content.modalData) {
      const formData: string[] = [];
      associatedLowerLeverLocationWithShg.forEach((item) => {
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

      const columnName = locationlevel.includes(content.column)
        ? content.column
        : getColumnName[content.column];
      if (columnName) {
        manipulate?.({
          name: columnName,
          func: addToArr(
            changeImpactTemporary[KEY] == ''
              ? formData.flat()
              : editCount == 0
                ? handleReturnMergeIds(formData.flat())
                : formData.flat(),
            'stakeholder'
          ),
        });
      }

      handleCheckShgMappingWithAssociatedLocation04(formData.flat());
    }
  }, [associatedLowerLeverLocationWithShg.length]);

  useEffect(() => {
    if (isUniqueLocation) {
      setTimeout(() => {
        setIsUniqueLocation(false);
      }, 4000);
    }
  }, [isUniqueLocation]);

  return (
    <Stack>
      {content.column === 'level04' ? (
        // This is a special case for stakeholders column as it has a perception of changes dropdown classification
        <TableDataAddStakeholder
          buttonText={textMapping[type].buttonText ?? ''}
          onButtonClick={() => setIsModalOpen(true)}
          handleRemoveItem={(item) => {
            // remove deepest level only
            manipulate?.({ name: content.column, func: deleteFromArr(item.id) });
          }}
          items={TableDataAddStakeholderItems()}
          noDataText={textMapping[type].noDataText ?? ''}
          selectOptions={classificationOptions}
          selectedValues={{}}
          onChange={(item, value) => {
            const updatedItems = items.map((val) => {
              if (val === item.id) {
                return {
                  ...val,
                  perceptionOfChange: classificationOptions.find((opt) => opt.value === value[0])
                    ?.name,
                };
              }
              return val;
            });
            manipulate?.({ name: content.column, func: () => updatedItems });
          }}
          isError={!!errors?.[content.column]}
          errorText={textMapping[type].noDataErrorText ?? ''}
          isDisabled={isStakeholderButtonDisabled}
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
              (!changeImpactTemporary[content.column] ||
                changeImpactTemporary[content.column]?.length === 0)) ||
            !!errors?.[content.column]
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
                !changeImpactTemporary[content.column]
              : isBphDisabled
          }
          showCheckbox={type === ModalType.LOCATION}
          handleRemoveMultipleItems={(selected) => {
            // remove all selected items
            manipulate?.({ name: content.column, func: multipleDeleteFromArr(selected) });
          }}
          uniqueLocationIdsToDelete={uniqueLocationsIdToDelete}
        />
      )}

      {isModalOpen
        ? // using IIFE to avoid creating component with too many props or render function
          // as explained here: https://stackoverflow.com/questions/64769304/advantages-of-rendering-a-component-vs-a-function-returning-jsx-react
          (() => {
            switch (type) {
              case ModalType.LOCATION: {
                const getColumnName = {
                  // Note: this is specific to each modal
                  level_1: 'location1Ids',
                  level_2: 'location2Ids',
                  level_3: 'location3Ids',
                };
                return (
                  <AddLocationsModal
                    key={content.column}
                    isOpen={isModalOpen}
                    handleConfirm={(formData) => {
                      const lowestLevel = getLowestLevel(
                        content.modalData ?? [],
                        ModalType.LOCATION
                      );
                      // add innermost level
                      manipulate?.({
                        name: getColumnName[lowestLevel],
                        func: addToArr(formData.selected),
                      });

                      // There is no need to add lower levels that lead to the selected ones
                      // the lower levels will be added upon creation of the entity itself

                      setIsModalOpen(false);
                    }}
                    closeModal={() => setIsModalOpen(false)}
                    data={
                      // @ts-ignore
                      transformData()?.filter((md) => !(items as string[]).includes(md.id)) ?? []
                    }
                    // do not display the following items in the modal, because they have been selected already
                    omitIds={items as string[]}
                  />
                );
              }
              case ModalType.BUSINESS_PROCESS: {
                return (
                  <AddBusinessProcessModal
                    key={content.column}
                    isOpen={isModalOpen}
                    handleConfirm={(formData) => {
                      // add innermost level
                      manipulate?.({
                        name: content.column,
                        func: addToArr(formData.selected),
                      });

                      // There is no need to add lower levels that lead to the selected ones
                      // the lower levels will be added upon creation of the entity itself

                      setIsModalOpen(false);
                    }}
                    closeModal={() => setIsModalOpen(false)}
                    data={
                      content.modalData?.filter((md) => !(items as string[]).includes(md.id)) ?? []
                    }
                    // do not display the following items in the modal, because they have been selected already
                    omitIds={items as string[]}
                  />
                );
              }
              // TODO more modal types will be added here
              case ModalType.STAKEHOLDER_GROUP:
                return (
                  <AddStakeholderGroupsModal
                    showClassifySelection
                    isOpen
                    data={content.modalData ?? []}
                    personaOptions={content.personas ?? []}
                    handleConfirm={(formData) => {
                      const level04 = formData.selected.map((val: string) => ({
                        id: val,
                        perceptionOfChange: classificationOptions?.find(
                          (option) => option.id === formData.selectedClassification
                        )?.name,
                        personaIds:
                          flattenedStakehoderData
                            .find((item) => item.id === val)
                            ?.personas?.map((persona) => persona?.personaId) ?? [],
                      }));

                      setIsModalOpen(false);
                      manipulate?.({
                        name: 'level04',
                        func: addToArrObj(level04),
                      });
                    }}
                    closeModal={() => setIsModalOpen(false)}
                    omitIds={items?.map((item) => item.id) ?? []}
                  />
                );
              default:
                return null;
            }
          })()
        : null}
    </Stack>
  );
};

export default DisplayModalForm;
