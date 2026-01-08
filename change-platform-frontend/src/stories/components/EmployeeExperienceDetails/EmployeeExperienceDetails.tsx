'use client';

// react
import { Dispatch, SetStateAction, useEffect, useState } from 'react';

// mui
import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

// components
import CISummaryTooltip from 'src/stories/components/CISummarySection/CISummaryTooltip';
import { CustomCITableList } from 'src/stories/components/CustomTable/CustomCITableList';
import { DynamicTable, DynamicTableProps } from 'src/stories/components/DynamicTable/DynamicTable';

// types
import { sliderData, valueLabelFormat } from 'src/stories/components/Slider';

// next
import { useRouter } from 'next/navigation';

// routes
import { PATH_PAGE } from 'src/routes/paths';

export interface ChangeImpact {
  changeImpactId: string;
  name: string;
  projectId: string;
  setIsFullScreen: Dispatch<SetStateAction<boolean>>;
}

export interface EmployeeExperienceStakeholderDetails {
  id: string;
  name: string;
  impactScoreScale: string;
  impactScore: number;
  ciCount: number;
  perception: string;
}

export interface EmployeeExperienceData {
  status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  impactValue: any;
  percentage: number;
  score: number;
  scale: string;
  label: string;
  ciList: ChangeImpact[];
  stakeholderDetails: EmployeeExperienceStakeholderDetails[];
  impactedCICount: number;
}

export interface EmployeeExperienceDetailsProps {
  isFullScreen?: boolean;
  category: string;
  open?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setOpen?: any;
  setIsFullScreen?: Dispatch<SetStateAction<boolean>>;
  employeeExperienceData: EmployeeExperienceData;
  programId: string;
  projectId?: string;
  handleSort?: (type: string, header: string) => void;
  subCategory?: string;
}

export default function EmployeeExperienceDetails({
  open = false,
  setOpen,
  employeeExperienceData,
  category,
  isFullScreen,
  subCategory,
  setIsFullScreen,
  programId,
  projectId,
  handleSort,
}: EmployeeExperienceDetailsProps) {
  const router = useRouter();

  const theme = useTheme();

  const [value, setValue] = useState<number>(1);

  const handleSetIsOpen = () => {
    setOpen(null);
  };

  const handleSetIsFullScreen = (state: boolean) => {
    if (setIsFullScreen) setIsFullScreen(state);
  };

  const onHandleClickReview = () => {
    alert('Review clicked');
  };

  const onHandleClickID = (id: string, projId: string | undefined) => {
    if (id && programId && (projectId || projId)) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projId ?? projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}`;
      router.push(`${baseUrl}/${id}`);
    }
  };

  const onHandleClickImpact = (id: string, projId: string | undefined) => {
    if (id && programId && (projectId || projId)) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projId ?? projectId}${PATH_PAGE.changeImpactsAnalysis}${PATH_PAGE.ciDetail}`;
      router.push(`${baseUrl}/${id}`);
    }
  };

  const onHandleSort = (header, type) => {
    if (handleSort) {
      handleSort(header, type);
    }
  };

  const table: DynamicTableProps = {
    tableHeaders: ['Stakeholder Group', 'Impact', 'CIs', 'Perception'],
    tableData: employeeExperienceData.stakeholderDetails,
  };

  useEffect(() => {
    setValue(value);
  }, [value]);

  useEffect(() => {
    setValue(
      sliderData.find((item) => item.label.toString() === employeeExperienceData.scale)?.value || 1
    );
  }, []);

  return (
    <CISummaryTooltip
      category={category}
      subCategory={subCategory}
      open={open}
      setOpen={handleSetIsOpen}
      isFullScreen={isFullScreen}
      setFullScreen={handleSetIsFullScreen}
      totalChangeImpact={employeeExperienceData.impactValue.split(' ')[0]}
      changeImpactList={
        <CustomCITableList
          data={employeeExperienceData.ciList}
          onClick={onHandleClickReview}
          onClickId={onHandleClickID}
          onClickImpact={onHandleClickImpact}
          onSort={() => handleSort && handleSort('ciList', 'ciList')}
          isContentMaximize={isFullScreen}
        />
      }
      employeeDetails={
        <DynamicTable
          tableHeaders={table.tableHeaders}
          tableData={employeeExperienceData.stakeholderDetails}
          isFullScreen={isFullScreen}
          sliderData={sliderData}
          valueLabelFormat={valueLabelFormat}
          category={category}
          subCategory={subCategory}
          employeeExperienceData={employeeExperienceData}
          programId={programId}
          projectId={projectId}
          onSort={(header, type) => onHandleSort(header, type)}
        />
      }
      tooltipSx={{
        minWidth: 1150,
        boxShadow: `0 4px 24px 4px ${alpha(theme.newPalette.common.black, 0.1)}`,
      }}
    />
  );
}
