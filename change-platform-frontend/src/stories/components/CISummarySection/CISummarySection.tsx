'use client';

// @mui
import {
  Box,
  Card,
  CardProps,
  Grid,
  Typography,
  styled,
  useTheme,
  LinearProgress,
} from '@mui/material';
import { padding } from '@mui/system';

// static
import { cISummaryHeading, noDataMatchMessage } from 'src/_cmp_static';

// ----------------------------------------------------------------------

interface RootStyleProps extends CardProps {
  showNoData: boolean;
}
const CustomLinearProgress = styled(LinearProgress)(({ theme }) => ({
  width: '344px',
  height: '16px',
  borderRadius: '8px',
  backgroundColor: theme.newPalette.surface[90],
  '& .MuiLinearProgress-bar': {
    borderRadius: '8px',
  },
}));

const Axis = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  width: '344px',
  color: theme.newPalette.neutrals[20],
  marginTop: theme.spacing(-1),
}));

const AxisLabel = styled(Typography)(({ theme }) => ({
  fontSize: '10px',
  lineHeight: '12px',
  color: theme.newPalette.neutrals[20],
  fontFamily: theme.newTypography.fontFamilySecondary,
}));

const RootStyle = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'showNoData',
})<RootStyleProps>(({ theme, showNoData }) => ({
  '& .apexcharts-legend': {
    [theme.breakpoints.up('sm')]: {
      flexWrap: 'wrap',
      width: '50%',
    },
  },
  [theme.breakpoints.up('xs')]: {
    padding: showNoData ? '0' : '40px 35px',
  },
  [theme.breakpoints.up('lg')]: {
    padding: showNoData ? '0' : '64px 80px',
  },
}));

// ----------------------------------------------------------------------

export interface TChartData {
  label?: string;
  averageScore?: number;
  count?: number;
  impactLevel?: string;
  percentage?: string | number;
  totalCICount?: number;
}

interface IProps extends CardProps {
  title?: string;
  subheader?: string;
  chartColors: string[];
  chartData: TChartData[];
  showNoData: boolean;
  totalCICount: number;
}

export default function ChangeImpactSummarySection({
  title,
  subheader,
  chartColors,
  chartData,
  showNoData,
  totalCICount,
  ...other
}: IProps) {
  const chartSeries = chartData.map((i) => {
    const percentage = Number(i.percentage);
    return Number.isNaN(percentage) ? 0 : Math.round(percentage);
  });

  const theme = useTheme();

  const CommonStyle = {
    color: theme.newPalette.neutrals[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  const CommonTitleStyle = {
    ...CommonStyle,
    lineHeight: theme.spacing(3.96),
    typography: theme.newTypography.title.h2,
  };

  const CommonSubTitleStyle = {
    ...CommonStyle,
    typography: theme.newTypography.label.medium.l,
    lineHeight: theme.spacing(3),
    paddingBottom: theme.spacing(1),
  };

  const CommonLabelStyle = {
    ...CommonStyle,
    ...CommonSubTitleStyle,
    paddingBottom: 0,
    typography: theme.newTypography.body.regular.m,
    paddingTop: theme.spacing(4),
  };
  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }

  return (
    <RootStyle showNoData={showNoData} {...other}>
      {showNoData ? (
        <Typography sx={{ height: '500px', padding: theme.spacing(5) }}>
          {noDataMatchMessage}
        </Typography>
      ) : (
        <Box>
          <Grid container sx={{ paddingBottom: 7 }}>
            <Typography
              sx={{
                paddingRight: 1,
                ...CommonTitleStyle,
              }}
            >
              {cISummaryHeading.totalImpacts}
            </Typography>
            <Typography
              sx={{
                fontWeight: 600,
                ...CommonTitleStyle,
              }}
            >
              {totalCICount}
            </Typography>
          </Grid>
          <Grid container spacing={6}>
            <Grid sx={{ textAlign: 'left' }} item xs>
              <Box>
                <Typography
                  sx={{
                    ...CommonSubTitleStyle,
                  }}
                >
                  {cISummaryHeading.category}
                </Typography>
                {chartData.map((item, index) => (
                  <Typography
                    key={generateUniqueId()}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      ...CommonLabelStyle,
                    }}
                  >
                    {item.label}
                  </Typography>
                ))}
              </Box>
            </Grid>
            <Grid item xs>
              <Typography
                sx={{
                  ...CommonSubTitleStyle,
                }}
              >
                {cISummaryHeading.numOfImpacts}
              </Typography>
              <Box sx={{ display: 'flex' }}>
                <Box sx={{ minWidth: 120, textAlign: 'left' }}>
                  {chartData.map((item, index) => (
                    <Typography
                      key={generateUniqueId()}
                      sx={{
                        ...CommonLabelStyle,
                      }}
                    >
                      {item.count} | {chartSeries[index]}%
                    </Typography>
                  ))}
                </Box>
                <Box sx={{ pt: 5, display: 'flex', flexDirection: 'column', gap: '40px' }}>
                  {chartSeries.map((value, index) => (
                    <CustomLinearProgress
                      key={generateUniqueId()}
                      variant="determinate"
                      value={value}
                      sx={{
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: [
                            theme.newPalette.teal[50],
                            theme.newPalette.purple[70],
                            theme.newPalette.grape[60],
                          ][index],
                        },
                      }}
                    />
                  ))}
                  <Axis>
                    <AxisLabel>0%</AxisLabel>
                    <AxisLabel>20%</AxisLabel>
                    <AxisLabel>40%</AxisLabel>
                    <AxisLabel>60%</AxisLabel>
                    <AxisLabel>80%</AxisLabel>
                    <AxisLabel>100%</AxisLabel>
                  </Axis>
                </Box>
              </Box>
            </Grid>
            <Grid item xs>
              <Box sx={{ width: 1, textAlign: 'left' }}>
                <Typography
                  sx={{
                    ...CommonSubTitleStyle,
                  }}
                >
                  {cISummaryHeading.average}
                </Typography>
                {chartData.map((item, index) => (
                  <Typography
                    key={generateUniqueId()}
                    sx={{
                      ...CommonLabelStyle,
                    }}
                  >
                    {item.impactLevel} | {item.averageScore}
                  </Typography>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}
    </RootStyle>
  );
}
