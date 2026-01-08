// lodash
import _, { merge } from 'lodash';

// @mui
import {
  Box,
  Grid,
  FormGroup,
  SwitchProps,
  Switch,
  Typography,
  styled,
  useTheme,
  Stack,
} from '@mui/material';

// react
import { useEffect, useRef, useState } from 'react';

// components
import ReactApexChart, { BaseOptionChart } from 'src/components/chart';
import { FilledButton } from 'src/stories/components/Button';

// routes
import { PATH_PAGE } from 'src/routes/paths';
// mock
import {
  stakeholderPrioritizationStatic,
  programStakeholderPrioritizationStatic,
} from 'src/_cmp_static/_cmp_stakeholder';

// constants
import { InfluenceLevel, ChangeImpactLevel, EstNoOfEmployees } from 'src/constants/stakeholder';
import { SegmentedButton } from '@/stories/components/Button/SegmentedButton';
import { TRootState } from 'src/redux/rootReducer';
// customCSS
import 'src/styles/grid-labels.css';
import { useSelector } from 'react-redux';

export interface StakeholderGroups {
  name: string | undefined;
  value: EstNoOfEmployees | undefined;
}
interface PrioritizationGraphProps {
  programId: string;
  projectId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stakeholderData: any;
  stakeholderGroups: StakeholderGroups[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  personasData?: any;
  link?: string;
  impactCategorySelection: string[];
  showNoDataMatch: boolean;
  showNoData: boolean;
  activefilterIndex?: number;
  filters?: string[];
  onFilterChange?: (index: number) => void;
  onPersonaSwitch?: (boolean) => void;
}

export function PrioritizationGraph({
  programId,
  projectId,
  stakeholderData,
  stakeholderGroups,
  personasData,
  link,
  showNoData,
  activefilterIndex,
  filters,
  onFilterChange,
  onPersonaSwitch,
}: PrioritizationGraphProps) {
  const theme = useTheme();
  const [activeDataSet, setActiveDataSet] = useState(stakeholderData);
  const [isSwitchOn, setIsSwitchOn] = useState(true);
  const [shouldFocusSwitch, setShouldFocusSwitch] = useState(false);
  const switchRef = useRef<HTMLInputElement | null>(null);
  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );
  const staticData = projectId
    ? stakeholderPrioritizationStatic
    : programStakeholderPrioritizationStatic;

  useEffect(() => {
    // Focus on the Switch after the state has been updated
    if (shouldFocusSwitch && switchRef.current) {
      switchRef.current.focus();
    }
  }, [shouldFocusSwitch, activeDataSet]);

  const toggleData = () => {
    setIsSwitchOn(!isSwitchOn);
    if (onPersonaSwitch) onPersonaSwitch(isSwitchOn);
    if (isSwitchOn && projectId) {
      setActiveDataSet(personasData || []);
    } else {
      setActiveDataSet(stakeholderData || []);
    }
  };

  useEffect(() => {
    if (!stakeholderData || stakeholderData.length === 0) {
      setActiveDataSet(null);
    } else if (!isSwitchOn) {
      setActiveDataSet(personasData);
    } else {
      setActiveDataSet(stakeholderData);
    }
  }, [stakeholderData, stakeholderGroups, personasData, isSwitchOn]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    setShouldFocusSwitch(true); // Set the flag to focus on switch after state update
    if (event.key === ' ') {
      event.preventDefault();
      toggleData();
    }
  };

  const extractColors = (dataSet) =>
    dataSet?.map((dataItem) => dataItem.data[0]?.fill || theme.newPalette.grape[60]);

