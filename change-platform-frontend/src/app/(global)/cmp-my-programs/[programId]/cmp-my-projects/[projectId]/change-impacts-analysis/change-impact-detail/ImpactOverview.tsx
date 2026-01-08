'use-client';

// lodash
import lowerCase from 'lodash/lowerCase';
import upperFirst from 'lodash/upperFirst';

// react
import { useState, useEffect } from 'react';

// mui
import {
  Box,
  Grid,
  TextField,
  Typography,
  Stack,
  styled,
  useTheme,
  TextFieldProps,
} from '@mui/material';

// interface
import { GenericChildProps } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/[impactId]/page';

// icons
import { HashIcon } from 'src/icons/detailIcons';

// static
import {
  MAX_CHAR_DETAIL_COUNT,
  MAX_CHAR_TITLE_COUNT,
  headingLabels,
  summaryLabels,
  changeImpactsDetailTitleConfig,
} from 'src/_cmp_static';

// components
import { DetailsTitleSection } from 'src/stories/components/DetailsTitleSection';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';

type StyledTextFieldProps = TextFieldProps & {
  hasError?: boolean;
};

const StyledTextField = styled(
  ({ ...otherProps }: StyledTextFieldProps) => <TextField {...otherProps} />,
  {
    shouldForwardProp: (propName) => propName !== 'hasError',
  }
)(({ theme, hasError }) => ({
  textDecoration: 'none',
  display: 'flex',
  '& .MuiInputBase-input': {
    '&::placeholder': {
      color: theme.newPalette.texts[35],
    },
  },
  '&.MuiTextField-root': {
    border: 'none',
  },
  input: {
    '&::placeholder': {
      color: theme.palette.cmp.bodyRegular,
    },
    '&:-webkit-autofill': {
      WebkitBoxShadow: '0 0 0 1000px white inset',
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 10,
    },
  },
  '& .MuiFormHelperText-root': {
    textAlign: 'right',
    color: hasError ? theme.palette.error[200] : theme.palette.grey[600],
    marginTop: theme.spacing(0.5),
    marginRight: theme.spacing(1.25),
  },
}));

type InputType = 'Title' | 'Detail';

