'use client';

import { useEffect, useState } from 'react';

// mui
import { Box, Grid, Paper, Stack, Typography, useTheme } from '@mui/material';

// icons
import TickIcon from 'src/icons/tickIcon';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { Pill } from '@/stories/components/Display';

export enum ProgramStatusRisk {
  LOW = 'Low risk',
  MEDIUM = 'Medium risk',
  HIGH = 'High risk',
}

export type TConfidence = 1 | 2 | 3;

export interface IInteractiveCardData {
  title: string;
  description?: string;
  borderPillText?: string;
  confidence?: TConfidence;
  effort?: string;
  risk?: ProgramStatusRisk;
  pillText?: string;
  pillColor?: string;
}

export interface IInteractiveCards {
  data?: Array<IInteractiveCardData>;
  itemsPerRow?: number;
  clickable?: boolean;
  onCardClick?: (index: number | null) => void;
  showTick?: boolean;
  greyDescription?: boolean;
  greyBackground?: boolean;
}

const InteractiveCards = ({
  data = [],
  itemsPerRow = 2,
  clickable = false,
  onCardClick,
  showTick = false,
  greyDescription = false,
  greyBackground = true,
}: IInteractiveCards) => {
  const theme = useTheme();
  const [clickedIndex, setClickedIndex] = useState<number | null>(clickable ? 0 : null);

  const handleCardClick = (index: number) => {
    setClickedIndex(clickable ? index : null);
    // eslint-disable-next-line
    onCardClick && onCardClick(index);
  };

  // Automatically select the first card when clickable is true
  useEffect(() => {
    if (clickable && clickedIndex === null && data.length > 0) {
      setClickedIndex(0);
      // eslint-disable-next-line
      onCardClick && onCardClick(0);
    }
  }, [clickable, clickedIndex, data, onCardClick]);

  // eslint-disable-next-line
  const RiskSection = ({ risk }: { risk: ProgramStatusRisk }) => {
    let riskIcon;
    let riskArrowIcon;

    switch (risk) {
      case ProgramStatusRisk.HIGH:
        riskIcon = (
          <Iconify
            icon={'mdi:warning-outline'}
            sx={{
              color: theme.newPalette.alert[100],
            }}
          />
        );
        riskArrowIcon = <Iconify icon={'mdi:arrow-top-right'} />;
        break;
      case ProgramStatusRisk.MEDIUM:
        riskIcon = (
          <Iconify
            icon={'ic:outline-info'}
            sx={{
              color: theme.newPalette.alert[100],
            }}
          />
        );
        riskArrowIcon = <Iconify icon={'mdi:arrow-top-right'} />;
        break;
      case ProgramStatusRisk.LOW:
      default:
        riskIcon = (
          <Iconify
            icon={'ic:outline-check-circle'}
            sx={{
              color: theme.newPalette.success[30],
            }}
          />
        );
        riskArrowIcon = <Iconify icon={'mdi:arrow-right'} />;
        break;
    }

    return (
      <Stack direction="row" columnGap={0.5} alignItems="center">
        {riskIcon}
        <Typography
          sx={{ color: theme.newPalette.neutrals[30], ...theme.newTypography.label.medium.s }}
        >
          {risk}
        </Typography>
        {riskArrowIcon}
      </Stack>
    );
  };

  return (
    <Stack tabIndex={0}>
      <Grid container spacing={theme.spacing(1.25)}>
        {data.map((item, index) => (
          <Grid item xs={12 / itemsPerRow} key={index} padding={0}>
            <Box
              component="div"
              onClick={() => clickable && handleCardClick(index)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && clickable) {
                  handleCardClick(index);
                }
              }}
              tabIndex={clickable ? 0 : -1}
            >
              <Paper
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: theme.spacing(1),
                  height: '100%',
                  p: 3,
                  borderRadius: theme.newPalette.borderRadius.cardSmallBorderRadius,
                  border: greyBackground ? 'none' : `1px solid ${theme.newPalette.neutrals[90]}`,
                  boxShadow: 'none',
                  backgroundColor:
                    index === clickedIndex && clickable
                      ? theme.newPalette.grape[95]
                      : greyBackground
                        ? theme.newPalette.neutrals[90]
                        : 'transparent',
                  cursor: clickable ? 'pointer' : 'default',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: theme.spacing(1),
                    marginTop: theme.spacing(1),
                  }}
                >
                  {item.borderPillText && (
                    <Pill
                      label={item.borderPillText}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        transform: 'translateY(-50%)',
                        right: theme.spacing(-1),
                        zIndex: 1,
                        borderRadius: theme.spacing(1),
                        backgroundColor: theme.newPalette.grape[90],
                        color: theme.newPalette.grape[30],
                      }}
                    />
                  )}
                  <Typography
                    sx={{
                      ...theme.newTypography.label.medium.l,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    {item.title}
                    {showTick && index === clickedIndex && clickable && <TickIcon />}
                  </Typography>
                  <Typography
                    sx={{
                      ...theme.newTypography.body.regular.s,
                      paddingBottom: theme.spacing(0.5),
                      color: greyDescription
                        ? theme.newPalette.neutrals[60]
                        : theme.newPalette.neutrals[30],
                    }}
                  >
                    {item.description}
                  </Typography>

                  {item.risk && item.pillText && (
                    <Grid container spacing={1} alignItems="center" justifyContent="space-between">
                      {/* Pill */}
                      <Grid item>
                        <Pill
                          label={item.pillText}
                          sx={{
                            backgroundColor: item.pillColor,
                            color: theme.newPalette.alert[100],
                          }}
                        />
                      </Grid>
                      {/* Risk */}
                      <Grid item>
                        <RiskSection risk={item.risk} />
                      </Grid>
                    </Grid>
                  )}
                </Box>
              </Paper>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

export default InteractiveCards;
