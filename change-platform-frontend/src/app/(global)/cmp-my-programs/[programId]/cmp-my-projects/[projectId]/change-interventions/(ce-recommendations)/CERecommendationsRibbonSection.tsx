// mui
import { SxProps, Stack, Box, Fade } from '@mui/material';

// components
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import CERecommendations from '@/change-interventions/CERecomendations';
import { NoDataBox } from '@/[projectId]/NoProjectData';

// static
import { commsRecommendationRibbonData, fadeInTimeout } from 'src/_cmp_static';

// types
import { CommsRecommendationRibbonArray } from 'src/validator/communications/commsRecommendationRibbon';

interface Props {
  programId: string;
  hideDescription: boolean;
  rowGap: string | number;
  isLoading: boolean;
  commsRecommendationRibbon: CommsRecommendationRibbonArray;
  showContent: boolean;
  sx?: SxProps;
}

export const CERecommendationsRibbonSection = ({
  programId,
  rowGap,
  hideDescription,
  isLoading,
  commsRecommendationRibbon,
  showContent,
  sx,
}: Props) => {
  if (!isLoading && commsRecommendationRibbon.length === 0) {
    return null;
  }

  const projectCommsRecommendationRibbon = !commsRecommendationRibbon ? (
    <NoDataBox>
      <Box
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <SectionTitle title="No data available" />
      </Box>
    </NoDataBox>
  ) : (
    <CERecommendations
      programId={programId}
      cardData={commsRecommendationRibbon
        ?.filter(
          (card): card is NonNullable<typeof card> => card !== null && card.title !== undefined
        )
        .map((card) => ({
          ...card,
          link: card.link,
          id: card.communicationRecommendationRibbonId,
          actionButtonTitle: commsRecommendationRibbonData?.actionButtonTitle,
          icon: commsRecommendationRibbonData?.icon,
          iconColor: commsRecommendationRibbonData?.iconColor,
        }))}
    />
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Stack rowGap={rowGap} sx={{ width: '100%', ...sx }}>
        <SectionTitle
          title={commsRecommendationRibbonData?.title}
          subtitle={commsRecommendationRibbonData?.subTitle}
          hideDescription={hideDescription}
        />

        <SkeletonLoading
          variant={SkeletonLoadingType.CARDS}
          crossFadeChildren
          fadeInTimeout={fadeInTimeout}
          sx={{
            width: '100%',
          }}
        >
          {isLoading ? null : projectCommsRecommendationRibbon}
        </SkeletonLoading>
      </Stack>
    </Fade>
  );
};
