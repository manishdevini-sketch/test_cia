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
  getItemsNew,
} from 'src/stories/components/SingleFilterDropdown/FilterDropdownCollection/utils';

// type
import type { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';
import type {
  OrganizationBusinessProcessOption,
  OrganizationLocationOption,
  OrganizationOptionsNew,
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
  filterMetaData: OrganizationOptionsNew | undefined;
  postToServer: (data: DataPayloadProps) => void;
  setShowNoData: (val: boolean) => void;
  setActiveLevel?: (val: string) => void;
}

const FilterDropdownCollectionNew = ({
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
      getItemsNew<OrganizationStakeholderOption>('stakeholders', filterMetaData)
    ),
    locations: generateUniqueItemList(
      getItemsNew<OrganizationLocationOption>('locations', filterMetaData)
    ),
    workstreams: generateUniqueItemList(
      getItemsNew<OrganizationWorkstreamsOption>('workstreams', filterMetaData)
    ),
    businessProcess: generateUniqueItemList(
      getItemsNew<OrganizationBusinessProcessOption>('bph', filterMetaData)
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
    let newDataPayload = isReset ? initialDataPayload : dataPayload;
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

  const handleOnClick = (selectedList, type: FilterTabType) => {
    dispatch(setSelectedFilters(selectedList));
    if (masterFilterType === undefined || masterFilterType === type) {
      setShowNoData(currentItems?.stakeholders?.length === 0);
    } else {
      // No need cascade
      setShowNoData(false);
    }
    const willReset = masterFilterType === type;
    const newDataPayload = handleSelectionForDataPayload(selectedList, type, willReset);
    setDataPayload(newDataPayload);
    postToServer(newDataPayload);

    // Set the toggle option
    if (type === 'stakeholders') {
      const levels = selectedList?.map((item) => item.level);
      const levelToSet =
        selectedList && selectedList?.length > 0
          ? `level0${levels.length === 1 ? levels[0] : Math.min(...levels)}`
          : 'level01';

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
  const getSelectedIndices = (stakeholders, _selectedStakeholder) =>
    stakeholders.reduce((indices, item, index) => {
      const itemId = removeUnderscoreAndSuffix(item.id);
      const isSelected = Array.isArray(_selectedStakeholder)
        ? _selectedStakeholder.some((s) => s.id?.includes(itemId))
        : itemId === _selectedStakeholder[0].id;
      if (isSelected) indices.push(index);
      return indices;
    }, []);

  const selectedIndices = isShgButtonClicked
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

export default FilterDropdownCollectionNew;
