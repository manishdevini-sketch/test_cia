'use client';

// react
import { useState, useEffect } from 'react';

// mui
import { Box, Fade, Grid, Stack, SxProps } from '@mui/material';

// components
import NoProjectData from '@/[programId]/cmp-my-projects/[projectId]/NoProjectData';
import { ProjectInsights } from '@/stories/components/ProjectInsights';
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';

// utils
import { replaceLinkKeyWithValue } from 'src/utils/replaceLinkKeyWithValue';

// static
import { changeImpactsInsights, fadeInTimeout } from 'src/_cmp_static';

// type
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { CIProgramProjectInsights } from 'src/validator/change-impacts';

interface Props {
  projectId: string;
  programId: string;
  rowGap: string | number;
  isLoading: boolean;
  isCIProjectInsightsDataEmpty: boolean;
  ciProjectInsights: CIProgramProjectInsights;
  hideDescription: boolean;
  sx?: SxProps;
}

export const CIProjectInsightSection = ({
  projectId,
  programId,
  rowGap,
  isLoading,
  isCIProjectInsightsDataEmpty,
  ciProjectInsights,
  hideDescription,
  sx,
}: Props) => {
  const [showContent, setShowContent] = useState<boolean>(true);

  useEffect(() => {
    // Keep showContent always true
    if (isLoading) {
      setShowContent(true);
    }
  }, [isLoading]);

  const ciInsightProjectSection = isCIProjectInsightsDataEmpty ? (
    <NoProjectData programId={programId} projectId={projectId} page={'change impact analysis'} />
  ) : (
    <Grid container spacing={1.25}>
      {changeImpactsInsights?.cardData.map((card) => {
        const data = ciProjectInsights && ciProjectInsights[card.id];
        const label = data ? data.name || data.count : card.label;
        const hideCTAButton = label === card.label;
        return (
          <Grid item xs={4} key={card.id}>
            <ProjectInsights
              cardData={{
                ...card,
                statusDescription:
                  ciProjectInsights && ciProjectInsights[card.id]?.count
                    ? `${ciProjectInsights[card.id]?.count} Change impacts`
                    : '',
              }}
              label={label}
              defaultLink={replaceLinkKeyWithValue(changeImpactsInsights.defaultLink, [
                { key: 'programId', value: programId },
              ])}
              link={replaceLinkKeyWithValue(card.link, [
                { key: 'programId', value: programId },
                { key: 'impactId', value: ciProjectInsights?.highestCICurrMonth?.id || '' },
                { key: 'projectId', value: projectId },
                {
                  key: 'level04Id',
                  value: ciProjectInsights?.mostImpactedLevel04Data?.id || '',
                },
              ])}
              actionButtonIcon={card.actionButtonIcon}
              hideActionButton={card.hideActionButton || hideCTAButton}
              programId={programId}
              altText={card?.altText}
              disabled={card.disabled}
            />
          </Grid>
        );
      })}
    </Grid>
  );

  return (
    <Stack id="ciImpacts" rowGap={rowGap} sx={sx}>
      <Fade in={showContent} unmountOnExit>
        <Box>
          <SectionTitle
            title={changeImpactsInsights?.title}
            subtitle={changeImpactsInsights?.subTitle}
            hideDescription={hideDescription}
          />
        </Box>
      </Fade>

      {/* Project Insights */}
      <SkeletonLoading
        variant={SkeletonLoadingType.CARDS}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ width: '100%' }}
      >
        {isLoading ? null : ciInsightProjectSection}
      </SkeletonLoading>
    </Stack>
  );
};
