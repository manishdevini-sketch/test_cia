import React from 'react';

// mui
import { Box, styled } from '@mui/material';

// components
import { SectionTitle } from 'src/stories/components/SectionTitle';

// custom component
import ProjectTimelineNoData from '@/[projectId]/ProjectTimelineNoData';

const CustomBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  marginTop: theme.spacing(10),
}));

const ProjectTimeline = () => (
  <CustomBox>
    <Box
      component="section"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        marginBottom: '10px',
      }}
    >
      <SectionTitle title="Project Timeline" />

      {/* TODO: This is just for no project timeline data. Add the actual project timeline data here once available. */}
      <ProjectTimelineNoData />
    </Box>
  </CustomBox>
);

export default ProjectTimeline;
