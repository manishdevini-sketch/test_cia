'use client';

// react
import React from 'react';

// next
import { useRouter } from 'next/navigation';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// validator
import { ProjectOverviewArray } from 'src/validator/project';
import { ProgramOverviewArray } from 'src/validator/program';

// constants
import { Status } from 'src/constants/projects';

// @mui
import { Box, Grid } from '@mui/material';

// components
import ProgressCard from 'src/stories/components/Card/ProgressCard';

interface ICardListProps {
  programId?: string;
  activeTabProjects?: ProjectOverviewArray;
  activeTabPrograms?: ProgramOverviewArray;
}

export default function CardList({
  programId,
  activeTabProjects,
  activeTabPrograms,
}: ICardListProps) {
  const router = useRouter();
  const { editProject, cmpMyProjects, cmpMyPrograms } = PATH_PAGE;
  const handleClick = (newId: string, status: Status, type: string) => {
    if (type === 'project') {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      status === Status.Incomplete
        ? router.push(`${cmpMyPrograms}/${programId}${cmpMyProjects}/${newId}${editProject}`)
        : router.push(`${cmpMyPrograms}/${programId}${cmpMyProjects}/${newId}`);
    } else if (type === 'program') {
      router.push(`${cmpMyPrograms}/${newId}`);
    }
  };

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <Grid container spacing={1.25} sx={{ alignItems: 'stretch' }}>
        {activeTabProjects?.map((cardData) => (
          <Grid item xs={6} lg={4} xl={4} key={cardData.id} sx={{ display: 'flex' }}>
            <ProgressCard
              type={'project'}
              status={cardData.status}
              id={cardData.id}
              displayName={cardData.title}
              level={cardData.riskLevel || ''}
              progress={cardData.percentCompleted || 0}
              lastEdited={cardData.modifiedOn}
              handleClick={handleClick}
            />
          </Grid>
        ))}
        {activeTabPrograms?.map((cardData) => (
          <Grid item xs={6} lg={4} xl={4} key={cardData.id} sx={{ display: 'flex' }}>
            <ProgressCard
              type={'program'}
              status={cardData.status}
              id={cardData.id}
              displayName={cardData.title}
              level={cardData.riskLevel || ''}
              progress={cardData.percentCompleted}
              lastEdited={cardData.modifiedOn}
              handleClick={handleClick}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
