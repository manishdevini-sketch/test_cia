'use client';

// @mui
import { Box, Stack, SxProps, Typography, styled, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { Pill } from '@/stories/components/Display';
import { Iconify } from 'src/stories/components/Iconify';

interface IClickableCardData {
  title: string;
  description?: string;
  bodyPillText?: string;
}

export interface IClickableCardProps {
  cardData: IClickableCardData;
  sx?: SxProps;
  selected?: boolean;
  onClick?: () => void;
}

export default function ClickableCard({
  cardData,
  sx,
  selected = false,
  onClick,
}: IClickableCardProps) {
  const { title, description, bodyPillText } = cardData;
  const theme = useTheme();

  const StyledOutlinedButton = styled(OutlinedButton)(() => ({
    ...theme.newTypography.label.medium.l,
    padding: theme.spacing(1.25, 2),
    width: 'fit-content',
    borderWidth: '1px',
    color: theme.newPalette.neutrals[30],
    textTransform: 'none',
    alignSelf: 'flex-end',
  }));

  return (
    <Stack
      rowGap={theme.spacing(1)}
      sx={{
        backgroundColor: 'none',
        rowGap: 0,
        border: `1px solid ${theme.newPalette.neutrals[90]}`,
        borderRadius: theme.newPalette.borderRadius.cardMiddleBorderRadius,
        padding: theme.spacing(3),
        ...(selected ? { borderColor: theme.newPalette.grape[90] } : null),
        ...sx,
      }}
    >
      <Stack rowGap={theme.spacing(1)}>
        <Typography
          sx={{
            overflowWrap: 'anywhere',
            ...theme.newTypography.label.medium.l,
          }}
        >
          {title}
        </Typography>
        {description && (
          <Box
            sx={{
              ...theme.newTypography.label.regular.l,
              color: theme.newPalette.neutrals[30],
              wordBreak: 'break-word',
            }}
          >
            {description}
          </Box>
        )}
      </Stack>

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={theme.spacing(1)}
        sx={{ width: '100%', paddingTop: theme.spacing(1), flexWrap: 'wrap' }}
      >
        {bodyPillText && (
          <Stack
            direction="row"
            alignItems="center"
            sx={{ marginBottom: theme.spacing(2), flex: '1 1 auto' }}
          >
            <Pill
              label={bodyPillText}
              sx={{
                borderRadius: theme.spacing(4),
                backgroundColor: theme.newPalette.grape[95],
                color: theme.newPalette.grape[30],
                height: theme.spacing(3.5),
              }}
            />
          </Stack>
        )}

        <Stack
          flexDirection="row"
          justifyContent="flex-end"
          sx={{
            flex: '0 1 auto',
            width: 'auto',
            height: theme.spacing(2),
            ...(bodyPillText ? null : { marginTop: theme.spacing(2) }),
          }}
        >
          <StyledOutlinedButton
            sx={{
              borderRadius: '50%',
              borderWidth: theme.spacing(0.125),
              minWidth: theme.spacing(4),
              padding: theme.spacing(0.5, 0),
              borderColor: theme.newPalette.surface[92],
              height: theme.spacing(4),
            }}
            disableRipple
            onClick={onClick}
          >
            <Iconify
              icon={'mdi:arrow-right'}
              sx={{
                width: theme.spacing(2),
                height: theme.spacing(2),
              }}
            />
          </StyledOutlinedButton>
        </Stack>
      </Stack>
    </Stack>
  );
}
