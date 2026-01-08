import React, { useState } from 'react';

import { Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ColorDotFilter } from 'src/stories/components/ColorDotFilter';
import CISummaryOrgHeatMap from 'src/stories/components/CISummaryOrgHeatMap/CISummaryOrgHeatMap';
import { ViewBy } from 'src/stories/components/ViewBy';
import { Box } from '@mui/system';
import NoDataTab from 'src/stories/components/Tab/NoDataTab';
import { heatMap } from 'src/stories/components/HeatMap/HeatMap.data';

const CISummaryOrganization = ({
  organizationData,
  category,
  titles,
  projectId,
  programId,
  defaultActiveTab,
  onChangeActiveTab,
  sortOrgOrder,
  onChangeOrgSortOrder,
}) => {
  const heatMapData = heatMap();

  const [activeIndex, setActiveIndex] = useState(defaultActiveTab);
  const theme = useTheme();

  return (
    <Box sx={{ pt: 1, background: '#F5F5F5' }}>
      {organizationData ? (
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          paddingBottom="16px"
        >
          <Typography sx={{ ...theme.newTypography.title.h5, display: 'block' }}>
            <ViewBy
              titles={titles}
              activeIndex={activeIndex}
              handleClick={(e) => {
                setActiveIndex(e);
                onChangeActiveTab(e);
              }}
            />
          </Typography>
          <Stack direction="column" alignItems="end">
            <ColorDotFilter options={heatMapData.colorFilterValues} />
          </Stack>
        </Stack>
      ) : null}

      <Box
        sx={{
          minHeight: '500px',
          maxHeight: '651px',
          overflowY: 'scroll',
          pr: '12px',
          '&::-webkit-scrollbar': {
            width: '12px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#F5F5F5',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#D1D1D1',
            borderRadius: '8px',
          },
        }}
      >
        {organizationData ? (
          <CISummaryOrgHeatMap
            switchType={titles[activeIndex]}
            category={category}
            data={organizationData[`level0${activeIndex + 1}`]}
            activeIndex={activeIndex + 1}
            programId={programId}
            projectId={projectId}
            onChangeOrgSortOrder={onChangeOrgSortOrder}
            sortOrgOrder={sortOrgOrder}
            onChangePersonaSortOrder={undefined}
            sortPersonaOrder={undefined}
          />
        ) : (
          <NoDataTab isPersona={false} />
        )}
      </Box>
    </Box>
  );
};

export default CISummaryOrganization;
