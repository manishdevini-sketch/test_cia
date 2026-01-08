'use client';

// react
import { ReactNode } from 'react';

// mui
import { Divider, IconButton, Stack, SxProps, Tooltip, Typography, useTheme } from '@mui/material';

// icons
import EditIcon from 'src/icons/editIcon';

// components
import { Iconify } from 'src/stories/components/Iconify';

export interface IMultiElementDivider {
  icon?: string | ReactNode;
  title: string;
  isRequired?: boolean;
  value?: string;
  requiredInfo?: string;
  isEditMode?: boolean;
  handleClick?: () => void;
  showEditIcon?: boolean;
  showInfoIcon?: boolean;
  isErrorFree?: boolean;
  infoTooltipText?: string;
  sx?: SxProps;
  dividerSx?: SxProps;
  iconSx?: SxProps;
}

export const MultiElementDivider = ({
  icon,
  title,
  isRequired,
  value,
  requiredInfo,
  isEditMode,
  handleClick,
  showInfoIcon,
  showEditIcon,
  isErrorFree,
  infoTooltipText,
  sx,
  dividerSx,
  iconSx,
}: IMultiElementDivider) => {
  const theme = useTheme();
  return (
    <Stack rowGap={2} sx={{ marginLeft: '1%', ...sx }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" spacing={1} alignItems="center">
          {typeof icon === 'string' ? (
            <Iconify
              color={theme.newPalette.grey[30]}
              icon={icon}
              width={theme.spacing(3)}
              height={theme.spacing(3)}
              sx={{ ...iconSx }}
            />
          ) : (
            icon
          )}
          <Typography
            sx={{
              ...theme.newTypography.label.divider.m,
              color: theme.newPalette.grey[30],
            }}
          >
            {title}
            {value && `:`}
          </Typography>
          {title !== 'Change Impacts' && (
            <Typography
              sx={{
                ...theme.newTypography.label.medium.l,
                color: theme.newPalette.grey[30],
              }}
            >
              {value}
            </Typography>
          )}
        </Stack>
        {isRequired && (
          <Typography
            sx={{
              ...theme.newTypography.label.medium.s,
              color:
                !isErrorFree && isEditMode ? theme.newPalette.error[70] : theme.newPalette.grey[30],
            }}
          >
            {requiredInfo || '*Required information'}
          </Typography>
        )}
      </Stack>

      <Divider sx={{ borderColor: theme.newPalette.grey[30], ...dividerSx }} />

      <Stack justifyContent="flex-end" alignItems="flex-end">
        {showInfoIcon && (
          <Tooltip
            title={infoTooltipText}
            placement="top"
            sx={{
              '&:focus-visible': theme.accessibility.focusVisible(undefined, theme.spacing(1)),
            }}
          >
            <IconButton>
              <Iconify
                color={theme.newPalette.grey[60]}
                icon={'mdi:info-circle-outline'}
                width={theme.spacing(2.25)}
                height={theme.spacing(2.25)}
                sx={{ position: 'absolute' }}
              />
            </IconButton>
          </Tooltip>
        )}

        {showEditIcon && !isEditMode ? (
          <Tooltip title={'Edit'} placement="top">
            <IconButton
              onClick={handleClick}
              sx={{
                '&:focus-visible': theme.accessibility.focusVisible(),
              }}
            >
              <EditIcon
                color={isEditMode ? theme.newPalette.blue[60] : theme.newPalette.grey[30]}
              />
            </IconButton>
          </Tooltip>
        ) : (
          <Stack height={theme.spacing(5)} width={theme.spacing(5)} />
        )}
      </Stack>
    </Stack>
  );
};
