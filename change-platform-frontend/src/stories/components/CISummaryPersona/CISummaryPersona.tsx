import React, { useState } from 'react';

import { Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ColorDotFilter } from 'src/stories/components/ColorDotFilter';
import CISummaryOrgHeatMap from 'src/stories/components/CISummaryOrgHeatMap/CISummaryOrgHeatMap';
import { Box } from '@mui/system';
import NoDataTab from 'src/stories/components/Tab/NoDataTab';
import { heatMap } from 'src/stories/components/HeatMap/HeatMap.data';

const CISummaryPersona = ({
  category,
  personaData,
  programId,
  projectId,
  sortPersonaOrder,
  onChangePersonaSortOrder,
}) => {
  const heatMapData = heatMap();

  const theme = useTheme();
  return (
    <Box sx={{ pt: 1, background: '#F5F5F5' }}>
      {personaData ? (
        <Stack direction="row" justifyContent="flex-end" alignItems="center" paddingBottom="16px">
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
        {personaData ? (
          <CISummaryOrgHeatMap
            switchType={'Personas'}
            category={category}
            data={personaData}
            activeIndex={null}
            programId={programId}
            projectId={projectId}
            onChangePersonaSortOrder={onChangePersonaSortOrder}
            sortPersonaOrder={sortPersonaOrder}
            onChangeOrgSortOrder={undefined}
            sortOrgOrder={undefined}
          />
        ) : (
          <NoDataTab isPersona />
        )}
      </Box>
    </Box>
  );
};

export default CISummaryPersona;
