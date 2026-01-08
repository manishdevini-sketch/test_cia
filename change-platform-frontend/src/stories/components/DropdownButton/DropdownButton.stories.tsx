import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import AddIcon from 'src/icons/addIcon';
import FilterIconButton from 'src/icons/filterIconButton';
import DropdownButton, {
  DropdownButtonProps,
} from 'src/stories/components/DropdownButton/DropdownButton';
import { sampleFilterOptions } from 'src/stories/components/DropdownButton/DropdownButton.data';
import DropdownElement, {
  FilterOptions,
} from 'src/stories/components/DropdownButton/DropdownElement';
import deepCopy from 'src/utils/deepCopy';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/DropdownButton',
  component: DropdownButton,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof DropdownButton>;

export default meta;
type Story = StoryObj<typeof DropdownButton>;

interface StoryRenderProps extends Omit<DropdownButtonProps, 'isOpen' | 'setIsOpen'> {
  dropdownElementTitle?: string;
  filterOptions: FilterOptions[];
  buttonText?: string;
  elementPlacement?: 'left' | 'right';
  handleButtonClick?: () => {};
}
function StoryRender(props: StoryRenderProps) {
  const { filterOptions, dropdownElementTitle, buttonText, elementPlacement, handleButtonClick } =
    props;

  // use empty object and initialize with each filterOptions.id as empty array (ie. unchecked)
  const initialChecked: Record<string, string[]> = {};
  filterOptions.forEach((option) => {
    initialChecked[option.id] = [];
  });

  const [isOpen, setIsOpen] = useState(false);
  const [checked, setChecked] = useState(initialChecked);

  function isCheckboxChecked(filterId: string, optionId: string) {
    return checked[filterId].includes(optionId);
  }
  function handleOptionClick(filterId: string, optionId: string) {
    let newChecked;
    if (checked[filterId].includes(optionId)) {
      // remove from checked
      const newArray = checked[filterId].filter((value: string) => value !== optionId);
      newChecked = {
        ...checked,
        [filterId]: newArray,
      };
    } else {
      // add to checked
      const newArray = deepCopy(checked[filterId]);
      newArray.push(optionId);
      newChecked = {
        ...checked,
        [filterId]: newArray,
      };
    }
    setChecked(newChecked);
  }

  return (
    <DropdownButton
      {...props}
      isOpen={isOpen}
      onClick={() => setIsOpen(!isOpen)}
      dropDownElement={
        <DropdownElement
          title={dropdownElementTitle}
          filterOptions={filterOptions}
          isCheckboxChecked={isCheckboxChecked}
          onDropdownElementBlur={() => setIsOpen(false)}
          handleOptionClick={handleOptionClick}
          buttonText={buttonText}
          handleButtonClick={handleButtonClick}
          placement={elementPlacement}
        />
      }
    />
  );
}

export const SimpleFilterButton: Story = {
  args: {
    title: 'Filter by',
    isOpen: false, // will be ignored
    icon: <FilterIconButton />,
    // Omit onChange, selectedValue, those are handled in render fn.
  },
  render: (args) => <StoryRender {...args} filterOptions={sampleFilterOptions} />,
};

export const CustomIconButton: Story = {
  args: {
    title: 'Filter by',
    isOpen: false, // will be ignored
    trailingIcon: <AddIcon />,

    // Omit onChange, selectedValue, those are handled in render fn.
  },
  render: (args) => <StoryRender {...args} filterOptions={sampleFilterOptions} />,
};

export const BlurredButton: Story = {
  args: {
    title: 'Filter by',
    isOpen: false, // will be ignored
    sx: {
      filter: 'blur(4px)',
    },
    // Omit onChange, selectedValue, those are handled in render fn.
  },
  render: (args) => <DropdownButton {...args} />,
};
