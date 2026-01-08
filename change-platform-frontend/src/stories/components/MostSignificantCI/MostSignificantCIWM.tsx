// react
import React, { useRef, useState } from 'react';

// mui
import { Stack, styled, Grid, Typography, useTheme, Box } from '@mui/material';

// component
import { MostSignificantCIAdditional } from '@/stories/components/MostSignificantCI/MostSignificantCIAdditional';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from '@/stories/components/SkeletonLoading/SkeletonLoading';

// static
import { fadeInTimeout, mostSignificantImpactLabels } from 'src/_cmp_static';
import FolderSearchIcon from 'src/icons/folderSearch';
import { LevelType } from 'src/@types/global';

// utils
import { roundToOneDecimal } from 'src/utils/utils';
import { ContactSupport } from 'src/stories/components/ContactSupport/ContactSupport';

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

interface mostImpactedSGProps {
  id: string;
  name: string;
}
interface MostSignificantCIWMProps {
  monthsData: dataMonthProps[];
  mostImpactedSG: string;
  isSkeletonLoading?: boolean;
  handleExploreMore: (index) => void;
  level?: string;
  projectName: string;
}

const StyledStack = styled(Stack)(() => ({
  height: '60px',
  gap: '4px',
  variant: 'h5',
}));

const StyledTypographyHeader = styled(Typography)(() => ({
  ...useTheme().newTypography.label.regular.s,
  color: useTheme().newPalette.texts[35],
  height: '40px',
}));

const StyledTypographyBlue = styled(Typography)(() => ({
  color: useTheme().newPalette.blue[50],
  ...useTheme().newTypography.label.medium.s,
  fontSize: '16px',
}));

const StyledTypographyNoData = styled(Typography)(() => ({
  color: useTheme().newPalette.neutrals[60],
  ...useTheme().newTypography.title.h5,
  fontSize: '16px',
}));

const renderText = (text: string) => {
  if (text) {
    return <StyledTypographyBlue>{text}</StyledTypographyBlue>;
  }
  return <StyledTypographyNoData>No Data</StyledTypographyNoData>;
};
const ImpactDetailItem = ({ label, value, isSkeletonLoading }) => (
  <Grid item xs={1.6} sx={{ backgroundColor: 'white' }}>
    <SkeletonLoading
      variant={SkeletonLoadingType.SIMPLE_CARD}
      crossFadeChildren={isSkeletonLoading}
      fadeInTimeout={fadeInTimeout}
      sx={{
        alignItems: 'normal',
        my: 1,
        height: 60,
        borderRadius: 1,
      }}
    >
      <StyledStack>
        <StyledTypographyHeader>{label}</StyledTypographyHeader>
        {renderText(value)}
      </StyledStack>
    </SkeletonLoading>
  </Grid>
);

const MostSignificantCIWM = ({
  monthsData,
  mostImpactedSG,
  isSkeletonLoading = true,
  handleExploreMore,
  level,
  projectName,
}: MostSignificantCIWMProps) => {
  const theme = useTheme();
  const [filterName, setFilterName] = useState('');

  const showImpactDetails = (impactDetails) => {
    const impactItems = [
      {
        label: mostSignificantImpactLabels.impactScore,
        value: `${impactDetails.impactCategory ? impactDetails.impactCategory : 'No Impact'} | ${impactDetails.impactScore ? roundToOneDecimal(Math.trunc(Number(impactDetails.impactScore) * 100) / 100) : 'No data'}`,
      },
      {
        label: mostSignificantImpactLabels.noOfImpactedGroup(mostImpactedSG),
        value: impactDetails.impactStakeholderGroups
          ? impactDetails.impactStakeholderGroups
          : 'No data',
      },
      {
        label: mostSignificantImpactLabels.noOfImpactEmployees,
        value: impactDetails.estimatedNoOfEmployees
          ? impactDetails.estimatedNoOfEmployees
          : 'No data',
      },
      {
        label: mostSignificantImpactLabels.riskImpact,
        value: impactDetails.riskCategory ? impactDetails.riskCategory : 'No data',
      },
      {
        label: mostSignificantImpactLabels.noOfPlannedComs,
        value: impactDetails.plannedCommunicationCount
          ? impactDetails.plannedCommunicationCount
          : 'No data',
      },
      {
        label: mostSignificantImpactLabels.noAssignedInter,
        value: impactDetails.assignedInterventionsCount,
      },
      {
        label: mostSignificantImpactLabels.mostImpactedSub,
        value: impactDetails.mostImpactedSubCategory
          ? impactDetails.mostImpactedSubCategory
          : 'No Data',
      },
    ];

    return (
      <Grid container gap={0.7}>
        {impactItems &&
          impactItems.length &&
          impactItems.map((item) => (
            <ImpactDetailItem
              key={item.label}
              label={item.label}
              value={item.value}
              isSkeletonLoading={!isSkeletonLoading}
            />
          ))}
      </Grid>
    );
  };

  return (
    <Stack sx={{ mt: theme.spacing(2.5) }}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SIMPLE_CARD}
        crossFadeChildren={!isSkeletonLoading}
        fadeInTimeout={fadeInTimeout}
        sx={{
          alignItems: 'normal',
          my: theme.spacing(1),
          width: 507,
          height: 52,
          borderRadius: theme.spacing(1),
        }}
      >
        <Stack>
          <Typography
            sx={{
              ...theme.newTypography.label.medium.xl,
              color: 'text',
              lineHeight: '137% !important',
              width: '170%',
              wordBreak: 'break-word',
              whiteSpace: 'normal',
            }}
          >
            {/* {mostSignificantImpactLabels.workdayMigration} */}
            {monthsData[0].name}
          </Typography>
          <Typography
            sx={{ ...theme.newTypography.label.regular.s, color: theme.newPalette.texts[35] }}
          >
            {level === LevelType.PROJECT ? (
              <span>{`In the ${projectName} project`}</span>
            ) : (
              <span>{`In the ${projectName} program`}</span>
            )}
          </Typography>
        </Stack>
      </SkeletonLoading>

      <Stack direction="row" justifyContent="space-between" sx={{ mt: theme.spacing(2.5) }}>
        {showImpactDetails(monthsData[0])}
      </Stack>
      <SkeletonLoading
        variant={SkeletonLoadingType.SIMPLE_CARD}
        crossFadeChildren={!isSkeletonLoading}
        fadeInTimeout={fadeInTimeout}
        sx={{
          alignItems: 'normal',
          my: theme.spacing(1),
          width: 106,
          height: 16,
          cursor: 'pointer',
        }}
      >
        <div
          style={{ cursor: 'default' }}
          onClick={() => {
            handleExploreMore(monthsData[0]);
          }}
        >
          <Typography
            sx={{
              ...theme.newTypography.label.regular.s,
              color: 'text',
              textDecoration: 'underline',
              position: 'relative',
              top: '20px',
              cursor: 'pointer',
            }}
          >
            {'Explore more'}
          </Typography>
        </div>
      </SkeletonLoading>
      {/* {monthsData.impactScore && ( */}
      <div style={{ overflow: 'hidden' }}>
        {monthsData.length > 1 && (
          <MostSignificantCIAdditional
            rowsImpact={monthsData}
            mostImpactedSG={mostImpactedSG}
            isSkeletonLoading={!isSkeletonLoading}
            projectName={projectName}
            level={level}
            handleExploreMore={handleExploreMore}
          />
        )}
      </div>
      {/* )} */}
    </Stack>
  );
};

export default MostSignificantCIWM;
