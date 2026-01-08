import { useState } from 'react';

import { Meta, StoryObj } from '@storybook/react';

// @mui
import { Stack } from '@mui/system';

// components
import { IColorDotFilter, ColorDotFilter } from 'src/stories/components/ColorDotFilter';

// data
import { heatMap } from 'src/stories/components/HeatMap/HeatMap.data';

const meta = {
  title: 'Display/ColorDotFilter',
  component: ColorDotFilter,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ColorDotFilter>;

export default meta;
type Story = StoryObj<typeof ColorDotFilter>;

interface ISelectFiltersParams<T> {
  [filterId: string]: T;
}

export const ColorDotFilterExample: Story = {
  render: () => {
    const heatMapData = heatMap();

    function generateSelectFiltersParams<T>(
      filterData: IColorDotFilter[],
      defaultValue: T
    ): ISelectFiltersParams<T> {
      const selectFiltersParams: ISelectFiltersParams<T> = {};
      filterData.forEach((e) => {
        selectFiltersParams[e.id] = defaultValue;
      });
      return selectFiltersParams;
    }

    const [filterValues, setFilterValues] = useState(
      generateSelectFiltersParams(heatMapData.colorFilterValues, false)
    );

    const eventTypeFilterEnableHandler = (id: string) => {
      setFilterValues({ ...filterValues, [id]: true });
    };
    const eventTypeFilterDisableHandler = (id: string) => {
      setFilterValues({ ...filterValues, [id]: false });
    };
    return (
      <Stack direction="column" alignItems="end">
        <ColorDotFilter
          valuesObj={filterValues}
          options={heatMapData.colorFilterValues}
          enableFilter={eventTypeFilterEnableHandler}
          disableFilter={eventTypeFilterDisableHandler}
        />
      </Stack>
    );
  },
};
