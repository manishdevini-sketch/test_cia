'use client';

// react
import { useEffect, useState } from 'react';

// mui
import { Box, Fade, Grid, Stack, useTheme } from '@mui/material';

// components
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { ProjectInsights } from '@/stories/components/ProjectInsights';
import NoProjectData from '@/[programId]/cmp-my-projects/[projectId]/NoProjectData';

// utils
import { replaceLinkKeyWithValue } from 'src/utils/replaceLinkKeyWithValue';

// static
import { programCIInsights, fadeInTimeout } from 'src/_cmp_static';
import { levelLabels } from 'src/_cmp_static/_cmp_shared';

// validator
import { CIProgramInsights } from 'src/validator/change-impacts';

// constant
import { Levels } from 'src/constants/levels';

interface Props {
  programId: string;
  rowGap: string | number;
  isLoading: boolean;
  isCIProgramInsightsDataEmpty: boolean;
  ciProgramInsights: CIProgramInsights;
  hideDescription: boolean;
}

const CIInsights = ({
  programId,
  rowGap,
  isLoading,
  isCIProgramInsightsDataEmpty,
  ciProgramInsights,
  hideDescription,
}: Props) => {
  const theme = useTheme();
  // TODO: replace with dynamic label
  const label = levelLabels[Levels.Level03].toLowerCase();

  const [showContent, setShowContent] = useState<boolean>(true);

  useEffect(() => {
    // Keep showContent always true
    if (isLoading) {
      setShowContent(true);
    }
  }, [isLoading]);

  const CIInsightsCardTitle = {
    highestCICurrMonth: 'Highest change impact this month',
    mostImpactedCategoryCurrMonth: 'Most impacted category this month',
    mostImpactedLevel03Data: `Most impacted ${label}`,
  };

  const ciInsightProgramSection = isCIProgramInsightsDataEmpty ? (
    <NoProjectData programId={programId} projectId={''} page={'change impact analysis'} />
  ) : (
    <Grid container spacing={1.25}>
      {programCIInsights?.cardData.map((card) => {
        const data = ciProgramInsights && ciProgramInsights[card.id];
        const cardLabel = data ? data.name || data.count : card.label;
        const hideCTAButton = cardLabel === card.label;
        return (
          <Grid item xs={4} key={card.id}>
            <ProjectInsights
              cardData={{
                ...card,
                title: CIInsightsCardTitle && CIInsightsCardTitle[card.id],
                statusDescription:
                  ciProgramInsights && ciProgramInsights[card.id]?.count
                    ? `${ciProgramInsights[card.id]?.count} Change impacts`
                    : '',
              }}
              label={cardLabel}
              defaultLink={replaceLinkKeyWithValue(programCIInsights.defaultLink, [
                { key: 'programId', value: programId },
              ])}
              link={replaceLinkKeyWithValue(card.link, [
                { key: 'programId', value: programId },
                {
                  key: 'level03Id',
                  value: ciProgramInsights?.[card.id]?.id ?? '',
                },
                {
                  key: 'projectId',
                  value: ciProgramInsights?.highestCICurrMonth?.projectId ?? '',
                },
                {
                  key: 'impactId',
                  value: ciProgramInsights?.highestCICurrMonth?.id ?? '',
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
    <Stack id="CIInsights" rowGap={rowGap} sx={{ pt: theme.spacing(17.5) }}>
      <Fade in={showContent} unmountOnExit>
        <Box>
          <SectionTitle
            title={programCIInsights?.title}
            subtitle={programCIInsights?.subTitle}
            hideDescription={hideDescription}
          />
        </Box>
      </Fade>
      {/* Program Insights */}
      <SkeletonLoading
        variant={SkeletonLoadingType.CARDS}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ width: '100%' }}
      >
        {isLoading ? null : ciInsightProgramSection}
      </SkeletonLoading>
    </Stack>
  );
};
export default CIInsights;
