'use client';

// react
import React, { ReactElement } from 'react';

// mui
import {
  Box,
  Grid,
  Skeleton,
  SxProps,
  TableCell,
  styled,
  keyframes,
  useTheme,
  Card,
  CardContent,
  CardHeader,
  Stack,
  Table,
  TableBody,
  TableHead,
  TableRow,
  Typography,
  alpha,
  Fade,
  Divider,
} from '@mui/material';

// components
import {
  SectionSubtitleTypography,
  SectionTitleTypography,
} from 'src/stories/components/SectionTitle/SectionTitle';
import { margin } from '@mui/system';

export interface SkeletonLoadingProps {
  variant: SkeletonLoadingType;
  sx?: SxProps;
  children?: ReactElement | null;
  crossFadeChildren?: boolean;
  fadeInTimeout?: number;
}

export enum SkeletonLoadingType {
  SECTION_TITLE = 'section_title',
  CARDS = 'cards',
  GRAPH = 'graph',
  TABLE = 'table',
  SIMPLE_CARD = 'simple_card',
  CALENDAR = 'calendar',
  CARD_LIST = 'cardList',
  COUNT = 'count',
  CEINSIGHTS = 'ceInsights',
  SIMPLE_TABLE = 'simple_table',
  SGINSIGHTS = 'sgInsights',
  SGINSIGHTSNODATA = 'SGINSIGHTSNODATA',
}

