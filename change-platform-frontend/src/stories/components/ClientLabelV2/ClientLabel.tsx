'use client';

import { Box, Stack, Typography, useTheme, Grid } from '@mui/material';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import { useState, SetStateAction, Dispatch, useEffect } from 'react';
import { ClientLabelType } from 'src/@types/client-label';
import { CustomDivider } from 'src/stories/components/CustomDivider';
import { OutlinedButton, FilledButton } from 'src/stories/components/Button';
import { ClientLabelField } from 'src/stories/components/ClientLabelV2/ClientLabelFields';
import { ZodError } from 'zod';
import vaTypography from 'src/theme/vaTypography';

import { getDynamicValidationSchema } from 'src/validator/forms/clientLabelFormValidation';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsDirty } from 'src/redux/slices/common';

export interface ErrorsInterface {
  [key: string]: string;
}

export interface IClientLabel {
  setSuccessMsgClient: Dispatch<SetStateAction<boolean>>;
  setErrorMsgClient: Dispatch<SetStateAction<boolean>>;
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
interface CategoryLabel {
  id: string;
  category: string;
  categoryTitle: string;
  clientFields: clientFields[];
}
interface clientLabelDataType {
  Location1?: string;
  Location2?: string;
  Location3?: string;
  Level01?: string;
  Level02?: string;
  Level03?: string;
  Level04?: string;
  ProcessLevel1?: string;
  ProcessLevel2?: string;
  ProcessLevel3?: string;
}
interface ValidationDataList {
  location1: string;
  location2: string;
  location3: string;
  customLocationLevel1: string;
  customLocationLevel2: string;
  customLocationLevel3: string;
}
const CLIENTLABELDATA = {
  heading: 'Customize',
  saveBtnText: 'Save',
  resetBtnText: 'Reset',
  resetLoadingBtnText: 'Resetting...',
  saveLoadBtnText: 'Saving...',
};

export const ClientLabel = ({ setSuccessMsgClient, setErrorMsgClient }: IClientLabel) => {
  const theme = useTheme();

  // errors
  const [errors, setErrors] = useState<ErrorsInterface>({});
  const [triggerReset, setTriggerReset] = useState<boolean>(false);
  const [loaderSave, setLoaderSave] = useState<boolean>(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [initialFormData, setInitialFormData] = useState<Record<string, string>>({});

  const { isDirty } = useSelector((state: TRootState) => state.common);
  const dispatch = useDispatch();

  const { clientLabel, mutateClientLabel, updateClientLabel } = useClientLabel();

  // Check if form is dirty
  useEffect(() => {
    const isFormDirty = JSON.stringify(formData) !== JSON.stringify(initialFormData);
    dispatch(setIsDirty(isFormDirty));
  }, [formData, initialFormData]);

  const [selectedLocationLevel1, setSelectedLocationLevel1] = useState<string>(
    'Location level 1 (default)'
  );
  const [selectedLocationLevel2, setSelectedLocationLevel2] = useState<string>(
    'Location level 2 (default)'
  );

  const LocationLevel1 = [
    'Location level 1 (default)',
    'Market',
    'Region',
    'Country',
    'State',
    'City',
  ];

  const LocationLevel2 = {
    Market: ['Market unit', 'Country'],
    Region: ['Country', 'City'],
    Country: ['State', 'City'],
    State: ['City'],
    City: ['Site'],
    Custom: [],
  };

  const LocationLevel3 = {
    Market: ['Country', 'State', 'City'],
    Region: ['State', 'City'],
    Country: ['State', 'City'],
    State: ['City'],
    City: ['Site'],
    Custom: [],
  };

  const getLocationLevel2Options = (): string[] => {
    if (selectedLocationLevel1 === 'Location level 1 (default)') {
      return ['Location level 2 (default)'];
    }
    return [...(LocationLevel2[selectedLocationLevel1] || [])];
  };

  const getLocationLevel3Options = (): string[] => {
    if (selectedLocationLevel1 === 'Location level 1 (default)') {
      return ['Location level 3 (default)'];
    }
    const location3List = [...(LocationLevel3[selectedLocationLevel1] || [])];
    const filteredItems = location3List.filter((item) => !item.includes(selectedLocationLevel2));

    return filteredItems;
  };

  const categorizedLabels: CategoryLabel[] = [
    {
      id: 'organization',
      category: 'Organization hierarchy*',
      categoryTitle:
        'Set up your organization hierarchy by selecting from the available options or creating your own. These labels will be used to define the groups affected by change programs and projects for analysis and insights.',
      clientFields: [
        {
          label: 'Organization levels 1 to 3*',
          labelId: 'level',
          options: [
            'Organization level 1 / Organization level 2 / Organization level 3 (default)',
            'Organization / Business area / Sub-business area',
            'Custom',
          ],
          customOptions: [
            {
              label: 'Organization level 1*',
              labelId: 'level01',
              placeholder: 'Add an organization level 1',
            },
            {
              label: 'Organization level 2*',
              labelId: 'level02',
              placeholder: 'Add an organization level 2',
            },
            {
              label: 'Organization level 3*',
              labelId: 'level03',
              placeholder: 'Add an organization level 3',
            },
          ],
        },
      ],
    },
    {
      id: 'location',
      category: 'Location hierarchy*',
      categoryTitle:
        'Set up your location hierarchy by selecting from the available options or creating your own. These labels will be used to define the groups affected by change programs and projects for analysis and insights. You can define all three levels, but only Location level 1 is required.',
      clientFields: [
        {
          label: 'Location level 1*',
          labelId: 'location1',
          options: [...LocationLevel1, 'Custom'], // Add 'Custom' option here,
          customOptions: [
            {
              label: 'Location level 1*',
              labelId: 'customLocationLevel1',
              placeholder: 'Add a location level 1',
            },
          ],
        },
        {
          label: 'Location level 2',
          labelId: 'location2',
          options: [...getLocationLevel2Options(), 'Custom'], // Call the function and append "Custom"
          customOptions: [
            {
              label: 'Location level 2',
              labelId: 'customLocationLevel2',
              placeholder: 'Add a location level 2',
            },
          ],
        },
        {
          label: 'Location level 3',
          labelId: 'location3',
          options: [...getLocationLevel3Options(), 'Custom'], // Call the function and append "Custom"
          customOptions: [
            {
              label: 'Location level 3',
              labelId: 'customLocationLevel3',
              placeholder: 'Add a location level 3',
            },
          ],
        },
      ],
    },
    {
      id: 'business',
      category: 'Business process hierarchy*',
      categoryTitle:
        'Set up your business process hierarchy by selecting from the available options or creating your own. These labels will be used to define the groups affected by change programs and projects for analysis and insights.',
      clientFields: [
        {
          label: 'Business process levels 1 to 3*',
          labelId: 'processLevel',
          options: [
            'Business process level 1 / Business process level 2 / Business process level 3 (default)',
            'Process / Sub-process / Activity',
            'Custom',
          ],
          customOptions: [
            {
              label: 'Business process level 1*',
              labelId: 'processLevel1',
              placeholder: 'Add a business process level 1',
            },
            {
              label: 'Business process level 2*',
              labelId: 'processLevel2',
              placeholder: 'Add a business process level 2',
            },
            {
              label: 'Business process level 3*',
              labelId: 'processLevel3',
              placeholder: 'Add a business process level 3',
            },
          ],
        },
      ],
    },
  ];

  const validateFormData = (formDataList) => {
    const dynamicSchema = getDynamicValidationSchema(formDataList);
    dynamicSchema.parse(formDataList);
  };

  const validateLocationFieldAsUnique = (formDataList: ValidationDataList) => {
    const isValueUnique = (value: string, existingValues: string[]): boolean =>
      existingValues.some((existing) => existing.trim() === value.trim());

    const checkLocationValidation = (
      locationKey: keyof ValidationDataList,
      customLocationKey: keyof ValidationDataList,
      fieldErrors: ErrorsInterface
    ) => {
      const isCustomLocation = formDataList[locationKey] === 'Custom';

      const allLocations = ['location1', 'location2', 'location3'] as const;
      const allCustomLocations = [
        'customLocationLevel1',
        'customLocationLevel2',
        'customLocationLevel3',
      ] as const;

      const currentValue = isCustomLocation
        ? formDataList[customLocationKey]
        : formDataList[locationKey];

      const comparisonValues = isCustomLocation
        ? allCustomLocations
            .filter((key) => key !== customLocationKey)
            .map((key) => formDataList[key])
        : allLocations.filter((key) => key !== locationKey).map((key) => formDataList[key]);

      const checkValue = isValueUnique(currentValue, comparisonValues);

      if (checkValue) {
        fieldErrors[isCustomLocation ? customLocationKey : locationKey] =
          'A location level with this name already exists';
      }
    };

    const fieldErrors: ErrorsInterface = {};
    checkLocationValidation('location1', 'customLocationLevel1', fieldErrors);
    checkLocationValidation('location2', 'customLocationLevel2', fieldErrors);
    checkLocationValidation('location3', 'customLocationLevel3', fieldErrors);
    return fieldErrors;
  };
  const replactDefault = (item) => item?.replace('(default)', '').trim();

  const populateFormData = (formDataList) => {
    const resultAdjustedFormData: clientLabelDataType = {}; // Initialize as an object
    const businessLevels = [
      'Business process level 1 / Business process level 2 / Business process level 3 (default)',
      'Process / Sub-process / Activity',
    ];

    const organizationlevels = [
      'Organization level 1 / Organization level 2 / Organization level 3 (default)',
      'Organization / Business area / Sub-business area',
    ];

    if (businessLevels.includes(formDataList.processLevel)) {
      if (formDataList.processLevel === businessLevels[0]) {
        resultAdjustedFormData.ProcessLevel1 = 'Business process level 1';
        resultAdjustedFormData.ProcessLevel2 = 'Business process level 2';
        resultAdjustedFormData.ProcessLevel3 = 'Business process level 3';
      } else if (formDataList.processLevel === businessLevels[1]) {
        resultAdjustedFormData.ProcessLevel1 = 'Process';
        resultAdjustedFormData.ProcessLevel2 = 'Sub-process';
        resultAdjustedFormData.ProcessLevel3 = 'Activity';
      }
    } else {
      resultAdjustedFormData.ProcessLevel1 = formDataList.processLevel1;
      resultAdjustedFormData.ProcessLevel2 = formDataList.processLevel2;
      resultAdjustedFormData.ProcessLevel3 = formDataList.processLevel3;
    }

    if (organizationlevels.includes(formDataList.level)) {
      if (formDataList.level === organizationlevels[0]) {
        resultAdjustedFormData.Level01 = 'Organization level 1';
        resultAdjustedFormData.Level02 = 'Organization level 2';
        resultAdjustedFormData.Level03 = 'Organization level 3';
        resultAdjustedFormData.Level04 = 'Organization level 4';
      } else if (formData.level === organizationlevels[1]) {
        resultAdjustedFormData.Level01 = 'Organization';
        resultAdjustedFormData.Level02 = 'Business Area';
        resultAdjustedFormData.Level03 = 'Sub-business Area';
        resultAdjustedFormData.Level04 = 'Sub-business Area 1';
      }
    } else {
      resultAdjustedFormData.Level01 = formDataList.level01;
      resultAdjustedFormData.Level02 = formDataList.level02;
      resultAdjustedFormData.Level03 = formDataList.level03;
    }
    resultAdjustedFormData.Location1 =
      formDataList.location1 === 'Custom'
        ? replactDefault(formDataList.customLocationLevel1)
        : replactDefault(formDataList.location1);
    resultAdjustedFormData.Location2 =
      formDataList.location2 === 'Custom'
        ? replactDefault(formDataList.customLocationLevel2)
        : replactDefault(formDataList.location2);
    resultAdjustedFormData.Location3 =
      formDataList.location3 === 'Custom'
        ? replactDefault(formDataList.customLocationLevel3)
        : replactDefault(formDataList.location3);

    return resultAdjustedFormData;
  };

  // Receive data from child
  const handleFormChange = (updatedForm: Record<string, string>, initalFlag = false) => {
    setFormData((prev) => {
      const newForm = { ...prev, ...updatedForm };
      if (initalFlag) {
        setInitialFormData(newForm);
      }
      return newForm;
    });

    if (triggerReset) {
      setTimeout(() => {
        setTriggerReset(false);
      }, 500);
    }
  };

  // Handle Save
  const handledSave = async () => {
    try {
      setLoaderSave(true);
      validateFormData(formData);
      const locationValidationList = {
        location1: formData.location1,
        location2: formData.location2,
        location3: formData.location3,
        customLocationLevel1: formData.customLocationLevel1,
        customLocationLevel2: formData.customLocationLevel2,
        customLocationLevel3: formData.customLocationLevel3,
      };

      const locationErrors = validateLocationFieldAsUnique(locationValidationList);
      if (Object.keys(locationErrors).length > 0) {
        setErrors(locationErrors);
        setErrorMsgClient(true);
        setSuccessMsgClient(false);
        setLoaderSave(false);
      } else {
        setErrors({});
        const populatedFormData = populateFormData(formData);
        const clientLabelListUpdated: ClientLabelType[] = Object.entries(populatedFormData).map(
          ([field, labelName]) => ({
            field,
            labelName,
          })
        );
        const response = await updateClientLabel({ data: clientLabelListUpdated });
        if (response && response.success) {
          mutateClientLabel();
          setSuccessMsgClient(true);
          setErrorMsgClient(false);
          setLoaderSave(false);
        } else {
          setErrorMsgClient(true);
          setLoaderSave(false);
        }
      }
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors: ErrorsInterface = {};
        error.errors.forEach((err) => {
          fieldErrors[err.path[0]] = err.message;
        });
        setErrors(fieldErrors);
        setErrorMsgClient(true);
        setSuccessMsgClient(false);
        setLoaderSave(false);
      }
    }
  };

  // Reset
  const handleReset = () => {
    setFormData(initialFormData);
    setErrorMsgClient(false);
    setSuccessMsgClient(false);
    setTriggerReset(true);
    setErrors({});
    dispatch(setIsDirty(false)); // Reset isDirty to false
  };

  return (
    <Box
      sx={{
        flex: 1,
        p: theme.spacing(3),
        borderRadius: 2,
        backgroundColor: theme.newPalette.common.white,
        display: 'flex',
        flexDirection: 'column',
        height: theme.spacing(78.75),
      }}
      id="client-label-section"
    >
      <Box>
        <Typography
          sx={{
            ...theme.newTypography.title.h2,
            fontWeight: 400,
            color: theme.newPalette.texts[20],
          }}
        >
          {CLIENTLABELDATA.heading}
        </Typography>
      </Box>
      <Stack
        sx={{
          height: '20vh',
          overflowX: 'hidden',
          overflowY: 'auto',
          marginBottom: theme.spacing(2),
          padding: theme.spacing(2, 0),
          [theme.breakpoints.up('xl')]: {
            height: '525px',
          },
          [theme.breakpoints.up('lg')]: {
            height: '35vh',
          },
          [theme.breakpoints.down('lg')]: {
            height: '6vh',
            marginTop: '10px',
          },
          '&::-webkit-scrollbar': {
            width: theme.spacing(1), // 8px
            height: theme.spacing(1), // 8px (for horizontal scrollbar)
          },

          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#98959D', // Thumb color
            borderRadius: theme.spacing(1), // Rounded corners
          },
        }}
      >
        {categorizedLabels.map((cLabel, index) => (
          <Box key={cLabel.id}>
            <Typography
              sx={{
                ...theme.newTypography.title.h5,
                color: theme.newPalette.texts[20],
                width: theme.spacing(28), // 184 / 8 = 23
                height: theme.spacing(3), // 24 / 8 = 3
                fontFamily: vaTypography.fontFamily,
              }}
            >
              {cLabel.category}
            </Typography>
            <Box
              sx={{
                width: '95%', // 888 / 8 = 111
                height: theme.spacing(13),
                padding: theme.spacing(2, 0),
              }}
            >
              <Typography
                sx={{
                  fontFamily: vaTypography.fontFamily,
                  fontWeight: 400,
                  fontSize: theme.spacing(1.75), // 14 / 8 = 1.75
                  lineHeight: '168%',
                  letterSpacing: '0%',
                }}
              >
                {cLabel.categoryTitle}
              </Typography>
            </Box>

            <ClientLabelField
              clientField={cLabel.clientFields}
              onFormChange={handleFormChange}
              zoderror={errors}
              locationFields={
                categorizedLabels.find((label) => label.id === 'location')?.clientFields || []
              }
              locationLevel1Options={
                categorizedLabels.find((label) => label.id === 'location')?.clientFields[0]
                  ?.options || []
              }
              locationLevel2Options={
                categorizedLabels.find((label) => label.id === 'location')?.clientFields[1]
                  ?.options || []
              }
              locationLevel3Options={
                categorizedLabels.find((label) => label.id === 'location')?.clientFields[2]
                  ?.options || []
              }
              onLocationChange={(labelId, value) => {
                if (labelId === 'location1') {
                  setSelectedLocationLevel1(value);
                  setSelectedLocationLevel2('');
                } else if (labelId === 'location2') {
                  setSelectedLocationLevel2(value);
                }
              }}
              selectedLocation1={selectedLocationLevel1}
              selectedLocation2={selectedLocationLevel2}
              categoryId={cLabel.id}
              clientLabelList={clientLabel}
              triggerResetFlag={triggerReset}
              defaultLocation2={LocationLevel2}
              defaultLocation3={LocationLevel3}
            />

            {/* Show CustomDivider only if it's not the last item */}
            {index !== categorizedLabels.length - 1 && (
              <Box
                sx={{
                  padding: theme.spacing(0, 0, 2, 0),
                }}
              >
                <CustomDivider />
              </Box>
            )}
          </Box>
        ))}
      </Stack>
      <Box
        sx={{
          position: 'sticky',
          backgroundColor: theme.newPalette.common.white,
          zIndex: 1,
          padding: theme.spacing(2),
          paddingBottom: theme.spacing(0),
          display: 'flex',
          justifyContent: 'center',
          height: theme.spacing(6),
          gap: theme.spacing(2),
          borderTop: `1px solid ${theme.newPalette.neutrals[90]}`,
        }}
      >
        <OutlinedButton
          size={'small'}
          sx={{
            border: 'none',
            width: theme.spacing(11.875),
            height: theme.spacing(5),
            padding: `${theme.spacing(1.25)} ${theme.spacing(2)}`,
            fontSize: '16px',
            fontFamily: 'Graphik',
            minWidth: theme.spacing(9.5),
          }}
          onClick={handleReset}
          disabled={triggerReset}
        >
          {triggerReset ? CLIENTLABELDATA.resetLoadingBtnText : CLIENTLABELDATA.resetBtnText}
        </OutlinedButton>
        <FilledButton
          size={'small'}
          sx={{
            width: theme.spacing(10.625),
            height: theme.spacing(5),
            minWidth: theme.spacing(9.5),
            gap: theme.spacing(0.5),
            padding: `${theme.spacing(1.25)} ${theme.spacing(2)}`,
          }}
          onClick={handledSave}
          disabled={loaderSave}
        >
          {loaderSave ? CLIENTLABELDATA.saveLoadBtnText : CLIENTLABELDATA.saveBtnText}
        </FilledButton>
      </Box>
    </Box>
  );
};
