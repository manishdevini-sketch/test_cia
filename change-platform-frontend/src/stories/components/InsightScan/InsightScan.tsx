'use client';

import { Typography, Box, Grid, useTheme, alpha, useMediaQuery } from '@mui/material';

function LegendDot({ style }) {
  return <Box style={style} />;
}

const OverlayGrid = ({ rows, columns }: { rows: number; columns: number }) => {
  const theme = useTheme();
  return (
    <>
      {/* Horizontal bars */}
      {[...Array(rows - 1)].map((_, row) => (
        <Box
          key={`horizontal-${crypto.randomUUID()}`}
          sx={{
            position: 'absolute',
            top: `${(100 / rows) * (row + 1)}%`,
            left: '0%',
            right: '0%',
            borderTop: `1px dashed ${theme.newPalette.neutrals[70]}`,
          }}
        />
      ))}
      {/* Vertical Bars */}
      {[...Array(columns - 1)].map((_, col) => (
        <Box
          key={`vertical-${crypto.randomUUID()}`}
          sx={{
            position: 'absolute',
            top: '0%',
            bottom: '0%',
            left: `${(100 / columns) * (col + 1)}%`,
            borderLeft: `1px dashed ${theme.newPalette.neutrals[70]}`,
          }}
        />
      ))}
      {/* central vertical divider */}
      <Box
        key={`vertical-${crypto.randomUUID()}`}
        sx={{
          position: 'absolute',
          top: '4%',
          bottom: '4%',
          left: '50%',
          borderLeft: `2px solid ${theme.newPalette.neutrals[70]}`,
        }}
      />
      {/* central horizontal divider */}
      <Box
        key={`horizontal-${crypto.randomUUID()}`}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '4%',
          right: '4%',
          borderTop: `2px solid ${theme.newPalette.neutrals[70]}`,
        }}
      />
      {/* start vertical divider */}
      <Box
        key={`vertical-${crypto.randomUUID()}`}
        sx={{
          position: 'absolute',
          top: '0%',
          bottom: '0%',
          left: '0%',
          borderLeft: `1px solid ${theme.newPalette.neutrals[70]}`,
        }}
      />
      {/* start horizontal divider */}
      <Box
        key={`horizontal-${crypto.randomUUID()}`}
        sx={{
          position: 'absolute',
          bottom: '0%',
          left: '0%',
          right: '0%',
          borderTop: `1px solid ${theme.newPalette.neutrals[70]}`,
        }}
      />
    </>
  );
};