  const IOSSwitch = styled((props: SwitchProps) => (
    <Switch
      focusVisibleClassName=".Mui-focusVisible"
      inputRef={switchRef}
      disableRipple
      {...props}
      sx={{
        overflow: 'visible',
      }}
    />
  ))(() => ({
    width: 38,
    height: 20,
    padding: 0,
    '& .MuiSwitch-switchBase': {
      padding: 0,
      margin: 2,
      transitionDuration: '300ms',
      '&.Mui-checked': {
        transform: 'translateX(16px)',
        color: theme.newPalette.common.white,
        '& + .MuiSwitch-track': {
          backgroundColor:
            theme.palette.mode === 'dark'
              ? theme.newPalette.success[30]
              : theme.newPalette.neutrals[30],
          opacity: 1,
          border: 0,
        },
        '&.Mui-disabled + .MuiSwitch-track': {
          opacity: 0.5,
        },
      },
      '&.Mui-focusVisible .MuiSwitch-thumb': {
        outline: `2px solid ${theme.newPalette.blue[50]}`,
        outlineOffset: '6px',
      },
      '&.Mui-disabled .MuiSwitch-thumb': {
        color:
          theme.palette.mode === 'light'
            ? theme.newPalette.surface[96]
            : theme.newPalette.neutrals[40],
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: theme.palette.mode === 'light' ? 0.7 : 0.3,
      },
    },
    '& .MuiSwitch-thumb': {
      boxSizing: 'border-box',
      width: 15,
      height: 15,
    },
    '& .MuiSwitch-track': {
      borderRadius: 26 / 2,
      backgroundColor: '#4f4b53',
      opacity: 1,
      transition: theme.transitions.create(['background-color'], {
        duration: 500,
      }),
    },
  }));
  const BubbleChartOption = merge(BaseOptionChart(), {
    chart: {
      height: 500,
      type: 'bubble',
      background: 'transparent',
    },
    plotOptions: {
      bubble: {
        zScaling: false,
      },
    },
    tooltip: {
      custom: ({ seriesIndex, w }) =>
        `<div style='border-radius:${theme.spacing(2)}; padding:${theme.spacing(1.75, 3)}; color: ${
          theme.newPalette.common.white
        }; font-feature-settings: 'clig' off, 'liga' off; font-family:${
          theme.newTypography.fontFamily
        }; font-size:${theme.spacing(1.75)}; font-weight:${
          theme.newTypography.label.medium.xl.fontWeight
        }; line-height:${theme.newTypography.label.semibold.m.lineHeight};'>${
          w.globals.seriesNames[seriesIndex]
        }</div>`,
      fillSeriesColor: false, // This ensures the tooltip doesn't automatically take the series color
      theme: 'dark', // You can start with 'dark' or 'light' as a base theme
      style: {
        background: theme.newPalette.cmp.grey, // Background color of the tooltip
        borderColor: theme.newPalette.common.white, // Border color of the tooltip
        ...theme.newTypography.body.regular.s,
        colors: [
          // Colors array for title and value
          theme.newPalette.common.white, // Title color
          theme.newPalette.warning.yellow[50], // Value color
        ],
      },
    },
    markers: {
      strokeWidth: 3,
      strokeOpacity: 0.0,
      strokeDashArray: 0,
      fillOpacity: 1,
    },
    colors: extractColors(activeDataSet),
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    fill: {
      opacity: 0.8,
    },
    states: {
      hover: {
        filter: {
          type: 'darken',
          value: 1, // adjusts the brightness, 0.15 means 15%
        },
      },
    },
    xaxis: {
      type: 'numeric',
      tickAmount: 5,
      title: {
        text: 'Impact',
        style: {
          cssClass: 'graph-common-color x-y-axis-stakeholder-graph-label',
          ...theme.newTypography.graph.label.axis.m,
        },
      },
      min: -1,
      max: 4,
      categories: [
        ChangeImpactLevel.NoImpact,
        ChangeImpactLevel.Low,
        ChangeImpactLevel.Medium,
        ChangeImpactLevel.High,
      ],
      labels: {
        style: {
          cssClass: 'graph-common-color x-y-axis-graph-label x-y-planned-graph-label',
        },
        formatter: (value) => {
          if (value === 0) return ChangeImpactLevel.NoImpact;
          if (value > 0 && value <= 1) return ChangeImpactLevel.Low;
          if (value > 1 && value <= 2) return ChangeImpactLevel.Medium;
          if (value > 2 && value <= 3) return ChangeImpactLevel.High;
          return '';
        },
      },
    },
    yaxis: {
      title: {
        text: 'Influence',
        style: {
          cssClass: 'graph-common-color x-y-axis-stakeholder-graph-label',
          ...theme.newTypography.graph.label.axis.m,
        },
      },
      tickAmount: 3,
      min: 1,
      max: 3,
      labels: {
        align: 'center',
        rotate: -90,
        offsetY: -70,
        style: {
          cssClass: 'graph-common-color x-y-axis-graph-label x-y-planned-graph-label',
        },
        formatter(value) {
          if (value > 0 && value <= 1) {
            return InfluenceLevel.Low;
          }
          if (value > 1 && value <= 2) {
            return InfluenceLevel.Medium;
          }
          return InfluenceLevel.High;
        },
      },
    },
    grid: {
      show: true, // this will show the grid
      xaxis: {
        lines: {
          show: true,
        },
      },
    },
  });

