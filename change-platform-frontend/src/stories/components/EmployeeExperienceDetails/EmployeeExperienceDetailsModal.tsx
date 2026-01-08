'use client';

// react
import { Dispatch, SetStateAction } from 'react';

// components
import CISummaryTooltip from 'src/stories/components/CISummarySection/CISummaryTooltip';
import { CustomCITableList } from 'src/stories/components/CustomTable';
import { DynamicTable, DynamicTableProps } from 'src/stories/components/DynamicTable/DynamicTable';

// types
import { sliderData, valueLabelFormat } from 'src/stories/components/Slider';

import { useRouter } from 'next/navigation';
import { PATH_PAGE } from 'src/routes/paths';
import { useDispatch, useSelector } from 'react-redux';
import { setCISummary } from 'src/redux/slices/changeImpact';
import { TRootState } from 'src/redux/rootReducer';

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
  programId: string;
  projectId?: string;
}

export interface EmployeeExperienceData {
  impactValue: any;

  status: string;
  percentage: number;
  score: number;
  scale: string;
  ciList: ChangeImpact[];
  stakeholderDetails: EmployeeExperienceStakeholderDetails[];
}

export interface EmployeeExperienceDetailsProps {
  isFullScreen: boolean;
  category: string;
  open?: boolean;
  setOpen?: any;
  setIsFullScreen: Dispatch<SetStateAction<boolean>>;
  employeeExperienceData: EmployeeExperienceData;
  projectId?: string;
  programId: string;
  handleSort?: (header: string, type: string) => void;
  subCategory?: string;
}

export default function EmployeeExperienceDetailsModal({
  open,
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
  const dispatch = useDispatch();
  const changeImpactState = useSelector((state: TRootState) => state.changeImpact);

  const handleSetIsOpen = () => {
    setOpen(null);
  };

  const handleSetIsFullScreen = (state: boolean) => {
    setIsFullScreen(state);
  };

  const onHandleClickReview = () => {
    setIsFullScreen(false);
    if (programId && projectId) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}`;
      router.push(`${baseUrl}#CITable`);
    } else if (programId) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.changeImpactsAnalysis}`;
      router.push(`${baseUrl}#ciTable`);
    }
    dispatch(
      setCISummary({
        ...changeImpactState.overAllCISummary,
        filteredCIs: employeeExperienceData?.ciList?.map((ci) => ci.name),
      })
    );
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
  return (
    <CISummaryTooltip
      category={category}
      subCategory={subCategory}
      open={isFullScreen}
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
          onSort={() => onHandleSort('ciList', 'ciList')}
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
          subCategory={subCategory}
          employeeExperienceData={employeeExperienceData}
          programId={programId}
          projectId={projectId}
        />
      }
    />
  );
}
