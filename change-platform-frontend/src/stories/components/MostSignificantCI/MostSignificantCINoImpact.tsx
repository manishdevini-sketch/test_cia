// react
import React from 'react';

// mui
import { Stack, Typography, useTheme, Divider } from '@mui/material';

import { fadeInTimeout, mostSignificantImpactLabels } from 'src/_cmp_static';
import MostSignificantCISelector from 'src/stories/components/MostSignificantCI/MostSignificantCISelector';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from 'src/stories/components/SkeletonLoading/SkeletonLoading';

export interface ITooltip {
  tooltipTitle: string;
  tooltipText: string;
}

export interface selectedMonthOption {
  id: string;
  name: string;
  value: string;
}

interface MostSignificantCINoImpactProps {
  selectedMonth: any[];
  tooltip?: ITooltip;
  currentMonthSet: selectedMonthOption;
  level?: string;
  isSkeletonLoading?: boolean;
  errorCIProgramInsights?: string;
  handleMonthChange: (month: string) => void;
}

const MostSignificantCINoImpact = ({
  selectedMonth,
  currentMonthSet,
  tooltip,
  level,
  isSkeletonLoading,
  handleMonthChange,
  errorCIProgramInsights,
}: MostSignificantCINoImpactProps) => {
  const theme = useTheme();

  return (
    <Stack
      sx={{
        p: theme.spacing(3),
        borderRadius: '16px',
        marginY: 'auto',
      }}
    >
      <MostSignificantCISelector
        selectedMonth={selectedMonth}
        monthSet={currentMonthSet.name}
        handleMonthChange={handleMonthChange}
        isSkeletonLoading={false}
        tooltip={{ tooltipTitle: 'title', tooltipText: 'text' }}
        levelPro={level}
        errorCIProgramInsights={errorCIProgramInsights}
      />
      <SkeletonLoading
        variant={SkeletonLoadingType.SIMPLE_CARD}
        crossFadeChildren={isSkeletonLoading}
        fadeInTimeout={fadeInTimeout}
        sx={{
          alignItems: 'normal',
          my: theme.spacing(1),
          width: 507,
          height: 100,
          borderRadius: theme.spacing(1),
        }}
      >
        <div>
          <Typography sx={{ color: theme.newPalette.blue[50], ...theme.newTypography.title.h2 }}>
            {mostSignificantImpactLabels.noImpactTitle}
          </Typography>
          <Divider
            sx={{ borderColor: theme.newPalette.grey[70], my: theme.spacing(3), width: '990px' }}
          />
          <Typography sx={{ color: 'text', ...theme.newTypography.title.h3 }}>
            {mostSignificantImpactLabels.noImpactDescription}
          </Typography>
        </div>
      </SkeletonLoading>
    </Stack>
  );
};
export default MostSignificantCINoImpact;
