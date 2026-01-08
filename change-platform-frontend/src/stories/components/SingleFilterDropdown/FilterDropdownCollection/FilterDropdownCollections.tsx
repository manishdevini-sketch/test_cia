// react
import { useEffect, useMemo, useState } from 'react';

// utils
import {
  getItems,
  mapOptionsToMultipleStakeholders,
  generateSingleListItems,
  generateUniqueItemList,
  getAllLevel4Ids,
  removeUnderscoreAndSuffix,
  getAllLevelsByLevel4Id,
  getLevelsForLevel4,
  getLevelIds,
  getItem,
} from 'src/stories/components/SingleFilterDropdown/FilterDropdownCollection/utils';

// type
import type { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';
import type {
  OrganizationBusinessProcessOption,
  OrganizationLocationOption,
  OrganizationOptionsNew,
  OrganizationOption,
  OrganizationSHGMapping,
  OrganizationStakeholderOption,
  OrganizationWorkstreamsOption,
} from 'src/validator/organization-filters';
import {
  GraphName,
  FilterTabType,
  DataPayloadProps,
  setupDataPayload,
} from 'src/@types/organizationFilters';
import { LevelType } from 'src/@types/global';

// next
import { useSearchParams } from 'next/navigation';

// component
import SingleFilterDropdown from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedFilters } from 'src/redux/slices/communication';
import { TRootState } from 'src/redux/rootReducer';
import { setOrganizationLevels } from 'src/redux/slices/referenceData';

interface filterLists {
  stakeholders: Item<OrganizationStakeholderOption>[];
  locations: Item<OrganizationLocationOption>[];
  workstreams: Item<OrganizationWorkstreamsOption>[];
  businessProcess: Item<OrganizationBusinessProcessOption>[];
}

export interface setUpProps {
  label: string;
  items: Item[];
  openStateName: string;
  onClick: (selectedList?: Item[]) => void;
}

interface FilterDropdownCollectionProps {
  projectId?: string;
  programId?: string;
  sectionName: GraphName;
  filterMetaData: OrganizationOption | undefined;
  postToServer: (data: DataPayloadProps) => void;
  setShowNoData: (val: boolean) => void;
  setActiveLevel?: (val: string) => void;
}

