// components
import { Filter } from 'src/stories/components/SearchAndFilters/SearchAndFilters';
import DropdownElement from 'src/stories/components/DropdownButton/DropdownElement';

// utils
import deepCopy from 'src/utils/deepCopy';

// mock
import { allProjectsFilterOptions } from 'src/_cmp_static';

const FilterDropdown = ({ filters, setFilters }) => {
  function isCheckboxChecked(filterId: string, optionId: string) {
    return filters[filterId]?.includes(optionId);
  }
  function handleOptionClick(filterId: string, optionId: string) {
    let newFilters: Filter;
    if (filters[filterId]?.includes(optionId)) {
      // remove from filters
      const newArray = filters[filterId].filter((value: string) => value !== optionId);
      newFilters = {
        ...filters,
        [filterId]: newArray,
      };
    } else {
      // add to checked
      const newArray = deepCopy(filters[filterId]) ?? [];
      newArray.push(optionId);
      newFilters = {
        ...filters,
        [filterId]: newArray,
      };
    }
    setFilters(newFilters);
  }

  return (
    <DropdownElement
      filterOptions={allProjectsFilterOptions}
      handleOptionClick={handleOptionClick}
      isCheckboxChecked={isCheckboxChecked}
    />
  );
};

export default FilterDropdown;