const fasterWave = keyframes`
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

function Child(variant, skeletonColor, bkColor, sx) {
  const StyledSkeleton = styled(Skeleton)({
    backgroundColor: alpha(skeletonColor, 0.4),
    '&::after': {
      backgroundColor: skeletonColor,
    },
    '&.MuiSkeleton-wave::after': {
      animationName: `${fasterWave}`,
      animationDuration: '1.5s',
    },
  });

  const StyledSkeletonPulse = styled(Skeleton)({
    backgroundColor: skeletonColor,
    borderRadius: '16px',
  });

  const StyledTableCell = styled(TableCell)({
    '&:first-of-type': {
      textAlign: 'left',
      paddingLeft: 0,
      borderRadius: 0,
      boxShadow: 'none',
      minWidth: 240,
    },
    '&:last-of-type': {
      paddingRight: 0,
      borderRadius: 0,
      boxShadow: 'none',
      width: 96,
    },
  });

  switch (variant) {
    case SkeletonLoadingType.SECTION_TITLE:
      return (
        <Box sx={{ width: '100%', 'min-height': '160px' }}>
          <SectionTitleTypography>
            <StyledSkeleton variant="text" />
          </SectionTitleTypography>
          <SectionSubtitleTypography width="80%">
            <StyledSkeleton variant="text" />
          </SectionSubtitleTypography>
          <SectionSubtitleTypography width="90%">
            <StyledSkeleton variant="text" />
          </SectionSubtitleTypography>
          <SectionSubtitleTypography width="70%">
            <StyledSkeleton variant="text" />
          </SectionSubtitleTypography>
        </Box>
      );

    case SkeletonLoadingType.CARDS:
      return (
        <Grid container justifyContent={'space-between'} spacing={1.25}>
          {[...Array(3)].map((_, index) => (
            <Grid item key={`grid-item-${index}`} xs={4}>
              <Card sx={{ boxShadow: 'none', background: bkColor }}>
                <CardHeader
                  title={
                    <Typography variant="body1">
                      <StyledSkeleton variant="text" width={'20%'} />
                    </Typography>
                  }
                />
                <CardContent>
                  <Typography variant="h2">
                    <StyledSkeleton variant="text" width={200} />
                  </Typography>
                  <StyledSkeleton variant="text" width={'50%'} />
                  <StyledSkeleton variant="text" width={'70%'} />
                  <StyledSkeleton variant="text" width={'40%'} />
                </CardContent>
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    width="100%"
                  >
                    <StyledSkeleton variant="circular" width={40} height={40} />
                    <StyledSkeleton variant="text" width={'40%'} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      );

    case SkeletonLoadingType.CALENDAR:
      return (
        <Stack direction="column" sx={{ width: '100%', height: '100%' }}>
          {[...Array(5)].map((_, index) => (
            <Stack
              direction="row"
              key={`flex-item-${index}`}
              sx={{ width: '100%', height: '100%' }}
            >
              {[...Array(7)].map((__, i) => (
                <Box key={`new-item-${i}`} sx={{ width: '14%', height: 'auto', padding: '1px' }}>
                  <StyledSkeleton variant="rectangular" width={'100%'} height={'100%'} />
                </Box>
              ))}
            </Stack>
          ))}
        </Stack>
      );
    case SkeletonLoadingType.GRAPH:
      return (
        <Box display="block" sx={{ width: '100%', height: '100%' }}>
          <Box display="flex" width="100%" height="100%">
            {/* Y-axis */}
            <Box display="flex" width={2} height="100%" marginRight={1}>
              <StyledSkeleton variant="rectangular" width={2} height="100%" />
            </Box>
            {/* Bars */}
            <Box display="flex" alignItems="flex-end" marginBottom={1} sx={{ width: '100%' }}>
              {['one', 'two', 'three', 'four', 'five', 'six'].map((setId) =>
                [70, 90, 60, 80, 50, 40].map((height) => (
                  <Box key={`${setId}-${height}`} marginRight={1} width={'100%'}>
                    <StyledSkeleton
                      variant="rounded"
                      sx={{ width: { md: 14, lg: 20 } }}
                      height={height * 6}
                    />
                  </Box>
                ))
              )}
            </Box>
          </Box>
          {/* X-axis */}
          <Box width="100%" height={2}>
            <StyledSkeleton variant="rectangular" width="100%" height={2} />
          </Box>
        </Box>
      );
    case SkeletonLoadingType.TABLE:
      return (
        <Table style={{ width: '100%' }}>
          <TableHead>
            <TableRow>
              <TableCell>
                <StyledSkeleton variant="text" />
              </TableCell>
              <TableCell>
                <StyledSkeleton variant="text" />
              </TableCell>
              <TableCell>
                <StyledSkeleton variant="text" />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[...Array(5)].map((_, index) => (
              <TableRow key={`table-row-${index}`}>
                <TableCell>
                  <StyledSkeleton variant="text" />
                </TableCell>
                <TableCell>
                  <StyledSkeleton variant="text" />
                </TableCell>
                <TableCell>
                  <StyledSkeleton variant="text" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    case SkeletonLoadingType.SIMPLE_CARD:
      return (
        <Box sx={{ width: '100%' }}>
          <StyledSkeletonPulse animation="pulse" variant="rounded" sx={sx} />
        </Box>
      );

    case SkeletonLoadingType.SIMPLE_TABLE:
      return (
        <Table style={{ width: '100%' }}>
          <TableHead sx={{ width: '100%' }}>
            <StyledSkeletonPulse
              animation="pulse"
              variant="rounded"
              sx={{ height: 32, borderRadius: 1, mb: 1, ...sx }}
            />
          </TableHead>
          <TableBody>
            {[...Array(5)].map((_, index) => (
              <TableRow key={`table-row-${index}`} sx={{ width: '100%' }}>
                <StyledTableCell sx={{ padding: '12px 0px' }}>
                  <StyledSkeletonPulse
                    animation="pulse"
                    variant="rounded"
                    sx={{ height: 16, borderRadius: 1 }}
                  />
                </StyledTableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );

    case SkeletonLoadingType.CARD_LIST:
      return (
        <Box sx={{ width: '100%' }}>
          <SectionSubtitleTypography width="100%">
            {Array.from({ length: 6 }).map((_, index) => (
              <StyledSkeleton
                key={index}
                variant="text"
                sx={{ height: '28px', marginBottom: '23px' }}
              />
            ))}
          </SectionSubtitleTypography>
          <SectionSubtitleTypography width="25%">
            <StyledSkeleton variant="text" />
          </SectionSubtitleTypography>
        </Box>
      );
    case SkeletonLoadingType.COUNT:
      return (
        <Box sx={{ width: '100%' }}>
          <StyledSkeleton
            variant="rounded"
            sx={{ marginBottom: '25px', width: { md: 14, lg: 85 } }}
            height={60}
          />
        </Box>
      );
    case SkeletonLoadingType.CEINSIGHTS:
      return (
        <Grid container justifyContent={'space-between'} spacing={1.25}>
          {[...Array(3)].map((_, index) => (
            <Grid item key={`grid-item-${index}`} xs={4}>
              <Card
                sx={{
                  borderRadius: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 3,
                }}
              >
                <CardContent
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                    padding: 3,
                    flexGrow: 0.43,
                    justifyContent: 'space-between',
                  }}
                >
                  <Stack
                    direction="column"
                    justifyContent="left"
                    gap={1}
                    sx={{ alignSelf: 'stretch' }}
                  >
                    <Box sx={{ width: '100%' }}>
                      <StyledSkeleton
                        variant="rounded"
                        sx={{ marginBottom: '25px', width: { md: 14, lg: 85 } }}
                        height={60}
                      />
                    </Box>
                  </Stack>
                  <Divider sx={{ borderColor: '#E0E0E0', width: '100%' }} />
                  <Box sx={{ width: '100%' }}>
                    <SectionSubtitleTypography width="100%">
                      {Array.from({ length: 6 }).map((a, i) => (
                        <StyledSkeleton
                          key={i}
                          variant="text"
                          sx={{ height: '28px', marginBottom: '23px' }}
                        />
                      ))}
                    </SectionSubtitleTypography>
                    <SectionSubtitleTypography width="25%">
                      <StyledSkeleton variant="text" />
                    </SectionSubtitleTypography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      );
    case SkeletonLoadingType.SGINSIGHTS:
      return (
        <Grid container justifyContent="space-between" spacing={2}>
          {[...Array(2)].map((_, index) => (
            <Grid item key={`grid-item-${index}`} xs={12} md={6}>
              <Card
                sx={{
                  borderRadius: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 2,
                }}
              >
                <CardContent>
                  <Stack spacing={3} alignItems="flex-start">
                    <StyledSkeletonPulse
                      variant="rounded"
                      sx={{ borderRadius: 1 }}
                      width="60%"
                      height={80}
                    />
                    <Grid container rowSpacing={2}>
                      {Array.from({ length: 7 }).map((a, i) => (
                        <Grid
                          item
                          xs={i === 6 ? 6 : 3}
                          sx={{
                            pl: i === 0 || i === 4 ? 0 : 1,
                          }}
                          key={i}
                        >
                          <StyledSkeletonPulse
                            variant="rounded"
                            sx={{ borderRadius: 1 }}
                            width={i === 6 ? 280 : 140}
                            height={44}
                          />
                        </Grid>
                      ))}
                    </Grid>
                    <StyledSkeletonPulse
                      variant="rounded"
                      width={82}
                      height={16}
                      sx={{ marginTop: '17px !important', marginBottom: '17px !important' }}
                    />
                    <Divider sx={{ borderColor: '#E0E0E0', width: '100%' }} />
                    <StyledSkeletonPulse
                      variant="rounded"
                      height={40}
                      width="100%"
                      sx={{ borderRadius: 1, marginTop: '10px !important' }}
                    />
                    {Array.from({ length: 5 }).map((b, i) => (
                      <StyledSkeletonPulse
                        key={i}
                        variant="rounded"
                        sx={{ height: 16, marginBottom: 2 }}
                        width="100%"
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      );
    case SkeletonLoadingType.SGINSIGHTSNODATA:
      return (
        <Grid container justifyContent="space-between">
          <Grid item>
            <Stack spacing={2.5} alignItems="flex-start">
              <StyledSkeletonPulse
                variant="rounded"
                sx={{ borderRadius: 1 }}
                width="60%"
                height={80}
              />
              <Grid container rowSpacing={2}>
                {Array.from({ length: 7 }).map((_, i) => (
                  <Grid
                    item
                    xs={i === 6 ? 6 : 3}
                    sx={{
                      pl: i === 0 || i === 4 ? 0 : 1,
                    }}
                    key={i}
                  >
                    <StyledSkeletonPulse
                      variant="rounded"
                      sx={{ borderRadius: 1 }}
                      width={i === 6 ? 280 : 140}
                      height={44}
                    />
                  </Grid>
                ))}
              </Grid>
              <StyledSkeletonPulse
                variant="rounded"
                width={82}
                height={16}
                sx={{ marginTop: '17px !important', marginBottom: '17px !important' }}
              />
              <Divider sx={{ borderColor: '#E0E0E0', width: '100%' }} />
              <StyledSkeletonPulse
                variant="rounded"
                height={40}
                width="100%"
                sx={{ borderRadius: 1, marginTop: '10px !important' }}
              />
              {Array.from({ length: 5 }).map((_, i) => (
                <StyledSkeletonPulse
                  key={i}
                  variant="rounded"
                  sx={{ height: 16, marginBottom: 2 }}
                  width="100%"
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      );
  }
}

export const SkeletonLoading = ({
  sx,
  variant,
  children,
  crossFadeChildren = false,
  fadeInTimeout = 1500,
}: SkeletonLoadingProps) => {
  const theme = useTheme();
  const child = Child(variant, theme.newPalette.grey[90], theme.newPalette.surface[97], sx);

  // list of components to enable crossfade
  if (crossFadeChildren) {
    const components = [
      // content to be faded in
      {
        in: !!children,
        component: children,
        fadeInTimeout,
      },
      // SkeletonLoadingChild
      {
        in: !children,
        component: child,
        fadeInTimeout: 0,
        zIndex: 2,
      },
    ];

    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 100%)',
        }}
      >
        {components.map((component, index) =>
          !component.component ? null : (
            <Fade key={index} in={component.in} timeout={component.fadeInTimeout} unmountOnExit>
              <Box
                width={'100%'}
                height={'100%'}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'start',
                  zIndex: component.zIndex,
                  ...sx,
                }}
              >
                {component.component}
              </Box>
            </Fade>
          )
        )}
      </Box>
    );
  }
  return (
    <Box width={'100%'} height={'auto'} sx={sx} display={'flex'}>
      {child}
    </Box>
  );
};