const FilterDropdownCollections = ({
  projectId,
  programId,
  sectionName,
  filterMetaData,
  postToServer,
  setShowNoData,
  setActiveLevel,
}: FilterDropdownCollectionProps) => {
  const id = (projectId ?? programId) as string;
  const level = projectId ? LevelType.PROJECT : LevelType.PROGRAM;
  const initialDataPayload = setupDataPayload(id, level);
  const [dataPayload, setDataPayload] = useState(initialDataPayload);
  const [masterFilterType, setMasterFilterType] = useState<FilterTabType | undefined>(undefined);
  const referenceData = useSelector((state: TRootState) => state.referenceData.referenceData);
  const orgLevels = useSelector((state: TRootState) => state.referenceData.orgLevels);

  const dispatch = useDispatch();

  const originalItems: filterLists = {
    stakeholders: generateUniqueItemList(
      getItem<OrganizationStakeholderOption>('stakeholders', filterMetaData)
    ),
    locations: generateUniqueItemList(
      getItem<OrganizationLocationOption>('locations', filterMetaData)
    ),
    workstreams: generateUniqueItemList(
      getItem<OrganizationWorkstreamsOption>('workstreams', filterMetaData)
    ),
    businessProcess: generateUniqueItemList(
      getItem<OrganizationBusinessProcessOption>('bph', filterMetaData)
    ),
  };
  const [currentItems, setCurrentItems] = useState({ ...originalItems });
  const [dropdownVisibility, setDropdownVisibility] = useState({
    stakeholders: false,
    locations: false,
    workstreams: false,
    businessProcess: false,
  });
  const levelID = useSearchParams()?.get('levelID');
  const [selectedcardId] = useState<string | null>(levelID || null);

  const isShgButtonClicked = useSelector((state: TRootState) => state.communication.shgBtnClicked);

  const insightStakeholder = useSelector(
    (state: TRootState) => state.stakeholder.insightStakeholder
  );

  useEffect(() => {
    if (referenceData?.orgLevels) {
      dispatch(setOrganizationLevels(getLevelsForLevel4(referenceData?.orgLevels)));
    }
  }, [referenceData]);

  const handleSelectionForDataPayload = (
    selectedList,
    type: FilterTabType,
    isReset: boolean = false
  ) => {
    let newDataPayload = isReset ? { ...dataPayload, type: [] } : dataPayload;
    if (type === 'workstreams') {
      newDataPayload = {
        ...newDataPayload,
        [type]: selectedList.map((item) => item.id),
      };
    } else if (type === 'stakeholders') {
      const allLevelIds = getLevelIds(selectedList, level);

      newDataPayload = {
        ...newDataPayload,
        ...allLevelIds,
      };
    } else {
      // bph or location
      const group1 = selectedList.filter((item) => item.level === 1);
      const group2 = selectedList.filter((item) => item.level === 2);
      const group3 = selectedList.filter((item) => item.level === 3);

      newDataPayload = {
        ...newDataPayload,
        [`${type}1`]: group1.map((item) => item.id),
        [`${type}2`]: group2.map((item) => item.id),
        [`${type}3`]: group3.map((item) => item.id),
      };
    }

    return newDataPayload;
  };

  const getLevel4IdsFromSelectedList = (selectedList, referenceDataParam) =>
    getAllLevel4Ids(
      selectedList.map((item) => item.id),
      referenceDataParam
    );

  const updateForStakeholders = (processedSelectedList) => {
    setCurrentItems((prev) => {
      const filteredWorkstreams = filterMetaData?.workstreamMapping
        ?.filter((workstream) =>
          processedSelectedList?.some((selected) => selected.id === workstream.Level04uid)
        )
        ?.map((workstream) => workstream.projectworkstreammapuid);

      const updatedWorkstreams = prev.workstreams.filter((workstream) =>
        filteredWorkstreams?.includes(workstream.id)
      );

      const filteredLocations = filterMetaData?.locationMapping
        ?.filter((location) =>
          processedSelectedList?.some((selected) => selected.id === location.Level04uid)
        )
        ?.flatMap((location) => [
          location.Location1UId,
          location?.Location2UId,
          location?.Location3UId,
        ])
        ?.filter((locid) => locid);

      const updatedLocations = prev.locations.filter((location) =>
        filteredLocations?.includes(location.id)
      );

      const filteredBPH = filterMetaData?.bphMapping
        ?.filter((bph) => processedSelectedList?.some((selected) => selected.id === bph.Level04uid))
        ?.map((bph) => bph.bphId);

      const updatedBPH = prev.businessProcess.filter((bph) => filteredBPH?.includes(bph.id));

      return {
        ...prev,
        workstreams: updatedWorkstreams,
        locations: updatedLocations,
        businessProcess: updatedBPH,
      };
    });
  };

  const updateForLocation = (selectedListWithId) => {
    setCurrentItems((prev) => {
      const filteredStakeholders = filterMetaData?.locationMapping
        ?.filter((location) =>
          selectedListWithId?.some(
            (selected) => selected.id === location[`Location${selected.level}UId`]
          )
        )
        ?.map((location) => location.Level04uid);

      const stakeholderIds = getAllLevelsByLevel4Id(
        referenceData?.orgLevels,
        filteredStakeholders,
        level
      );

      const updatedStakeholders = prev.stakeholders.filter((stakeholder) =>
        stakeholderIds?.map((sg) => sg?.id)?.includes(removeUnderscoreAndSuffix(stakeholder.id))
      );

      const filteredWorkstreams = filterMetaData?.workstreamMapping
        ?.filter((workstream) =>
          filteredStakeholders?.some((selected) => selected === workstream.Level04uid)
        )
        ?.map((workstream) => workstream.projectworkstreammapuid);

      const updatedWorkstreams = prev.workstreams.filter((workstream) =>
        filteredWorkstreams?.includes(workstream.id)
      );

      const filteredBPH = filterMetaData?.bphMapping
        ?.filter((bph) => filteredStakeholders?.some((selected) => selected === bph.Level04uid))
        ?.map((bph) => bph.bphId);

      const updatedBPH = prev.businessProcess.filter((bph) => filteredBPH?.includes(bph.id));

      return {
        ...prev,
        stakeholders: updatedStakeholders,
        workstreams: updatedWorkstreams,
        businessProcess: updatedBPH,
      };
    });
  };

  const updateForBPH = (selectedListWithId) => {
    setCurrentItems((prev) => {
      const filteredStakeholders = filterMetaData?.bphMapping
        ?.filter((bph) => selectedListWithId?.some((selected) => selected.id === bph.bphId))
        ?.map((bph) => bph.Level04uid);

      const stakeholderIds = getAllLevelsByLevel4Id(
        referenceData?.orgLevels,
        filteredStakeholders,
        level
      );

      const updatedStakeholders = prev.stakeholders.filter((stakeholder) =>
        stakeholderIds?.map((sg) => sg?.id)?.includes(removeUnderscoreAndSuffix(stakeholder.id))
      );

      const filteredWorkstreams = filterMetaData?.workstreamMapping
        ?.filter((workstream) =>
          filteredStakeholders?.some((selected) => selected === workstream.Level04uid)
        )
        ?.map((workstream) => workstream.projectworkstreammapuid);

      const updatedWorkstreams = prev.workstreams.filter((workstream) =>
        filteredWorkstreams?.includes(workstream.id)
      );

      const filteredLocations = filterMetaData?.locationMapping
        ?.filter((location) =>
          filteredStakeholders?.some((selected) => selected === location.Level04uid)
        )
        ?.flatMap((location) => [
          location.Location1UId,
          location?.Location2UId,
          location?.Location3UId,
        ])
        ?.filter((locid) => locid);

      const updatedLocations = prev.locations.filter((location) =>
        filteredLocations?.includes(location.id)
      );

      return {
        ...prev,
        stakeholders: updatedStakeholders,
        workstreams: updatedWorkstreams,
        locations: updatedLocations,
      };
    });
  };

  const updateForWorkstreams = (selectedListWithId) => {
    setCurrentItems((prev) => {
      const filteredStakeholders = filterMetaData?.workstreamMapping
        ?.filter((workstream) =>
          selectedListWithId?.some((selected) => selected.id === workstream.projectworkstreammapuid)
        )
        ?.map((workstream) => workstream.Level04uid);

      const stakeholderIds = getAllLevelsByLevel4Id(
        referenceData?.orgLevels,
        filteredStakeholders,
        level
      );

      const updatedStakeholders = prev.stakeholders.filter((stakeholder) =>
        stakeholderIds?.map((sg) => sg?.id)?.includes(removeUnderscoreAndSuffix(stakeholder.id))
      );

      const filteredLocations = filterMetaData?.locationMapping
        ?.filter((location) =>
          filteredStakeholders?.some((selected) => selected === location.Level04uid)
        )
        ?.flatMap((location) => [
          location.Location1UId,
          location?.Location2UId,
          location?.Location3UId,
        ])
        ?.filter((locid) => locid);

      const updatedLocations = prev.locations.filter((location) =>
        filteredLocations?.includes(location.id)
      );

      const filteredBPH = filterMetaData?.bphMapping
        ?.filter((bph) => filteredStakeholders?.some((selected) => selected === bph.Level04uid))
        ?.map((bph) => bph.bphId);

      const updatedBPH = prev.businessProcess.filter((bph) => filteredBPH?.includes(bph.id));

      return {
        ...prev,
        stakeholders: updatedStakeholders,
        locations: updatedLocations,
        businessProcess: updatedBPH,
      };
    });
  };

  const updateCurrentItems = (type: FilterTabType, processedSelectedList, selectedListWithId) => {
    switch (type) {
      case 'stakeholders':
        updateForStakeholders(processedSelectedList);
        break;
      case 'location':
        updateForLocation(selectedListWithId);
        break;
      case 'bph':
        updateForBPH(selectedListWithId);
        break;
      case 'workstreams':
        updateForWorkstreams(selectedListWithId);
        break;
      default:
        break;
    }
  };

  const applyCascadingLogic = (selectedList, type: FilterTabType) => {
    // Remove underscore and suffix from id

    const selectedListWithId = selectedList.map((item) => ({
      ...item,
      id: removeUnderscoreAndSuffix(item.id),
    }));
    const processedSelectedList =
      type === 'stakeholders'
        ? getLevel4IdsFromSelectedList(selectedListWithId, referenceData).map((ids) => ({
            id: ids,
          }))
        : selectedListWithId;

    updateCurrentItems(type, processedSelectedList, selectedListWithId);
  };

  const resetOrCascadingFilterLists = (selectedList, type: FilterTabType) => {
    if (masterFilterType !== undefined) {
      // Reset who the master filter is
      if (selectedList.length === 0) {
        setMasterFilterType(undefined);
        setCurrentItems({ ...originalItems }); // Reset all selections
      }
    } else if (masterFilterType === undefined && selectedList.length === 0) {
      // if all selections are cleared
      setCurrentItems({ ...originalItems }); // Reset all selections
    } else {
      // New master filter
      setMasterFilterType(type);
      applyCascadingLogic(selectedList, type);
    }
    return null;
  };

  const handleOnClick = (selectedList, type: FilterTabType) => {
    dispatch(setSelectedFilters(selectedList));
    if (masterFilterType === undefined || masterFilterType === type) {
      resetOrCascadingFilterLists(selectedList, type);
      setShowNoData(currentItems?.stakeholders?.length === 0);
      // setCurrentItems(newCurrentItems);
    } else {
      // No need cascade
      setShowNoData(false);
    }
    const willReset = masterFilterType === type;
    const newDataPayload = handleSelectionForDataPayload(selectedList, type, willReset);
    setDataPayload(newDataPayload);
    postToServer(newDataPayload);

    if (
      (type === 'location' || type === 'bph' || type === 'workstreams') &&
      selectedList.length === 0
    ) {
      const fallbackLevel = level === LevelType.PROGRAM ? 'level03' : 'level04';
      setActiveLevel?.(fallbackLevel);
    }

    // Set the toggle option
    if (type === 'stakeholders') {
      const fallbackLevel = level === LevelType.PROGRAM ? 'level03' : 'level04';
      const levels = selectedList?.map((item) => item.level);
      const levelToSet =
        selectedList && selectedList?.length > 0
          ? `level0${levels.length === 1 ? levels[0] : Math.min(...levels)}`
          : fallbackLevel;

      if (setActiveLevel) {
        setActiveLevel(levelToSet);
      }
    }
  };

  const toggleDropdown = (type: string) => {
    const currentUrl = window.location.href.split('#');
    if (currentUrl[1]) {
      window.history.replaceState(null, '', currentUrl[0]);
    }
    setDropdownVisibility((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const selectedStakeholder = useSelector(
    (state: TRootState) => state.communication.stakeholderGroupAtRisk
  );

  const handleOnClear = () => {
    handleSelectionForDataPayload([], 'stakeholders', true);
  };

  // Return matching indices of selectedStakeholders
  const getSelectedIndices = (stakeholders, selectedStakeholderid) => {
    const selectedIndices: number[] = [];
    stakeholders.forEach((stakeholder, index) => {
      if (
        selectedStakeholderid.some((id) => stakeholder.id === id || stakeholder.id.includes(id))
      ) {
        selectedIndices.push(index);
      }
    });

    return selectedIndices;
  };

  const selectedIndices =
    sectionName === GraphName.CISummary
      ? getSelectedIndices(currentItems.stakeholders, selectedStakeholder)
      : [];

  // Pre filter results on page load/ redirection
  useEffect(() => {
    if (selectedcardId) {
      const selectedList = currentItems.stakeholders
        .filter((item) => item.id.includes(selectedcardId))
        .map((item) => ({ ...item, selected: true }));

      setCurrentItems((prev) => ({
        ...prev,
        stakeholders: prev.stakeholders.map((item) =>
          removeUnderscoreAndSuffix(item.id) === selectedcardId
            ? { ...item, selected: true }
            : { ...item, selected: false }
        ),
      }));

      handleOnClick(selectedList, 'stakeholders');
    }
  }, [selectedcardId]);

  // Pre filter results within page
  useEffect(() => {
    if (insightStakeholder) {
      const selectedList = currentItems.stakeholders
        .filter((item) => item.id.includes(insightStakeholder))
        .map((item) => ({ ...item, selected: true }));
      setCurrentItems((prev) => ({
        ...prev,
        stakeholders: prev.stakeholders.map((item) =>
          removeUnderscoreAndSuffix(item.id) === insightStakeholder
            ? { ...item, selected: true }
            : { ...item, selected: false }
        ),
      }));
      handleOnClick(selectedList, 'stakeholders');
    }
  }, [insightStakeholder]);

  return (
    <>
      <SingleFilterDropdown
        key={`${sectionName}Stakeholder`}
        title={'Stakeholders'}
        open={dropdownVisibility.stakeholders}
        items={currentItems.stakeholders}
        onToggle={() => {
          toggleDropdown('stakeholders');
        }}
        onClick={(selectedList) => {
          handleOnClick(selectedList, 'stakeholders');
        }}
        preSelectedItems={selectedIndices}
        onClear={handleOnClear}
      />
      <SingleFilterDropdown
        key={`${sectionName}Location`}
        title={'Stakeholder-Locations'}
        open={dropdownVisibility.locations}
        items={currentItems.locations}
        onToggle={() => {
          toggleDropdown('locations');
        }}
        onClick={(selectedList) => {
          handleOnClick(selectedList, 'location');
        }}
        customWidth={'261px'}
      />
      <SingleFilterDropdown
        key={`${sectionName}Workstream`}
        title={projectId ? 'Workstreams' : 'Projects and workstreams'}
        open={dropdownVisibility.workstreams}
        items={currentItems.workstreams}
        onToggle={() => {
          toggleDropdown('workstreams');
        }}
        onClick={(selectedList) => {
          handleOnClick(selectedList, 'workstreams');
        }}
        customWidth={projectId ? undefined : '261px'}
      />

      <SingleFilterDropdown
        key={`${sectionName}Business Process`}
        title={'Business process'}
        open={dropdownVisibility.businessProcess}
        items={currentItems.businessProcess}
        onToggle={() => {
          toggleDropdown('businessProcess');
        }}
        onClick={(selectedList) => {
          handleOnClick(selectedList, 'bph');
        }}
      />
    </>
  );
};

export default FilterDropdownCollections;
