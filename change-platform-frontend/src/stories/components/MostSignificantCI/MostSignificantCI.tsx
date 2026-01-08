// react
import React, { useEffect, useState } from 'react';

// mui
import { Stack, Typography, useTheme, Box } from '@mui/material';

// component
import MostSignificantCISelector from '@/stories/components/MostSignificantCI/MostSignificantCISelector';
import MostSignificantCIWM from '@/stories/components/MostSignificantCI/MostSignificantCIWM';
import { mostSignificantImpactLabels } from 'src/_cmp_static';
import MostSignificantCINoImpact from '@/stories/components/MostSignificantCI/MostSignificantCINoImpact';
import FolderSearchIcon from 'src/icons/folderSearch';
import { setInsightMonthsCard } from 'src/redux/slices/changeImpact';

// redux
import { dispatch } from 'src/redux/store';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// types
import { LevelType } from 'src/@types/global';

import { WarningIllustration } from 'src/assets';
import { ContactSupport } from 'src/stories/components/ContactSupport/ContactSupport';

interface selectedMonthOptionProps {
  id: string;
  value: string;
  name: string;
}

interface additionalCIProps {
  additionalSignificantCI: string;
  impactScore: string;
  noOfImpactedGroup: string;
  noOfImpactEmployees: string;
  risk: string;
  noOfPlannedComs: string;
  noAssignedInter: string;
  mostImpactedSub: string;
}

interface dataMonthProps {
  changeimpactId: string;
  impactScore: string;
  noOfImpactedGroup: string;
  noOfImpactEmployees: string;
  risk: string;
  noOfPlannedComs: string;
  noAssignedInter: string;
  mostImpactedSub: string;
  rowsImpact: additionalCIProps[];
}

// Define an interface for the structure of each object in the array
interface HighestCICurrMonthItem {
  id: string; // UUID as a string
  name: string;
  projectId: string; // UUID as a string
  impactScore: number;
  impactCategory: string;
  finalScore: number;
  riskScore: number;
  riskCategory: string;
  impactStakeholderGroups: number;
  estimatedNoOfEmployees: string; // Assuming it's a comma-separated string of categories
  plannedCommunicationCount: number;
  assignedInterventionsCount: number;
  mostImpactedSubCategory: string;
}

interface MostImpactedLevel04Data {
  id: string;
  name: string;
}

interface MostImpactedLevel03Data {
  id: string;
  name: string;
}

interface MostImpactedCategoryCurrMonth {
  name: string; // Name of the category
  count: number; // Count associated with the category
}

interface DataMonthCIImpactsProps {
  highestCICurrMonth: HighestCICurrMonthItem[];
  mostImpactedCategoryCurrMonth: MostImpactedCategoryCurrMonth;
  mostImpactedLevel03Data: MostImpactedLevel03Data;
  mostImpactedLevel04Data: MostImpactedLevel04Data;
}

interface MostSignificantCIProps {
  data: DataMonthCIImpactsProps;
  noImpactError?: boolean;
  hasSufficientData?: boolean;
  serverSideError?: boolean;
  isSkeletonLoading?: boolean;
  errorCIProgramInsights?: string;
  level: string;
  handleExploreMore: (index) => void;
  projectName;
  isCiEmpty: boolean;
}

