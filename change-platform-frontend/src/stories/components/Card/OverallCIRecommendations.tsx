'use client';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// mui
import { CardContent, CardHeader, Stack, SxProps, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';

// @types
import { LevelType } from 'src/@types/global';

interface IOverallCIRecommendation {
  programId?: string;
  projectId?: string;
  title: string;
  link?: string;
  icon?: string;
  iconColor?: string;
  recommendation?: string;
  recommendationButtonTitle: string;
  buttonSx?: SxProps;
  altText?: string;
  level?: string;
}

export default function OverallCIRecommendation({
  programId,
  projectId,
  title,
  link,
  icon,
  iconColor,
  recommendation,
  recommendationButtonTitle,
  buttonSx,
  altText,
  level,
}: IOverallCIRecommendation) {
  const theme = useTheme();
  const buttonLink =
    level === LevelType.PROGRAM
      ? `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpCommunications}`
      : link ??
        `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpCommunications}`;

  return (
    <Stack
      direction="column"
      rowGap={2}
      sx={{
        height: 1,
        backgroundColor: theme.newPalette.surface[96],
        padding: theme.spacing(4),
        borderRadius: theme.spacing(4),
        minHeight: '360px',
      }}
    >
      {icon && (
        <Iconify
          icon={icon}
          sx={{ color: iconColor, width: '28px', height: '28px', marginBottom: theme.spacing(1.5) }}
        />
      )}

      <CardHeader
        disableTypography
        title={title}
        sx={{
          ...theme.newTypography.title.h3,
          padding: 0,
          color: theme.newPalette.neutrals[30],
        }}
      />

      <CardContent
        sx={{
          ...theme.newTypography.body.regular.m,
          padding: 0,
          color: theme.newPalette.neutrals[30],
          marginBottom: 'auto',
        }}
      >
        {recommendation}
      </CardContent>

      <OutlinedButton
        link={buttonLink}
        sx={{
          width: { xl: '100%', lg: 'fit-content', md: 'fit-content' },
          minWidth: { xl: 'fit-content', lg: 'fit-content', md: 'fit-content' },
          // Neglect padding on XL since text is long; as indicated in Figma
          marginX: { xl: 'auto', lg: '0px', md: '0px' },
          ...buttonSx,
        }}
        endIcon={'ic:outline-arrow-forward'}
        aria-label={altText}
      >
        {recommendationButtonTitle}
      </OutlinedButton>
    </Stack>
  );
}
