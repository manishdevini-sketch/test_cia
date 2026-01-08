'use client';

// @mui
import { Typography, Box, Stack, Grid, SxProps, Card, styled, useTheme } from '@mui/material';

// themes
import dateFormats from 'src/theme/dates';

// layouts
import FlexBoxLayout from 'src/layouts/FlexBoxLayout';

// utils
import { formatDate } from 'src/utils/formatTime';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface UpcomingEventsCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cardData: any;
  sx?: SxProps;
}

const CustomUpcomingEventsCard = styled(Card)(({ theme }) => ({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  width: '50%',
  backgroundColor: theme.newPalette.surface[90],
  padding: theme.spacing(3),
  boxShadow: theme.customShadows.z12,
  borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
}));

export const UpcomingEventsCard = ({ cardData, sx }: UpcomingEventsCardProps) => {
  const theme = useTheme();
  return (
    <CustomUpcomingEventsCard sx={sx}>
      <FlexBoxLayout>
        <Typography component="p" sx={{ ...theme.newTypography.label.semibold.m }}>
          Upcoming Events
        </Typography>
        <Typography component="p" mr={2} sx={{ ...theme.newTypography.body.regular.s }}>
          View All
        </Typography>
      </FlexBoxLayout>

      <Box mt={2}>
        {cardData?.map((el) => (
          <Grid container key={el.id} mb={3}>
            <Grid item xs={8}>
              <Typography component="p" sx={{ ...theme.newTypography.body.regular.s }}>
                {el.title}
              </Typography>
            </Grid>

            <Grid item xs={4}>
              <Box>
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                  justifyContent="flex-start"
                  ml={10}
                  sx={{
                    width: '80%',
                    maxHeight: '18px',
                  }}
                >
                  <Iconify icon={el.icon} />
                  <Stack>
                    <Typography component="p" sx={{ ...theme.newTypography.body.regular.s }}>
                      {formatDate(el.startDate, dateFormats.upcomingEventsCard)}
                      {el.endDate && ` -`}
                    </Typography>
                    {el.endDate && (
                      <Typography component="p" sx={{ ...theme.newTypography.body.regular.s }}>
                        {formatDate(el.endDate, dateFormats.upcomingEventsCard)}
                      </Typography>
                    )}
                  </Stack>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        ))}
      </Box>
    </CustomUpcomingEventsCard>
  );
};
