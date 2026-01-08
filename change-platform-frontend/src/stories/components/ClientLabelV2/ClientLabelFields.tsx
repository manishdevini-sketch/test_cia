import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  MenuItem,
  Select,
  TextField,
  useTheme,
  Stack,
  Tooltip,
  useMediaQuery,
} from '@mui/material';
import vaTypography from 'src/theme/vaTypography';
import InputField from 'src/stories/components/InputField/InputField';
import { SelectComponent } from 'src/stories/components/Select/Select';
import { ErrorsInterface } from 'src/utils/validate';

interface SelectedValues {
  [key: string]: string;
}
interface ClientLabel {
  level01: string;
  level02: string;
  level03: string;
  level04: string;
  location1: string;
  location2: string;
  location3: string;
  processLevel1: string;
  processLevel2: string;
  processLevel3: string;
}
interface CustomOption {
  label: string;
  labelId: string;
  placeholder: string;
}
interface clientFields {
  label: string;
  options: string[];
  labelId: string;
  customOptions: CustomOption[];
}
interface ClientLabelFieldProps {
  clientField: clientFields[];
  onFormChange: (data: Record<string, string>, flag: boolean) => void;
  zoderror?: ErrorsInterface;
  locationFields: clientFields[];
  locationLevel1Options: string[];
  locationLevel2Options: string[];
  locationLevel3Options: string[];
  clientLabelList: ClientLabel;
  triggerResetFlag: boolean;
  defaultLocation2: Record<string, string[]>;
  defaultLocation3: Record<string, string[]>;
  onLocationChange?: (labelId: string, value: string) => void;
  selectedLocation2?: string;
  selectedLocation1: string;
  categoryId?: string;
}

interface IOption {
  id: string;
  label: string;
  value: string;
  name: string;
}
interface Field {
  labelId: string;
  options: string[];
  customOptions?: { labelId: string }[];
}

interface CategorizedLabels {
  locations: string[];
  level: string[];
  processLevel: string[];
}