export function MostSignificantCI({
  data,
  noImpactError,
  hasSufficientData,
  serverSideError,
  isSkeletonLoading,
  level,
  handleExploreMore,
  projectName,
  errorCIProgramInsights,
  isCiEmpty,
}: MostSignificantCIProps) {
  const theme = useTheme();
  const [selectedOptions, setSelectedOptions] = useState({
    upcoming: ['This month'],
    completed: ['This month'],
  });
  const selectedMont = {
    id: 'This month',
    value: 'This month',
    name: 'This month',
  };

  useEffect(() => {
    isSkeletonLoading = false;
    dispatch(setInsightMonthsCard('This month'));
  }, []);
  const ciInsightMonthName = useSelector((state: any) => state.ciInsightMonthName);
  const clientLabel = useSelector((state: TRootState) => state.clientLabel.clientLabel);

  const selectedMonts = [
    {
      id: 'Previous month',
      value: 'Previous month',
      name: 'Previous month',
    },
    {
      id: 'This month',
      value: 'This month',
      name: 'This month',
    },
    {
      id: 'Next month',
      value: 'Next month',
      name: 'Next month',
    },
    {
      id: 'Overall',
      value: 'Overall',
      name: 'Overall',
    },
  ];

  const handleSelectedMonth = (
    selectMonth: selectedMonthOptionProps,
    months: selectedMonthOptionProps[]
  ) =>
    months.find((element) => element.value === selectMonth.value) || {
      id: '',
      value: '',
      name: '',
    };

  const [selectedMonth, setSelectedMonth] = useState();

  const handleSelectedMonthDetails = (selectMonth: selectedMonthOptionProps) =>
    data[selectMonth.value];

  const [selectedMonthDetails, setSelectedMonthDetails] = useState();

  const handleMonthChange = (monthSelected: string) => {
    dispatch(setInsightMonthsCard(monthSelected));
    setSelectedMonthDetails(dispatch(data[monthSelected]));
  };
  const serverErrorMessage = (
    <div>
      <div>An error occurred.</div>
      <div>
        If this error persists, please
        <ContactSupport
          clientName={'Test'}
          isInline
          buttonSx={{
            position: 'relative',
            left: '5px',
            bottom: '3px',
          }}
        />
      </div>
    </div>
  );
  const renderContent = () => {
    const commonContent = (
      <>
        <MostSignificantCISelector
          selectedMonth={selectedMonts}
          monthSet={'this Month'}
          levelPro={level}
          handleMonthChange={handleMonthChange}
          tooltip={{ tooltipTitle: 'title', tooltipText: 'text' }}
          isSkeletonLoading={isSkeletonLoading}
          insufficientData={isCiEmpty}
          errorCIProgramInsights={errorCIProgramInsights}
        />
        <Stack
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: theme.spacing(3),
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyItems: 'center',
              alignItems: 'center',
              height: '200px',
              width: '430px',
              gap: theme.spacing(2),
            }}
          >
            <Box>
              {errorCIProgramInsights === 'Fetching failed' ? (
                <WarningIllustration />
              ) : (
                <FolderSearchIcon width="45" height="45" />
              )}
            </Box>
            <Typography
              sx={{
                ...theme.newTypography.label.medium,
                color: theme.newPalette.texts[35],
                fontWeight: 400,
                lineHeight: '140%',
              }}
            >
              {errorCIProgramInsights === 'Fetching failed'
                ? serverErrorMessage
                : mostSignificantImpactLabels.errorInsufficientMessage}

              {errorCIProgramInsights !== 'Fetching failed' && (
                <ContactSupport
                  clientName={'Test'}
                  isInline
                  buttonSx={{
                    position: 'relative',
                    bottom: '5px',
                  }}
                  sx={{ fontSize: '14px' }}
                />
              )}
            </Typography>
          </Box>
        </Stack>
      </>
    );

    if (errorCIProgramInsights === 'Fetching failed') {
      return commonContent;
    }

    if (isCiEmpty) {
      return commonContent;
    }
    if (
      Object.keys(data).length === 0 ||
      !data ||
      !data?.highestCICurrMonth ||
      !data?.highestCICurrMonth?.length ||
      data?.highestCICurrMonth == null
    ) {
      return (
        <MostSignificantCINoImpact
          handleMonthChange={handleMonthChange}
          selectedMonth={selectedMonts}
          currentMonthSet={selectedMont}
          isSkeletonLoading={isSkeletonLoading}
          level={level}
          errorCIProgramInsights={errorCIProgramInsights}
        />
      );
    }
    if (Object.keys(data).length === 0) {
      return commonContent;
    }

    return (
      <>
        <MostSignificantCISelector
          selectedMonth={selectedMonts}
          monthSet={ciInsightMonthName}
          handleMonthChange={handleMonthChange}
          levelPro={level}
          isSkeletonLoading={isSkeletonLoading}
          tooltip={{ tooltipTitle: 'title', tooltipText: 'text' }}
          errorCIProgramInsights={errorCIProgramInsights}
        />
        {data.highestCICurrMonth && data.highestCICurrMonth.length && (
          <MostSignificantCIWM
            monthsData={data.highestCICurrMonth}
            mostImpactedSG={level === LevelType.PROJECT ? clientLabel.level04 : clientLabel.level03}
            isSkeletonLoading={!isSkeletonLoading}
            handleExploreMore={handleExploreMore}
            level={level}
            projectName={projectName}
          />
        )}
      </>
    );
  };

  return (
    <Stack
      sx={{
        p: theme.spacing(3),
        width: '1090px',
        borderRadius: '16px',
        backgroundColor: theme.newPalette.common.white,
        marginY: 'auto',
      }}
    >
      {renderContent()}
    </Stack>
  );
}
