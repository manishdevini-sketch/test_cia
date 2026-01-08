import React from 'react';

// @mui
import { Fade, Stack, SxProps, useTheme } from '@mui/material';

// components
import { Recommendations } from '@/stories/components/Recommendations';
import useRecommendationData from 'src/hooks/backend/useRecommendationData';

// hook
import useAuth from 'src/hooks/useAuth';

// static
import { CI_RECOMMENDATION } from 'src/_cmp_static';

// utils
import { isAccentureEmail } from 'src/utils/validate';

// type
import { LevelType } from 'src/@types/global';

export interface CIRecommendationProps {
  programId: string;
  projectId: string;
  showContent: boolean;
  rowGap: string | number;
  hideDescription: boolean;
  sx?: SxProps;
}

export const ChangeImpactRecommendation = ({
  projectId,
  programId,
  showContent,
  rowGap = 32,
  hideDescription,
  sx,
}: CIRecommendationProps) => {
  const theme = useTheme();
  const { response } = useRecommendationData({ id: projectId, level: LevelType.PROJECT });
  const { enterpriseUserAccount } = useAuth();

  const handleRedirect = (url: string) => {
    window.open(url, '_blank');
  };

  const handleCheckEmail = () => {
    const result =
      enterpriseUserAccount?.enterpriseId && isAccentureEmail(enterpriseUserAccount?.enterpriseId);
    return result;
  };

  return (
    <Fade in={showContent} unmountOnExit style={{ marginTop: theme.spacing(10) }}>
      <Stack id="ciSummary" rowGap={rowGap} sx={sx}>
        {response.length ? (
          <Recommendations
            recommendations={response}
            handleRedirect={handleRedirect}
            visible={!!handleCheckEmail()}
            buttonText={CI_RECOMMENDATION.ReadButton}
          />
        ) : null}
      </Stack>
    </Fade>
  );
};
