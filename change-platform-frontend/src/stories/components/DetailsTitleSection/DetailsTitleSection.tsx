/* eslint-disable react/jsx-no-duplicate-props */

'use client';

// react
import React, { ChangeEvent, useState, useEffect } from 'react';

// mui
import {
  Grid,
  SxProps,
  TextField,
  Stack,
  useTheme,
  styled,
  TypographyProps,
  Tooltip,
  IconButton,
} from '@mui/material';

// icons
import EditIcon from 'src/icons/editIcon';

// utils
import { ErrorsInterface } from 'src/utils/validate';

interface ITypographyProps extends TypographyProps {
  error: boolean;
  selected: boolean;
  isEditMode: boolean;
}
export interface IDetailsTitle {
  id: string;
  name: string;
  placeholder: string;
  isRequired: boolean;
}

export const StyledTextField = styled(TextField, {
  shouldForwardProp: (propName) => propName !== 'isEditMode',
})(({ error, selected, isEditMode }: ITypographyProps) => {
  const theme = useTheme();
  return {
    width: '760px',
    borderRadius: '8px',
    '& .MuiInputBase-input': {
      paddingLeft: theme.spacing(0),
      letterSpacing: '0px',
      textAlign: 'left',
      cursor: 'pointer',
    },
    '& .MuiOutlinedInput-root': {
      padding: theme.spacing(1),
      borderRadius: '8px',
      '& fieldset': {
        borderColor:
          selected && isEditMode ? theme.newPalette.grey[70] : theme.newPalette.common.white,
      },
      '&:hover fieldset': {
        border: `1px solid ${selected && isEditMode ? theme.newPalette.grey[70] : theme.newPalette.common.white}`, // Retain border color on hover
      },
      '&.Mui-focused fieldset': {
        border: `2px solid ${theme.newPalette.blue[50]}`,
      },
      '&.Mui-error fieldset': {
        border: `1px solid ${error ? theme.newPalette.error[50] : theme.newPalette.common.white}`,
        background: 'none',
      },
    },
  };
});

interface IDetailsTitleSectionProps {
  name?: string;
  isEditMode?: boolean;
  isAddMode?: boolean;
  hasError?: boolean;
  onIconClick?: () => void;
  sx?: SxProps;
  placeholderTitle?: IDetailsTitle;
  placeholderSubTitle?: IDetailsTitle;
  title?: string;
  subtitle?: string;
  showSubtitle?: boolean;
  showEditIcon?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  errorText?: string;
  titleErrorText?: string;
  subtitleErrorText?: string;
  maxCharTitleLimit?: number;
  maxCharSubtitleLimit?: number;
  showTitleErrorMessage?: boolean;
  showSubtitleErrorMessage?: boolean;
  maxRows?: number;
  errors?: ErrorsInterface;
  activeMode?: () => void;
}

export const DetailsTitleSection = ({
  name,
  isEditMode,
  isAddMode,
  hasError,
  onIconClick,
  sx,
  placeholderTitle,
  placeholderSubTitle,
  title = '',
  showSubtitle = true,
  subtitle = '',
  showEditIcon,
  onChange,
  errorText,
  maxCharTitleLimit,
  maxCharSubtitleLimit,
  showTitleErrorMessage = false,
  showSubtitleErrorMessage = false,
  titleErrorText,
  subtitleErrorText,
  maxRows,
  errors,
  activeMode,
  ...props
}: IDetailsTitleSectionProps) => {
  const theme = useTheme();
  const [isActive, setIsActive] = useState(false);

  let titleHelperText;

  if (isEditMode && !errors?.title) {
    titleHelperText = `Character limit ${title.length}/${maxCharTitleLimit}`;
  } else if (errors) {
    titleHelperText = errors?.title;
  } else {
    titleHelperText = null;
  }

  let subtitleHelperText;

  if (isEditMode && !errors?.subtitle) {
    subtitleHelperText = `Character limit ${subtitle.length}/${maxCharSubtitleLimit}`;
  } else if (errors) {
    subtitleHelperText = errors?.subtitle;
  } else {
    subtitleHelperText = null;
  }

  useEffect(() => {
    activeMode && activeMode();
  }, [isActive]);

  return (
    <Grid container sx={sx} {...props}>
      <Stack direction="column" alignItems="flex-end">
        <Stack direction="row" paddingTop={theme.spacing(2)}>
          {showEditIcon && !isEditMode ? (
            <Tooltip title={'Edit'} placement="top">
              <IconButton
                onClick={onIconClick}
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
        <Stack direction="row" mt={1}>
          <StyledTextField
            name={placeholderTitle?.name ?? 'title'}
            error={!!errors?.title}
            helperText={titleHelperText}
            size="small"
            placeholder={`${placeholderTitle?.placeholder}`}
            value={title}
            onChange={(e) => onChange && onChange(e)}
            isEditMode={isEditMode as boolean}
            fullWidth
            multiline
            maxRows={maxRows}
            onSelect={onChange}
            onFocus={() => setIsActive(true)}
            onBlur={() => setIsActive(false)}
            sx={{
              '& .MuiInputBase-root': {
                background:
                  isAddMode && title === '' && !hasError ? theme.newPalette.blue[96] : null,
              },
              '& .MuiInputBase-input': {
                WebkitLineClamp: isEditMode ? 'none' : 2,
                WebkitBoxOrient: 'vertical',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                display: '-webkit-box',
              },
            }}
            InputProps={{
              style: {
                ...theme.newTypography.title.h2,
                textAlign: 'left',
                pointerEvents: isEditMode || isAddMode ? 'auto' : 'none',
              },
            }}
            inputProps={{
              maxLength: maxCharTitleLimit,
            }}
            selected={title?.length !== 0}
            FormHelperTextProps={{
              style: {
                justifyContent: 'flex-end',
                display: 'flex',
                marginTop: 0,
                color: hasError ? theme.newPalette.error[50] : undefined,
              },
            }}
          />
        </Stack>
        {showSubtitle ? (
          <StyledTextField
            name={placeholderSubTitle?.name ?? 'subtitle'}
            error={!!errors?.subtitle}
            helperText={subtitleHelperText}
            size="small"
            placeholder={`${placeholderSubTitle?.placeholder}${
              placeholderSubTitle?.isRequired && '*'
            }`}
            value={subtitle}
            onChange={(e) => onChange && onChange(e)}
            onSelect={onChange}
            multiline
            minRows={3}
            fullWidth
            isEditMode={isEditMode as boolean}
            sx={{
              '& .MuiInputBase-root': {
                display: 'block',
                width: '100%',
                background:
                  isAddMode && title === '' && !hasError ? theme.newPalette.blue[96] : null,
              },
              '& .MuiInputBase-input': {
                height: 'fit-content',
              },
            }}
            InputProps={{
              style: {
                ...theme.newTypography.title.h3,
                textAlign: 'left',
                pointerEvents: isEditMode || isAddMode ? 'auto' : 'none',
              },
            }}
            selected={subtitle.length !== 0}
            FormHelperTextProps={{
              style: {
                justifyContent: 'flex-end',
                display: 'flex',
                marginTop: 0,
              },
            }}
            inputProps={{
              maxLength: maxCharSubtitleLimit,
            }}
          />
        ) : null}
      </Stack>
    </Grid>
  );
};
