'use client';

// react
import React from 'react';

// mui
import { Stack, styled, Typography, useTheme, useMediaQuery } from '@mui/material';

// next
import Link from 'next/link';

// types
import { UIRecommendationItemProps } from 'src/@types/paretosChat';

// markdown rendering
import ReactMarkdown from 'react-markdown';

// static text
import {
  cidRecommendationTitles,
  cidRecommendationCategory,
} from 'src/_cmp_static/_cid_recommendations';

import { formatMessageWithLineBreak } from 'src/utils/formatChatMessage';

// eslint-disable-next-line import/no-extraneous-dependencies
import remarkGfm from 'remark-gfm';

export interface RecommendationItemsProps {
  recommendations?: UIRecommendationItemProps[];
  infoField?: string;
}

export const RecommendationItems = ({ recommendations, infoField }: RecommendationItemsProps) => {
  const theme = useTheme();

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const StyledText = styled('div')({
    borderRadius: '5px',
    padding: '6px 12px 6px 12px ',
    textAlign: 'center',
    width: 'fit-content',
    color: theme.newPalette.neutrals[20],
    marginBottom: theme.spacing(2),
    marginTop: theme.spacing(3.5),
    backgroundColor: theme.newPalette.grape[90],
    ...theme.newTypography.graph.label.axis.m,
    [theme.breakpoints.up('xl')]: {
      fontSize: '14px',
      lineHeight: '20px',
    },
    [theme.breakpoints.down('lg')]: {
      fontSize: '12px',
      lineHeight: '12px',
    },
    [theme.breakpoints.between(1920, 2721)]: {
      fontSize: '14px',
      lineHeight: '20px',
    },
  });

  function LinkRenderer(props) {
    const { href, children } = props;
    return (
      <Link href={href} target="_blank" rel="noreferrer">
        {children}
      </Link>
    );
  }
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <Stack sx={{ pt: theme.spacing(4), pb: theme.spacing(2) }}>
      <Stack>
        <Typography
          sx={{
            ...theme.vaTypography.bodyM.regular,
            color: theme.newPalette.neutrals[20],
            width: { xl: '870px', xs: '710px' },
          }}
        >
          <ReactMarkdown
            components={{
              a: LinkRenderer,
              // eslint-disable-next-line react/no-unstable-nested-components
              h4: ({ children }) => <StyledText>{children}</StyledText>,
            }}
            remarkPlugins={[remarkGfm]}
          >
            {formatMessageWithLineBreak(infoField ?? '')}
          </ReactMarkdown>
        </Typography>
        <Stack
          sx={{ marginTop: theme.spacing(isXLUp ? 4 : 3) }}
          gap={theme.spacing(1.25)}
          direction={'row'}
        >
          {recommendations.map((recommendation, index) => (
            <Stack
              key={recommendation.text}
              flex={recommendations.length > 1 ? 1 : '0 0 calc(50% - 10px)'}
            >
              <Stack
                sx={{
                  backgroundColor: theme.newPalette.surface[97],
                  padding: theme.spacing(3),
                  borderRadius: '16px',
                  height: '100%',
                }}
              >
                <Typography
                  sx={{
                    ...theme.vaTypography.label.s.medium,
                    color: theme.newPalette.blue[50],
                    marginBottom: theme.spacing(3),
                  }}
                >
                  {cidRecommendationCategory}
                </Typography>
                <Typography
                  sx={{
                    ...theme.vaTypography.title.h3.medium,
                    color: theme.newPalette.neutrals[20],
                    marginBottom: theme.spacing(1.5),
                  }}
                >
                  {recommendation.title ?? cidRecommendationTitles[index]}
                </Typography>
                <Typography
                  sx={{ ...theme.vaTypography.bodyS.regular, color: theme.newPalette.neutrals[20] }}
                >
                  {recommendation.text}
                </Typography>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Stack>
  );
};

export default RecommendationItems;