export const ClientLabelField = ({
  clientField,
  onFormChange,
  zoderror,
  locationFields,
  locationLevel1Options,
  locationLevel2Options,
  locationLevel3Options,
  clientLabelList,
  triggerResetFlag,
  defaultLocation2,
  defaultLocation3,
  onLocationChange,
  selectedLocation2,
  selectedLocation1,
  categoryId,
}: ClientLabelFieldProps) => {
  const theme = useTheme();

  // AUTO-POPULATATION STARTS
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [selectedValues, setSelectedValues] = useState<SelectedValues>({});
  const inputRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null);

  // Initialize categorized labels
  const categorizedLabels: CategorizedLabels = {
    locations: [],
    level: [],
    processLevel: [],
  };

  const appendDefaultIfNeeded = (label: string): string => {
    const defaultLevels = ['Location level 1', 'Location level 2', 'Location level 3'];
    if (defaultLevels.includes(label)) {
      return `${label} (default)`;
    }
    return label;
  };

  // Populate categorized labels based on clientLabelList
  Object.entries(clientLabelList).forEach(([key, label]) => {
    if (key.includes('location')) {
      categorizedLabels.locations.push(label);
    } else if (key.includes('level')) {
      categorizedLabels.level.push(label);
    } else if (key.includes('processLevel')) {
      categorizedLabels.processLevel.push(label);
    }
  });

  const fetchSelectedValue = (field: Field): string => {
    const { options, labelId } = field;
    let result = '';

    if (labelId === 'processLevel' || labelId === 'level') {
      result =
        options.find((option) => {
          const newOption = option.split(' / ').map((item) => item.replace('(default)', '').trim());
          if (labelId === 'level') {
            const categorizedSlice = categorizedLabels[labelId].slice(0, 3);
            const isMatch =
              categorizedSlice.length === newOption.length &&
              categorizedSlice.every((item, index) => item === newOption[index]);
            if (isMatch && categorizedLabels[labelId][3]?.trim() === 'Organization level 4') {
              return true;
            }
            if (isMatch) {
              return true;
            }
          } else {
            const isMatch = categorizedLabels[labelId].every(
              (item, index) => item === newOption[index]
            );
            if (isMatch) {
              return true;
            }
          }
          return false;
        }) || options[options.length - 1];
    } else if (categorizedLabels.locations) {
      const locationLevels = [
        'Location level 1',
        'Location level 2',
        'Location level 3',
        'Market',
        'Market unit',
        'Region',
        'Country',
        'State',
        'City',
        'Site',
      ];

      const labelList = clientLabelList[labelId];
      if (labelList && locationLevels.includes(labelList)) {
        result = appendDefaultIfNeeded(labelList);
        if (result !== 'Custom' && onLocationChange) {
          onLocationChange(labelId, result);
        }
      } else {
        result = options[options.length - 1];
      }
    }
    return result;
  };

  const createDefaultState = () => {
    const defaultValues: SelectedValues = {};
    clientField.forEach((field) => {
      const selectedOption = fetchSelectedValue(field);
      if (selectedOption) {
        defaultValues[field.labelId] = selectedOption;
      }
    });
    return defaultValues;
  };

  // Fetch custom options and set default values
  const fetchCustomOption = () => {
    const defaultValues: Record<string, string> = {};

    clientField.forEach((field) => {
      const { customOptions = [], labelId } = field;
      const labelValues = categorizedLabels[labelId] || clientLabelList[labelId];
      customOptions.forEach((cOption, index) => {
        if (Array.isArray(labelValues) && labelValues.length > 0) {
          const labelValue = labelValues[index];
          if (labelValue) {
            defaultValues[cOption.labelId] = labelValue;
          }
        } else {
          defaultValues[cOption.labelId] = labelValues;
        }
      });
    });
    return defaultValues;
  };

  const populateDefaultState = () => {
    const defaultState = createDefaultState();
    const defaultCustom = fetchCustomOption();
    setCustomValues(defaultCustom);
    setSelectedValues(defaultState);
    onFormChange({ ...defaultState, ...defaultCustom }, true);
  };

  useEffect(() => {
    populateDefaultState();
  }, [clientLabelList]);
  // AUTO-POPULATATION ENDS

  // RESET STARTS
  useEffect(() => {
    if (triggerResetFlag) {
      populateDefaultState();
    }
  }, [triggerResetFlag]);
  // RESET ENDS

  const convertToIOption = (options: string[]): IOption[] =>
    options.map((option, index) => ({
      id: `${option}-${index}`,
      label: option,
      value: option,
      name: option || 'Custom',
    }));
  const handleSelectChange = (labelId: string, value: string) => {
    const updatedValues = { ...selectedValues, [labelId]: value };

    if (onLocationChange) {
      onLocationChange(labelId, value);

      if (labelId === 'location1') {
        if (value === 'Custom') {
          updatedValues.location2 = 'Custom';
          updatedValues.location3 = 'Custom';
        } else {
          updatedValues.location2 = '';
          updatedValues.location3 = '';
        }
      } else if (labelId === 'location2') {
        if (value === 'Custom') {
          updatedValues.location3 = 'Custom';
        } else {
          updatedValues.location3 = '';
        }
      }
    }

    if (value === 'Custom') {
      const customFields: { [key: string]: string } = Object.keys(customValues).reduce(
        (acc, key) => {
          if (
            !customValues[key] ||
            !clientLabelList[labelId] ||
            clientLabelList[labelId] == customValues[key]
          ) {
            acc[key] = '';
          }
          return acc;
        },
        {} as { [key: string]: string }
      );
      setSelectedValues(updatedValues);
      setCustomValues(customFields);
      onFormChange({ ...updatedValues, ...customFields }, false);
    } else {
      setSelectedValues(updatedValues);
      onFormChange(updatedValues, false);
    }
  };

  const getOptions = (field: clientFields, selectedValue): IOption[] => {
    if (field.labelId === 'location1') {
      return convertToIOption(locationLevel1Options || []);
    }
    if (field.labelId === 'location2') {
      if (!defaultLocation2[selectedLocation1]) {
        return convertToIOption(locationLevel2Options || []);
      }
      const newLocation2Options = [...defaultLocation2[selectedLocation1], 'Custom'];
      return convertToIOption(newLocation2Options || []);
    }

    if (field.labelId === 'location3') {
      if (selectedLocation2) {
        if (!defaultLocation3[selectedLocation2]) {
          return convertToIOption(locationLevel3Options || []);
        }
        const newLocation3Options = [...defaultLocation3[selectedLocation2], 'Custom'];
        return convertToIOption(newLocation3Options || []);
      }
    }
    return convertToIOption(field.options || []);
  };

  const handleCustomInputChange = (labelId: string, value: string) => {
    const updatedCustomValues = { ...customValues, [labelId]: value };
    setCustomValues(updatedCustomValues);
    onFormChange({ ...selectedValues, ...updatedCustomValues }, false);
  };

  const handleScroll = () => {
    // Close tooltip on scroll
    if (openTooltipId !== null) {
      setOpenTooltipId(null);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [openTooltipId]);

  return (
    <Box>
      {clientField.map((field, index) => (
        <Box
          key={triggerResetFlag ? `resetting-${index}` : `subheading-${index}`}
          mb={theme.spacing(3)}
        >
          {/* Grid Layout for Subheading and Select */}
          {(selectedLocation1 === 'Custom' &&
            (field.labelId === 'location2' || field.labelId === 'location3')) ||
            (selectedLocation2 === 'Custom' && field.labelId === 'location3') ? null : (
            <Box
              gap={{
                xl: theme.spacing(30),
                lg: theme.spacing(30),
                md: theme.spacing(18),
              }}
              sx={{
                display: 'grid',
                gridTemplateColumns: `${theme.spacing(24.375)} auto`,
                alignItems: 'center',
                padding: theme.spacing(3, 0, 2, 0),
                width: '100%',
                maxWidth: theme.spacing(127.25),
              }}
            >
              {/* Subheading on Left */}
              <Typography
                sx={{
                  width: theme.spacing(36),
                  height: theme.spacing(5),
                  fontFamily: vaTypography.fontFamily,
                  fontWeight: vaTypography.fontWeightMedium,
                  fontSize: theme.spacing(1.75),
                  padding: theme.spacing(1, 3),
                  lineHeight: '128%',
                }}
              >
                {field.label}
              </Typography>

              <Box>
                <SelectComponent
                  options={getOptions(field, selectedValues[field.labelId])}
                  width={parseInt(theme.spacing(40), 10)}
                  height={parseInt(theme.spacing(6), 10)}
                  multiple={false}
                  isDisabled={false}
                  statusMode={false}
                  isEditMode
                  hasError={!!zoderror?.[field.labelId]}
                  errorMessage={zoderror?.[field.labelId] ?? undefined}
                  value={[
                    getOptions(field, selectedValues[field.labelId]).some(
                      (i) => i.value === selectedValues[field.labelId]
                    )
                      ? selectedValues[field.labelId]
                      : '',
                  ]}
                  onSelect={(selectedValue) => handleSelectChange(field.labelId, selectedValue[0])}
                  menuListSxProps={{
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  }}
                  selectSxProps={{
                    width: theme.spacing(40),
                    height: 'auto',
                    gap: theme.spacing(1),
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    borderRadius: theme.spacing(0.5),
                    overflow: 'none',
                  }}
                  scrollSxProps={{ overflow: 'none' }}
                  enableTooltip
                />
              </Box>
            </Box>
          )}

          {selectedValues[field.labelId] === 'Custom' &&
            field.customOptions?.length > 0 &&
            field.customOptions.map((customsoption, optionIndex) => (
              <Box
                key={`custom-options-${optionIndex}`}
                mt={theme.spacing(1)}
                gap={{
                  xl: theme.spacing(30),
                  lg: theme.spacing(30),
                  md: theme.spacing(18),
                }}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: `${theme.spacing(24.375)} auto`,
                  alignItems: 'center',
                  marginTop: theme.spacing(2),
                }}
              >
                <Box>
                  {categoryId === 'location' &&
                    ((selectedLocation1 === 'Custom' &&
                      (field.labelId === 'location2' || field.labelId === 'location3')) ||
                      (selectedLocation2 === 'Custom' && field.labelId === 'location3')) && (
                      <Typography
                        sx={{
                          width: theme.spacing(36),
                          height: theme.spacing(5),
                          fontFamily: vaTypography.fontFamily,
                          fontWeight: vaTypography.fontWeightMedium,
                          fontSize: theme.spacing(1.75),
                          padding: theme.spacing(1, 3),
                          lineHeight: '128%',
                        }}
                      >
                        {field.label}
                      </Typography>
                    )}
                </Box>
                <Tooltip
                  title={customValues[customsoption.labelId] || ''}
                  placement="top"
                  open={
                    Boolean(
                      customValues[customsoption.labelId] &&
                      customValues[customsoption.labelId].length > 45 &&
                      customValues[customsoption.labelId].length <= 50
                    )
                  }
                  onOpen={() => setOpenTooltipId(customsoption.labelId)}
                  onClose={() => setOpenTooltipId(null)}
                  arrow
                  PopperProps={{
                    sx: {
                      '&[data-popper-reference-hidden]': {
                        visibility: 'hidden',
                        'pointer-events': 'none',
                      },
                    },
                    modifiers: [
                      {
                        name: 'offset',
                        options: {
                          offset: [0, categoryId === 'location' ? -18 : -34],
                        },
                      },
                    ],
                  }}
                  componentsProps={{
                    tooltip: {
                      sx: {
                        position: 'relative',
                        left: isXLUp ? '-55px' : '55px',
                        backgroundColor: '#4B4950',
                        borderRadius: '4px',
                        fontWeight: 500,
                        fontFamily: 'Graphik',
                        maxWidth: '530px',
                        fontSize: '12px',
                      },
                    },
                  }}
                  disableHoverListener={
                    !(
                      customValues[customsoption.labelId] &&
                      customValues[customsoption.labelId].length > 45
                    )
                  }
                  disableFocusListener
                  disableTouchListener
                >
                  <Box
                    ref={(el: HTMLDivElement | null) => {
                      inputRefs.current[customsoption.labelId] = el;
                    }}
                  >
                    {categoryId !== 'location' && (
                      <Typography
                        sx={{
                          width: theme.spacing(40), // 320px / 8
                          height: theme.spacing(3), // 16px / 8
                          borderRadius: theme.spacing(0.5),
                          marginBottom: theme.spacing(-1),
                          padding: theme.spacing(0, 1.5),
                          fontFamily: theme.newTypography.fontFamilySecondary,
                          fontSize: theme.newTypography.label.regular.s.fontSize,
                          fontWeight: theme.newTypography.fontWeightMedium,
                          lineHeight: '130%',
                        }}
                      >
                        {customsoption.label}
                      </Typography>
                    )}

                    <InputField
                      key={customsoption.labelId}
                      name={customsoption.label}
                      label=""
                      placeholder={customsoption.placeholder}
                      value={customValues[customsoption.labelId] || ''}
                      isRequired={false}
                      onChange={(e) =>
                        handleCustomInputChange(customsoption.labelId, e.target.value)
                      }
                      isEditMode
                      width={theme.spacing(40)}
                      fontSize={14}
                      characterLimit={50}
                      hasError={!!zoderror?.[customsoption.labelId]}
                      errorMessage={zoderror?.[customsoption.labelId] ?? undefined}
                      charLimitSx={{
                        color: theme.newPalette.neutrals[70],
                        fontSize: theme.spacing(1.25),
                        padding: theme.spacing(1),
                        marginTop: zoderror?.[customsoption.labelId]
                          ? theme.spacing(-4.5)
                          : theme.spacing(-0.5),
                      }}
                      errorIconSx={{
                        top: theme.spacing(2),
                        right: theme.spacing(1.25),
                      }}
                      sx={{
                        borderWidth: '2px !important',
                        paddingLeft: '5px',
                        '& .MuiOutlinedInput-root': {
                          height: theme.spacing(6),
                          '& fieldset': {
                            borderColor: '#98959D', // Default border color
                            padding: theme.spacing(0.5),
                            width: theme.spacing(40),
                            height: theme.spacing(6.5),
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: theme.newPalette.blue[50],
                            fontSize: theme.spacing(8),
                          },
                        },
                        '& .MuiFormHelperText-root': {
                          textAlign: 'right',
                          marginTop: theme.spacing(3.75),
                        },
                      }}
                    />
                  </Box>
                </Tooltip>
              </Box>
            ))}
        </Box>
      ))}
    </Box>
  );
};
