// react
import React, { useEffect, useState } from 'react';

// mui
import { Box, Stack, Typography } from '@mui/material';

import { mostSignificantImpactLabels } from 'src/_cmp_static';

// components
import { Tooltip } from '@/stories/components/Tooltip';
import { Iconify } from '@/stories/components/Iconify';
import { SelectComponent } from '@/stories/components/Select/Select';
import { IOption } from 'src/@types/option';
import { dispatch } from 'src/redux/store';
import { setInsightMonthsCard } from 'src/redux/slices/changeImpact';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

export interface ITooltip {
  tooltipTitle: string;
  tooltipText: string;
}

export interface selectedMonthOption {
  id: string;
  value: string;
}

interface MostSignificantCISelectorProps {
  selectedMonth: IOption[];
  tooltip: ITooltip;
  monthSet: string;
  insufficientData?: boolean;
  levelPro?: string;
  isSkeletonLoading?: boolean;
  errorCIProgramInsights?: string;
  handleMonthChange: (month: string) => void;
}

const MostSignificantCISelector = ({
  selectedMonth,
  tooltip,
  monthSet,
  levelPro,
  insufficientData,
  isSkeletonLoading,
  handleMonthChange,
  errorCIProgramInsights,
}: MostSignificantCISelectorProps) => {
  const { ciInsightMonthName } = useSelector((state: TRootState) => state.changeImpact);
  const [monthvalue, setMonthValue] = useState(ciInsightMonthName);

  // on initial load value is This month from redux setting the same
  useEffect(() => {
    setMonthValue(ciInsightMonthName);
  }, [ciInsightMonthName]);

  const handleSortChange = (value) => {
    setMonthValue(value[0]);
    isSkeletonLoading = true;
    dispatch(setInsightMonthsCard(value[0]));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between">
        <Stack direction="row">
          <Typography variant="h4" sx={{ color: 'text' }}>
            {mostSignificantImpactLabels.header}
          </Typography>
          <Stack sx={{ marginTop: '10px', marginLeft: '20px' }}>
            <Tooltip
              description={
                levelPro == 'PROGRAM' ? (
                  <>
                    This card surfaces up to 5 change impacts with the greatest potential risk and
                    exposure.
                    <br />
                    <br />
                    The score is calculated using:
                    <br />
                    <br />
                    <ul style={{ paddingLeft: '20px' }}>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Change impact score
                      </li>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Risk level & likelihood
                      </li>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Estimated number of employees
                      </li>
                    </ul>
                    <br />
                    This helps identify which changes need immediate attention or escalation.
                  </>
                ) : (
                  <>
                    This card surfaces up to 5 change impacts with the greatest potential risk and
                    exposure.
                    <br />
                    <br />
                    The score is calculated using:
                    <br />
                    <br />
                    <ul style={{ paddingLeft: '20px' }}>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Change impact score
                      </li>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Risk level & likelihood
                      </li>
                      <li style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        Estimated number of employees
                      </li>
                    </ul>
                    <br />
                    This helps identify which changes need immediate attention or escalation.
                  </>
                )
              }
              placement="top"
              arrow
              size="medium"
              title="Most significant change impact"
            >
              <Iconify
                icon={'mdi:question-mark-circle-outline'}
                sx={{
                  position: 'absolute',
                  color: '#707070',
                  width: 18,
                  height: 18,
                  marginLeft: '-7.5px',
                }}
              />
            </Tooltip>
          </Stack>
        </Stack>
        {!insufficientData && errorCIProgramInsights !== 'Fetching failed' && (
          <SelectComponent
            options={selectedMonth}
            inputLabel={monthvalue}
            width={160}
            height={48}
            multiple={false}
            isDisabled={false}
            statusMode={false}
            isEditMode
            hasError={false}
            onSelect={(e) => {
              handleSortChange(e);
            }}
            value={[]}
          />
        )}
      </Stack>
    </Box>
  );
};

export default MostSignificantCISelector;