export const ImpactOverview = ({
  changeImpactDetails,
  changeImpactTemporary,
  isAddImpact,
  isEditMode,
  showEditIcon,
  onDividerClick,
  isErrorFree,
  errors,
  onFormChange,
}: GenericChildProps) => {
  const { title: configTitle, subtitle: configSubtitle } = changeImpactsDetailTitleConfig;
  const labelTitle = configTitle.name ?? 'title';
  const [localTitle, setLocalTitle] = useState<string>('');
  const [formData, setFormData] = useState({ name: '', value: '' });

  const [maxCharErrors, setMaxCharErrors] = useState(
    summaryLabels.reduce(
      (acc, label) => {
        // eslint-disable-next-line no-param-reassign
        acc[label] = false;
        return acc;
      },
      { [labelTitle]: false }
    )
  );

  useEffect(() => {
    setLocalTitle(
      isEditMode
        ? changeImpactTemporary[headingLabels[0]] ?? ''
        : changeImpactDetails[headingLabels[0]] ?? ''
    );
  }, [isEditMode, changeImpactTemporary, changeImpactDetails, headingLabels]);

  const handleChange = (e, type: InputType) => {
    const { name, value } = e.target;
    const characterCount = value.length;
    setFormData({ name, value });

    if (name === headingLabels[0]) {
      setLocalTitle(value);
    }

    setMaxCharErrors((prevErrors) => ({
      ...prevErrors,
      [name]: characterCount === (type === 'Title' ? MAX_CHAR_TITLE_COUNT : MAX_CHAR_DETAIL_COUNT),
    }));
  };

  const checkInputBoxActive = () => {
    onFormChange?.(formData);
  };

  const theme = useTheme();
  return (
    <Stack direction={'column'} spacing={17.25}>
      <Box>
        <DetailsTitleSection
          title={localTitle}
          showSubtitle={false}
          subtitle={
            isEditMode
              ? changeImpactTemporary[headingLabels[1]]
              : changeImpactDetails[headingLabels[1]]
          }
          placeholderTitle={configTitle}
          placeholderSubTitle={configSubtitle}
          isEditMode={isEditMode}
          isAddMode={isAddImpact}
          hasError={!!errors?.[headingLabels[0]]}
          errorText={errors?.[headingLabels[0]] ?? undefined}
          showTitleErrorMessage={maxCharErrors[labelTitle] || !!errors?.[headingLabels[0]]}
          titleErrorText={
            maxCharErrors[labelTitle]
              ? `You have reached the character limit ${MAX_CHAR_TITLE_COUNT}/${MAX_CHAR_TITLE_COUNT}`
              : errors?.[headingLabels[0]]
          }
          onChange={(e) => handleChange(e, 'Title')}
          activeMode={checkInputBoxActive}
          showEditIcon={showEditIcon && !isAddImpact}
          onIconClick={onDividerClick}
          maxCharTitleLimit={MAX_CHAR_TITLE_COUNT}
          maxRows={2}
          errors={errors}
        />
      </Box>

      <DetailsDetailsSection
        icon={<HashIcon />}
        title="Impact ID"
        value={changeImpactDetails.changeimpactId ?? undefined}
        isRequired={showEditIcon && (isEditMode || isAddImpact)}
        isEditMode={isEditMode}
        handleClick={onDividerClick}
        showInfoIcon={false}
        showEditIcon={showEditIcon && !isAddImpact}
        isErrorFree={isErrorFree}
        stackProps={{
          rowGap: theme.spacing(3),
        }}
      >
        <Grid container spacing={{ xl: 15, lg: 12.5, md: 12.5 }} justifyContent={'space-between'}>
          {summaryLabels.map((label) => (
            <Grid item xs={2} sm={4} md={4} key={label}>
              <Stack spacing={2}>
                <Typography
                  variant="editableSectionTitle"
                  sx={{ color: theme.newPalette.neutrals[20] }}
                >
                  {upperFirst(lowerCase(label))}
                  {'*'}
                </Typography>
                {isEditMode ? (
                  <Box sx={{ maxHeight: 250 }}>
                    <StyledTextField
                      name={label}
                      multiline
                      fullWidth
                      defaultValue={changeImpactTemporary[label]}
                      placeholder="Enter description here"
                      onChange={(e) => handleChange(e, 'Detail')}
                      onFocus={() => checkInputBoxActive()}
                      onBlur={() => checkInputBoxActive()}
                      className={errors?.[label] ? 'Mui-error' : undefined}
                      hasError={!!errors?.[label]}
                      helperText={
                        maxCharErrors[label]
                          ? `You have reached the character limit ${MAX_CHAR_DETAIL_COUNT}/${MAX_CHAR_DETAIL_COUNT}`
                          : errors?.[label]
                            ? errors[label]
                            : `Character limit ${changeImpactTemporary[label]?.length || 0}/${MAX_CHAR_DETAIL_COUNT}`
                      }
                      inputProps={{
                        maxLength: MAX_CHAR_DETAIL_COUNT,
                        style: {
                          height: theme.spacing(32.5),
                          maxHeight: theme.spacing(32.5),
                          overflow: 'hidden',
                          ...theme.typography.surfaceTextLarge,
                          fontWeight: theme.typography.fontWeightRegular,
                          paddingRight: theme.spacing(2),
                        },
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: theme.spacing(0.5),
                          border: errors?.[label]
                            ? `1px solid ${theme.palette.error.main} !important`
                            : 'none',
                          '& fieldset': {
                            border: `1px solid ${theme.palette.cmp.strokeLow}`,
                          },
                          '&:hover fieldset': {
                            borderColor: theme.palette.grey[875],
                          },
                          '&.Mui-focused fieldset': {
                            border: `2px solid ${theme.newPalette.blue[50]} !important`,
                          },
                          '& .MuiOutlinedInput-input': {
                            overflowY: 'auto !important ',
                          },
                        },
                        '& .MuiInputBase-root': {
                          background:
                            changeImpactTemporary[label] || !isErrorFree
                              ? theme.palette.common.white
                              : theme.palette.grey[1150],
                          borderRadius: theme.spacing(1),
                          height: 'auto',
                          '& fieldset': {
                            borderColor:
                              !isErrorFree && !changeImpactTemporary[label]
                                ? theme.palette.grey[875]
                                : theme.palette.common.white,
                          },
                          paddingRight: '0',
                        },
                      }}
                    />
                  </Box>
                ) : (
                  <Typography
                    variant="editableSectionDescription"
                    sx={{
                      color: theme.palette.grey[450],
                    }}
                    style={{ maxWidth: theme.spacing(40), wordWrap: 'break-word' }}
                  >
                    {changeImpactDetails?.[label]}
                  </Typography>
                )}
              </Stack>
            </Grid>
          ))}
        </Grid>
      </DetailsDetailsSection>
    </Stack>
  );
};
