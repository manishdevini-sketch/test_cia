// react
import { ReactNode } from 'react';

// mui
import { Box, Stack, Typography, useTheme } from '@mui/material';

// components
import { SelectComponent } from '@/stories/components/Select/Select';
import { Iconify } from 'src/stories/components/Iconify';

// constant
import { Tooltip } from '@/stories/components/Tooltip';

// @types
import { IOption } from 'src/@types/option';

export interface IInsightCardHeader {
  title?: string;
  options?: IOption[];
  tooltipText?: ReactNode;
  tooltipHeader?: ReactNode;
  subBusinessAreaName?: string;
  handleSelectOnSelect?: (value: string[]) => void;
  selectedOptions?: string[];
  isDisabled?: boolean;
  isShowSelect?: boolean;
  isSkeletonLoading?: boolean;
}

export const InsightCardHeader = ({
  title,
  options,
  tooltipText,
  tooltipHeader,
  selectedOptions,
  subBusinessAreaName,
  handleSelectOnSelect,
  isDisabled,
  isShowSelect,
  isSkeletonLoading,
}: IInsightCardHeader) => {
  const theme = useTheme();

  // Styles dependent on theme (using sx prop inside the component)
  const titleStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    ...theme.newTypography.title.h4,
  };

  const subBusinessAreaNameStyle = {
    color: theme.newPalette.texts[20],
    fontSize: theme.newTypography.body.regular.xs.fontSize,
    fontWeight: theme.newTypography.fontWeightRegular,
    lineHeight: theme.newTypography.label.regular.m.lineHeight,
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ width: '100%' }}
    >
      <Stack direction="column" justifyContent="start">
        <Stack direction="row" columnGap={0.5} alignItems="center">
          <Typography sx={titleStyle}>{title}</Typography>
          <Tooltip title={tooltipHeader} description={tooltipText} placement="top" size="medium">
            <Box sx={{ display: 'flex' }}>
              <Iconify
                icon={'material-symbols:help-outline'}
                sx={{
                  color: theme.newPalette.texts[44],
                  height: theme.spacing(2.5),
                  width: theme.spacing(2.5),
                }}
              />
            </Box>
          </Tooltip>
        </Stack>
        <Typography sx={subBusinessAreaNameStyle}>{subBusinessAreaName}</Typography>
      </Stack>
      {isShowSelect && (
        <SelectComponent
          isEditMode
          multiple={false}
          onSelect={handleSelectOnSelect}
          value={selectedOptions || []}
          options={options || []}
          width={160}
          height={48}
          isDisabled={isDisabled}
          onMouseDown={(e) => e.stopPropagation()}
          customWidth={232}
          menuProps={{
            anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
            transformOrigin: { vertical: 'top', horizontal: 'right' },
            position: 'absolute',
          }}
          menuListSxProps={{
            '& .MuiMenuItem-root': {
              fontSize: '14px',
              lineHeight: '23.52px',
              fontFamily: 'Graphik',
              fontWeight: 400,
            },
          }}
        />
      )}
    </Stack>
  );
};
