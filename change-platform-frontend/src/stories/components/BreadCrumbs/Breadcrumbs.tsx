'use client';

// react
import React from 'react';

// next
import Link from 'next/link';

// mui
import { Box, Grid, SxProps, Typography, styled, useTheme } from '@mui/material';

interface BreadcrumbLink {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  links: BreadcrumbLink[];
  lastChar?: string;
  sx?: SxProps;
}

const StyledSpan = styled('span')(({ theme }) => ({
  ...theme.newTypography.caption.regular,
}));

export default function Breadcrumbs({ links, lastChar = '/', sx }: BreadcrumbsProps) {
  const theme = useTheme();

  const breadcrumbStyles = {
    separator: {
      width: 2,
      height: 2,
      borderRadius: '50%',
      marginLeft: '0',
      marginRight: '0',
      bgcolor: theme.newPalette.grey[20],
    },
    lastItem: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      ...theme.newTypography.caption.semibold,
    },
  };

  return (
    <Grid
      container
      spacing={0.5}
      alignItems="center"
      sx={{
        ...theme.newTypography.caption.regular,
        color: theme.newPalette.grey[20],
        mb: theme.spacing(5),
        ...sx,
      }}
    >
      {links.map((link, index) => {
        const nextLink = links[index + 1];

        return (
          <React.Fragment key={index}>
            <Grid item role="breadcrumb-test">
              {link.href ? (
                <Link
                  href={link.href}
                  passHref
                  color="inherit"
                  data-testid="link-test"
                  style={{
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    color: theme.newPalette.grey[20],
                    ...theme.newTypography.caption.regular,
                  }}
                >
                  <Box
                    sx={{
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    <span>{link.name}</span>
                  </Box>
                </Link>
              ) : (
                <Typography
                  sx={{
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    ...theme.newTypography.caption.regular,
                    ...(index === links.length - 1 && {
                      ...theme.newTypography.caption.semibold,
                    }),
                  }}
                >
                  {link.name?.includes(lastChar) && index === links.length - 1 ? (
                    <>
                      <StyledSpan>{link.name.split(lastChar)[0]}</StyledSpan>
                      <StyledSpan>
                        {lastChar} {link.name.split(lastChar)[1]}
                      </StyledSpan>
                    </>
                  ) : (
                    <span>{link.name}</span>
                  )}
                </Typography>
              )}
            </Grid>
            {index < links.length - 2 && (
              <Grid item>
                <Box sx={breadcrumbStyles.separator} />
              </Grid>
            )}
            {index === links.length - 2 && (
              <Grid item>
                {nextLink.name?.includes(lastChar) ? (
                  <Box sx={breadcrumbStyles.separator} />
                ) : (
                  <Box
                    sx={{
                      ...breadcrumbStyles.lastItem,
                      ...theme.newTypography.caption.semibold,
                    }}
                  >
                    {lastChar}
                  </Box>
                )}
              </Grid>
            )}
          </React.Fragment>
        );
      })}
    </Grid>
  );
}
