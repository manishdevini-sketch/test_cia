import { NoDataMessage } from '@/stories/components/NoDataMessage';
import Tab from '@/stories/components/Tab/Tab';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import { noDataMessageChangeImpactContent } from 'src/_cmp_static';

const CISummaryTab = ({
  ProjectTitle,
  ProgramTitle,
  CISummaryData,
  page,
  projectId,
  programId,
  value,
  setValue,
  defaultActiveTab,
  setDefaultActiveTab,
}) => (
  <Box>
    {CISummaryData ? (
      <Tab
        title={page === 'project' ? ProjectTitle : ProgramTitle}
        CISummarydata={CISummaryData}
        pageType={page}
        programId={programId}
        projectId={projectId}
        value={value}
        setValue={setValue}
        defaultActiveTab={defaultActiveTab}
        setDefaultActiveTab={setDefaultActiveTab}
      />
    ) : (
      <NoDataMessage
        programId={programId}
        content={noDataMessageChangeImpactContent.summary}
        isFilterDataEmpty
      />
    )}
  </Box>
);

CISummaryTab.defaultProps = {
  ProjectTitle: '',
  ProgramTitle: '',
  CISummaryData: [],
  page: 'project',
  projectId: null,
  programId: null,
};

export default CISummaryTab;
