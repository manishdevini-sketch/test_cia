import React, { useEffect, useState } from 'react';

import { MostSignificantCI } from '@/stories/components/MostSignificantCI';
import { Box, useTheme } from '@mui/system';
import useProjects from 'src/hooks/backend/useProjects';
import { Card } from '@mui/material';
import NoProjectData from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/[projectId]/NoProjectData';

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
}
interface AllInsightData {
  ciProgramInsights: any;
  isLoadingCIInsights: boolean;
  level: string;
  handleExploreMore: (index) => void;
  projectName: string;
  programId: string;
  ProjId: string;
  isOverview?: boolean;
  isCiEmpty?: boolean;
  errorCIProgramInsights?: string;
}

let projName;
export function MostSignificant({
  ciProgramInsights,
  isLoadingCIInsights,
  level,
  projectName,
  programId,
  ProjId,
  handleExploreMore,
  isOverview,
  isCiEmpty,
  errorCIProgramInsights,
}: AllInsightData) {
  const theme = useTheme();

  const { projects } = useProjects(programId);

  if (projectName === '' || !projectName) {
    const projectData = projects?.find((item) => item.id === ProjId);
    projName = projectData ? projectData.title : '';
  }
  const [hasData, setHasNoData] = useState<boolean>(true);
  useEffect(() => {
    if (!ciProgramInsights || !ciProgramInsights.highestCICurrMonth) {
      setHasNoData(false);
    } else {
      setHasNoData(true);
    }
  }, []);

  return isCiEmpty && level === 'PROJECT' && !isOverview ? (
    <div style={{ top: '10%', position: 'relative' }}>
      <NoProjectData programId={programId} projectId={ProjId} page={'change impact analysis'} />
    </div>
  ) : (
    <div
      style={{
        top: '4%',
        position: 'relative',
        marginLeft: isOverview ? 0 : '160px',
        overflow: 'hidden !important',
      }}
    >
      <Box
        sx={{
          padding: theme.spacing(4, 0),
          backgroundColor: '#F5F5F5',
          boxShadow: '0 0 0 100vmax #F5F5F5',
          clipPath: 'inset(0 -100vmax)',
        }}
      >
        {
          <Card
            sx={{
              width: 'auto',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: 'auto',
              minHeight: 'auto',
            }}
          >
            <MostSignificantCI
              data={ciProgramInsights || {}}
              noImpactError={false}
              hasSufficientData={hasData}
              serverSideError={!hasData}
              isSkeletonLoading={!isLoadingCIInsights}
              level={level}
              handleExploreMore={handleExploreMore}
              projectName={projectName !== null ? projectName : projName}
              isCiEmpty={isCiEmpty || false}
              errorCIProgramInsights={errorCIProgramInsights}
            />
          </Card>
        }
      </Box>
    </div>
  );
}

export default MostSignificant;