  const buttonLink =
    link ??
    `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId as string}${PATH_PAGE.cmpCommunications}`;
  return (
    <Grid
      container
      spacing={2}
      mt={0}
      ml={0}
      sx={{
        borderRadius: theme.spacing(4),
        backgroundColor: theme.newPalette.surface[96],
        display: 'flex',
      }}
      pb={showNoData ? 2 : 0}
      px={showNoData ? 1 : 3.5}
    >
      <>
        <Grid item xs={11.5} lg={8} xl={8}>
          <Stack
            direction={'row'}
            alignItems={'center'}
            gap={1.75}
            justifyContent={'flex-start'}
            sx={{ paddingTop: theme.spacing(2.375), height: theme.spacing(7.514) }}
          >
            {isSwitchOn && filters && filters.length > 0 && (
              <>
                <Typography
                  sx={{
                    ...theme.newTypography.label.regular.s,
                    color: theme.newPalette.texts[20],
                  }}
                >
                  View by:
                </Typography>
                <SegmentedButton
                  titles={filters}
                  activeIndex={activefilterIndex}
                  handleClick={(index) => onFilterChange?.(index)}
                  surface
                  isSGViewByButton
                />
              </>
            )}
          </Stack>
        </Grid>
        <Grid item xs={11.5} lg={8} xl={8}>
          {!showNoData && activeDataSet ? (
            <>
              <ReactApexChart
                type="bubble"
                series={activeDataSet.length > 0 ? activeDataSet : [{ name: '', data: [0] }]}
                options={BubbleChartOption}
                width={'100%'}
                height={500}
              />
              <Grid container spacing={0} mt={theme.spacing(2)} mb={0}>
                <Grid item xs={3} md={3} xl={3} />
                <Grid item xs={4} md={4} xl={4}>
                  <Box
                    sx={{
                      position: 'relative',
                      background: 'radial-gradient(rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0) 70%)',
                      opacity: 0.4,
                      width: '400px',
                      height: '8px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                      borderRadius: '50px',
                      WebkitMaskBoxImage:
                        'linear-gradient(rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0) 100%)',
                      backgroundSize: '100% 100%',
                    }}
                  />
                </Grid>
                <Grid item xs={4} md={4} xl={4} />
              </Grid>
              <Grid container spacing={0} mt={0} mb={5}>
                <Grid item xs={4} md={4} xl={4} />
                <Grid item xs={4} md={4} xl={4}>
                  {projectId && (
                    <FormGroup>
                      <Box display="flex" alignItems="center">
                        <Typography
                          sx={{
                            color: !isSwitchOn
                              ? theme.newPalette.neutrals[20]
                              : theme.palette.grey[625],
                            ...theme.newTypography.body.regular.xs,
                            lineHeight: '20px',
                          }}
                        >
                          {staticData.labels.personaSwitchLabel}
                        </Typography>
                        <IOSSwitch
                          size="small"
                          sx={{ m: 2 }}
                          checked={isSwitchOn}
                          onChange={toggleData}
                          onKeyDown={handleKeyDown}
                        />
                        <Typography
                          sx={{
                            color: isSwitchOn
                              ? theme.newPalette.neutrals[20]
                              : theme.palette.grey[625],
                            ...theme.newTypography.label.medium.s,
                            lineHeight: '20px',
                          }}
                        >
                          {staticData.labels.stakeholderSwitchLabel}
                        </Typography>
                      </Box>
                    </FormGroup>
                  )}
                </Grid>
                <Grid item xs={4} md={4} xl={4} />
              </Grid>
            </>
          ) : (
            <Typography>{`No data available.`}</Typography>
          )}
        </Grid>
        {!showNoData ? (
          <Grid
            item
            xs={12}
            lg={4}
            xl={4}
            sx={{
              marginLeft: {
                xs: 0,
                lg: 'auto',
              },
              marginRight: {
                xs: '90px',
                lg: 'auto',
              },
              paddingRight: {
                lg: '32px',
              },
            }}
          >
            <Typography
              sx={{
                marginTop: { lg: '24px' },
                ...theme.newTypography.title.h4,
                fontWeight: 600,
                lineHeight: '120%',
                color: theme.newPalette.cmp.grey,
              }}
            >
              {staticData.tagline}
            </Typography>
            <Typography
              mt={2}
              mb={6}
              sx={{
                ...theme.newTypography.body.regular.m,
                lineHeight: '26px',
                color: theme.newPalette.cmp.grey,
              }}
            >
              {hideDescription ? '' : staticData.description}
            </Typography>
            {stakeholderGroups?.map((card) => (
              <Box key={`${card.name}${card.value}`} mb={2}>
                <Typography
                  key={card.name}
                  sx={{
                    display: 'inline',
                    ...theme.newTypography.label.medium.m,
                    color: theme.newPalette.cmp.grey,
                  }}
                >
                  {card.name}
                </Typography>
                <Typography
                  key={card.value}
                  sx={{
                    display: 'inline',
                    ...theme.newTypography.label.regular.m,
                    color: theme.newPalette.cmp.grey,
                  }}
                >
                  {' '}
                  {card.value}
                </Typography>
              </Box>
            ))}
            <FilledButton
              size="small"
              endIcon={'material-symbols:arrow-right-alt'}
              link={buttonLink}
              sx={{
                marginTop: '100px',
                bottom: 24,
                marginBottom: {
                  xs: '50px',
                  lg: 'auto',
                },
                marginLeft: {
                  xs: 'auto',
                  lg: 'initial',
                },
                marginRight: {
                  xs: 'auto',
                  lg: 'initial',
                },
              }}
            >
              View change interventions
            </FilledButton>
          </Grid>
        ) : null}
      </>
    </Grid>
  );
}

export default PrioritizationGraph;
