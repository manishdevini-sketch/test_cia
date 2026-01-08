'use client';

// react
import { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Button, Stack, Typography } from '@mui/material';

// components
import EmployeeExperienceDetails, {
  EmployeeExperienceData,
} from '@/stories/components/EmployeeExperienceDetails/EmployeeExperienceDetails';

// static data
import { CICategories } from 'src/_cmp_static/_cmp_change_impacts_categories';
import { compareValues } from 'src/utils/utils';

const meta = {
  title: 'Display/EmployeeExperienceDetails',
  component: EmployeeExperienceDetails,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof EmployeeExperienceDetails>;

export default meta;
type Story = StoryObj<typeof EmployeeExperienceDetails>;

const InitialData: EmployeeExperienceData = {
  impactedCICount: 0,
  percentage: 0,
  score: 0,
  scale: '',
  label: '',
  ciList: [],
  stakeholderDetails: [],
  status: '',
  impactValue: 0,
};

const StoryRender = () => {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(Object.keys(CICategories.category)[0]);
  const [categoryData, setCategoryData] = useState<EmployeeExperienceData>(InitialData);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleSort = (header, type) => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    const sortedData =
      type === 'ciList' ? [...categoryData.ciList] : [...categoryData.stakeholderDetails];
    sortedData.sort((a, b) => {
      let valueA;
      let valueB;
      switch (header) {
        case 'Impact':
          valueA = a.impactScore;
          valueB = b.impactScore;
          break;
        case 'CIs':
          valueA = a.ciCount;
          valueB = b.ciCount;
          break;
        case 'Perception':
          valueA = a.perception.toUpperCase();
          valueB = b.perception.toUpperCase();
          break;
        default:
          valueA = a.name.toUpperCase();
          valueB = b.name.toUpperCase();
          break;
      }
      return compareValues(valueA, valueB, sortOrder);
    });
    setCategoryData({ ...categoryData, [type]: sortedData });
    setSortOrder(newSortOrder);
  };

  return (
    <>
      <Stack direction={'row'} gap={2}>
        {Object.keys(CICategories.category).map((category) => (
          <Stack key={category}>
            {category}
            <Stack direction={'column'}>
              {Object.keys(CICategories.category[category])
                .filter(
                  (key) =>
                    ![
                      'score',
                      'impactedCICount',
                      'percentage',
                      'scale',
                      'ciList',
                      'stakeholderDetails',
                    ].includes(key)
                )
                .map((subCategory) => (
                  <Stack key={subCategory}>
                    <Button
                      onClick={() => {
                        setSub(subCategory);
                        setCategoryData(CICategories.category[category][subCategory]);
                        setOpen(true);
                      }}
                    >
                      <Typography sx={{ color: 'black' }}>{subCategory}</Typography>
                    </Button>
                  </Stack>
                ))}
            </Stack>
          </Stack>
        ))}
      </Stack>
      <EmployeeExperienceDetails
        open={open}
        setOpen={setOpen}
        employeeExperienceData={categoryData}
        category={sub}
        handleSort={(header, type) => handleSort(header, type)}
        programId={'123'} // Add the appropriate programId value here
      />
    </>
  );
};

export const EmployeeExperienceDetailsDefault: Story = {
  args: {},
  render: StoryRender,
};