const OverlayAxisLabels = ({
  xAxisLabel,
  yAxisLabel,
}: {
  xAxisLabel: string;
  yAxisLabel: string;
}) => {
  const theme = useTheme();
  return (
    <>
      {/* xaxis label */}
      <Typography
        key={xAxisLabel}
        sx={{
          ...theme.newTypography.label.medium.s,
          color: theme.newPalette.neutrals[30],
          position: 'absolute',
          bottom: '-30px',
          left: '50%',
          whiteSpace: 'nowrap',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {xAxisLabel}
      </Typography>
      {/* yaxis label */}
      <Typography
        key={yAxisLabel}
        sx={{
          ...theme.newTypography.label.medium.s,
          color: theme.newPalette.neutrals[30],
          position: 'absolute',
          bottom: '50%',
          left: '-30px',
          writingMode: 'tb-rl',
          whiteSpace: 'nowrap',
          transform: 'rotate(-180deg) translate(-50%, -50%)',
        }}
      >
        {yAxisLabel}
      </Typography>
    </>
  );
};

const MarkerOverlay = ({ dotSize, marker }: { dotSize: number; marker: IPosition }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: `${dotSize}px`,
        height: `${dotSize}px`,
        borderRadius: '50%',
        border: `10px solid ${alpha(theme.newPalette.neutrals[30], 0.2)}`,
        position: 'absolute',
        top: `calc(100% - ${dotSize}px - ${marker?.y} / 100 * (100% - ${dotSize}px))`,
        left: `calc((${marker?.x} / 100) * (100% - ${dotSize}px))`,
      }}
      id="placed"
      data-testid="placed"
    >
      <Box
        sx={{
          width: `${0.7 * dotSize}px`,
          height: `${0.7 * dotSize}px`,
          borderRadius: '50%',
          border: `2px solid ${theme.newPalette.neutrals[30]}`,
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <Box
          sx={{
            width: `${0.625 * dotSize}px`,
            height: `${0.625 * dotSize}px`,
            borderRadius: '50%',
            backgroundColor: theme.newPalette.surface[95],
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </Box>
    </Box>
  );
};

export interface IPosition {
  x: number;
  y: number;
}

export interface IInsightScan {
  width?: number | string;
  height?: number | string;
  dotSize?: number;
  dots?: Array<IPosition>;
  marker?: IPosition;
  showLegend?: boolean;
  rows?: number;
  columns?: number;
  sectors?: Array<string>;
  sectorPositions?: Array<IPosition>;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export function InsightScan({
  width = '300px',
  height = '300px',
  dotSize: initialDotSize = 30,
  dots = [],
  marker,
  showLegend = false,
  rows = 4,
  columns = 4,
  sectors = ['Apathy', 'Fear', 'Comfort', 'Flow'],
  sectorPositions = [
    { x: 45, y: 45 },
    { x: 55, y: 45 },
    { x: 45, y: 55 },
    { x: 55, y: 55 },
  ],
  xAxisLabel = 'Motivational Drivers',
  yAxisLabel = 'Psychological Safety',
}: IInsightScan) {
  const theme = useTheme();

  const isXLargeScreen = useMediaQuery(theme.breakpoints.up('xl'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.down('lg'));

  let dotSize = initialDotSize;
  if (isXLargeScreen) {
    dotSize = 45;
  } else if (isMediumScreen) {
    dotSize = 20;
  }

  const circleStyle = {
    width: `${0.44 * dotSize}px`,
    height: `${0.44 * dotSize}px`,
    borderRadius: '50%',
  };

  const withTransparentDotStyle = {
    border: `2px solid ${theme.newPalette.common.black}`,
    backgroundColor: 'transparent',
  };

  const withBorderDotStyle = {
    border: `2px solid ${theme.newPalette.common.black}}`,
    background: `radial-gradient(circle closest-side, ${theme.newPalette.common.black}} 60%, transparent 60%)`,
  };

  const withHalfCirclesStyle = (colorLeft, colorRight) => ({
    background: `linear-gradient(90deg, ${colorLeft} 50%, ${colorRight} 50%)`,
  });

  const legendMap = {
    'Off Track': {
      ...circleStyle,
      ...withHalfCirclesStyle(theme.newPalette.blue[60], theme.newPalette.blue[80]),
    },
    'Unsustainable/On Track': {
      ...circleStyle,
      ...withHalfCirclesStyle(theme.newPalette.purple[30], theme.newPalette.purple[90]),
    },
    'High Performance': {
      ...circleStyle,
      ...withHalfCirclesStyle(theme.newPalette.purple[30], theme.newPalette.purple[30]),
    },
    'Single Group': { ...circleStyle, ...withBorderDotStyle },
    'Multiple Group': { ...circleStyle, ...withTransparentDotStyle },
  };

  return (
    <Grid
      container
      display="column"
      sx={{
        margin: 0,
        paddingLeft: theme.spacing(2.5),
        paddingBottom: theme.spacing(2.5),
      }}
    >
      <Grid
        item
        xs={12}
        sx={{
          position: 'relative',
          height,
          width,
          backgroundColor: theme.newPalette.surface[96],
        }}
      >
        <OverlayGrid rows={rows} columns={columns} />
        <OverlayAxisLabels xAxisLabel={xAxisLabel} yAxisLabel={yAxisLabel} />

        {sectors.map((sector, index) => (
          <Typography
            key={sector}
            textAlign={'left'}
            sx={{
              ...theme.newTypography.label.medium.s,
              color: theme.newPalette.neutrals[30],
              position: 'absolute',
              left: `${sectorPositions[index].x}%`,
              bottom: `${sectorPositions[index].y}%`,
              transform: index % 2 === 0 ? 'translate(-100%, 50%)' : 'translate(0%, 50%)',
            }}
          >
            {sector}
          </Typography>
        ))}

        {marker ? <MarkerOverlay dotSize={dotSize} marker={marker} /> : null}
        {dots.map((dot, index) => (
          <Box
            key={`${dot}-${index}`}
            sx={{
              position: 'absolute',
              bottom: `${dot.y}%`,
              left: `${dot.x}%`,
            }}
          >
            <LegendDot
              style={{
                ...circleStyle,
                ...withHalfCirclesStyle(theme.newPalette.purple[30], theme.newPalette.purple[30]),
              }}
            />
          </Box>
        ))}
      </Grid>

      {/* Legend */}
      {showLegend ? (
        <>
          <Grid item xs={1.5} />
          <Grid item xs={9} justifyContent="center">
            <Grid container display="row" alignItems="center">
              {Object.entries(legendMap).map(([label, style], index) => (
                <Grid item key={`legend-${index + 1}`} justifyContent="center" pr={2} pb={2}>
                  <Grid container alignItems="center" spacing={1}>
                    <Grid item>
                      <LegendDot style={style} />
                    </Grid>
                    <Grid item>
                      <Typography sx={{ ...theme.newTypography.body.regular }}>{label}</Typography>
                    </Grid>
                  </Grid>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </>
      ) : null}
    </Grid>
  );
}
