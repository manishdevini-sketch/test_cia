'use client';

import React, { useEffect, useMemo, useState } from 'react';

// next
import { useParams } from 'next/navigation';

// @mui
import {
  Box,
  Grid,
  Stack,
  Theme,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Alert,
} from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// types
import {
  ErrorsInterface,
  GenericChildProps,
  IChangeImpactTemporary,
  IHandleForm,
} from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/[impactId]/page';
import { IStakeholderAndPerception } from 'src/@types/changeImpact';
import {
  AttributesConfigurationProps,
  attributesConfiguration,
  getCategoryNameByKey,
} from '@/change-impact-detail/PageConfiguration';
import { Field } from 'src/constants/projects';

// validator
import { CIDetail } from 'src/validator/change-impacts';
import { ReferenceData } from 'src/validator/referenceData';

// icon
import CalendarIcon, { CalendarIconDisabled } from 'src/icons/calendarIcon';
import { SquareForeshadowIcon } from 'src/icons/detailIcons';
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';

// components
import CustomDatePicker from 'src/stories/components/CustomDatePicker/CustomDatePicker';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';
import { CustomDivider } from 'src/stories/components/CustomDivider';
import { SelectComponent } from 'src/stories/components/Select/Select';
import InputField from 'src/stories/components/InputField/InputField';
import DetailsRowItemScrollable from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';
import DisplayModalForm from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/DisplayModalForm';
import { DegreeImpact } from 'src/stories/components/DegreeImpact';
import { ToggleSwitch } from 'src/stories/components/ToggleSwitch';
import { CheckboxForm } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/CheckboxForm';
// section
import SelectRowForm from '@/change-impact-detail/SelectRowForm';

// types
import { DisplayModeEnum, EditModeEnum } from 'src/@types/formPageConfiguration';
import { IOption } from 'src/@types/option';
import type { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

// utils
import { formatDateToDateFormats } from 'src/utils/formatTime';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';
import {
  mapStakeholderGroupDetails,
  stakeholderAlongWithPerceptionChange,
  convertResponseAsStoryComponentNeeded,
} from '@/stories/components/DetailsRowItemScrollable/utils';

// hooks
import useReferenceData from 'src/hooks/backend/useReferenceData';

// static
import { stakeholderGroupsPOCRowLabel, CALCULATED_WITH_AI } from 'src/_cmp_static';

// utils
import { getLowestLevel } from '@/stories/components/AddCategoryListModal/utils';

// constants
import { SubcategoriesEnum, LevelKey } from 'src/constants/changeImpact';

const TextPill = styled(Typography)(() => ({
  color: useTheme().palette.chart.blue[6],
  textAlign: 'center',
  fontFamily: 'Graphik, Verdana',
  fontSize: '12px',
  fontStyle: 'normal',
  fontWeight: '600',
  lineHeight: '16px',
  borderRadius: '16px',
  background: useTheme().palette.chart.blue[7],
  display: 'inline-flex',
  padding: '6px 10px',
  flexDirection: 'column',
  alignItems: ' flex-start',
  gap: '6px',
  margin: '8px 8px 8px 0',
}));

const titleTextStyle = (theme: Theme) => ({
  color: theme.newPalette.neutrals[20],
  fontFamily: 'Graphik, Verdana',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: '500',
  lineHeight: '18px',
  alignItems: 'center',
});

const titleTextShg = (theme: Theme) => ({
  color: theme.newPalette.neutrals[20],
  fontFamily: 'Graphik, Verdana',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: '500',
  lineHeight: '18px',
  marginTop: '4px',
});

const disabledTextStyle = (theme: Theme) => ({
  color: theme.palette.grey[625],
  fontFamily: 'Graphik, Verdana',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: '500',
  lineHeight: '18px',
});

interface Personas {
  personaId: string;
  name: string;
}

export interface IStakeholderOptionData {
  id: string;
  name: string;
  value: string;
  personas?: Personas[];
}

interface WrapWithTextPillProps {
  value: string | string[];
  attribute: string;
}

function WrapWithTextPill({ value, attribute }: WrapWithTextPillProps) {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <EmptyPlaceholderIcon />;
    }
    return (
      <>
        {value.map((item, index) => (
          <TextPill key={`text-pill-${attribute}-${item}-${index}`}>{item}</TextPill>
        ))}
      </>
    );
  }
  if (value) {
    return <TextPill>{value}</TextPill>;
  }
  return <EmptyPlaceholderIcon />;
}

interface DisplayContentProps {
  content: AttributesConfigurationProps;
  changeImpact: CIDetail;
}

function DisplayContent({ content, changeImpact }: DisplayContentProps) {
  const theme = useTheme();
  if (content.column === 'notes') {
    // Handle 'notes' specially
    const notesValue = changeImpact[content.column]?.notes || changeImpact[content.column] || '';
    const modifiedBy = changeImpact[content.column]?.modifiedBy;
    const modifiedOn = changeImpact[content.column]?.modifiedOn;

    // Check if notesValue is not empty
    const showLastModified =
      notesValue && typeof notesValue === 'string' && notesValue.trim() !== '';
    // If empty, show empty placeholder icon
    if (!showLastModified) {
      return <EmptyPlaceholderIcon />;
    }

    const formattedModifiedOn = modifiedOn
      ? new Date(modifiedOn).toLocaleDateString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: 'numeric',
        })
      : '';

    return (
      <div>
        {showLastModified && (
          <Typography sx={{ ...theme.newTypography.label.medium.s, marginBottom: '12px' }}>
            Last modified on {formattedModifiedOn} by: {modifiedBy}
          </Typography>
        )}
        <Typography>{typeof notesValue === 'string' ? notesValue : ''}</Typography>
      </div>
    );
  }

  if (content.displayMode === DisplayModeEnum.TEXT) {
    let displayValue = '';
    if (content.column === 'interventions') {
      const values = [...((changeImpact[content.column] as string[]) ?? [])];
      const selectOptions: string[] =
        content?.selectOptions?.map((option) =>
          typeof option === 'string' ? option : option.value
        ) ?? [];

      displayValue =
        selectOptions.length && values.length
          ? values.sort((a, b) => selectOptions.indexOf(a) - selectOptions.indexOf(b)).join(', ')
          : '';
    } else if (content.column === 'owner' && typeof changeImpact[content.column] === 'string') {
      displayValue = changeImpact[content.column]?.replace(/\|/g, ', ') ?? '';
    } else {
      displayValue = changeImpact[content.column] ?? '';
    }

    return (
      <Typography
        sx={{
          ...theme.newTypography.body.regular.s,
          lineHeight: '22px',
          color: theme.newPalette.neutrals[20],
        }}
      >
        {displayValue}
      </Typography>
    );
  }

  if (content.displayMode === DisplayModeEnum.DATE) {
    const dateValue = changeImpact[content.column] ? changeImpact[content.column] : undefined;
    if (changeImpact[content.column]) {
      return (
        <Stack direction="row" alignItems="center" display="flex">
          <CalendarIcon />
          <Typography pl="8px">
            {dateValue ? formatDateToDateFormats(dateValue, 'MM/dd/yyyy') : undefined}
          </Typography>
        </Stack>
      );
    }
    return (
      <Stack direction="row" alignItems="center" display="flex">
        <CalendarIconDisabled />
        <Typography
          style={{
            ...disabledTextStyle,
            paddingLeft: '8px',
          }}
        >{`No ${content.title?.toLowerCase()}`}</Typography>
      </Stack>
    );
  }

  if (content.displayMode === DisplayModeEnum.ROWPILL) {
    return (
      <SelectRowForm
        key={changeImpact[content.column]}
        defaultValues={changeImpact[content.column]}
        isEditMode={false}
        optionConfig={content?.selectOptions || undefined}
      />
    );
  }

  if (content.displayMode === DisplayModeEnum.ID_PILL) {
    const selectedOptionsData = content.selectableOptions;

    const itemNames = changeImpact[content.column]
      ?.map((id) => {
        const item = selectedOptionsData?.find((option) => option.value === id);
        return item ? item.name : null;
      })
      .filter((item) => item);

    return <WrapWithTextPill value={itemNames} attribute={content.column} />;
  }

  return <WrapWithTextPill value={changeImpact[content.column]} attribute={content.column} />;
}

interface DisplayEditProps {
  content: AttributesConfigurationProps;
  changeImpactTemporary: IChangeImpactTemporary;
  isAddImpact: boolean;
  errors: ErrorsInterface;
  manipulate?: ({ name, func }: { name: string; func: (value: string[]) => string[] }) => void;
  onFormChange?: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  onAdd?: (key: string, item: Record<string, unknown>) => void;
  onDelete?: (key: string, index: number) => void;
  // eslint-disable-next-line no-empty-pattern
  handleGetlevel04Ids?: (data: IChangeImpactTemporary) => any[];
  organizationOptions: ReferenceData;
  isDisabled?: boolean;
  isCategorySelection?: boolean;
  showHelperText?: boolean;
  setShowHelperText?: React.Dispatch<React.SetStateAction<boolean>> | undefined;
  dbAICalculatedValue?: boolean;
  hasLocationError?: boolean;
}

function DisplayEdit({
  content,
  changeImpactTemporary,
  errors,
  isAddImpact,
  manipulate,
  onFormChange,
  onAdd,
  onDelete,
  handleGetlevel04Ids,
  organizationOptions,
  isDisabled = false,
  isCategorySelection = false,
  showHelperText = false,
  dbAICalculatedValue = false,
  hasLocationError,
}: DisplayEditProps) {
  const theme = useTheme();

  const isXL = useMediaQuery(theme.breakpoints.up('xl'));
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'));
  const isMdUp = useMediaQuery(theme.breakpoints.up('xs'));

  let textAreaWidth;

  if (isXL) {
    textAreaWidth = 736;
  } else if (isLgUp) {
    textAreaWidth = 620;
  } else if (isMdUp) {
    textAreaWidth = 460;
  }

  const [toggle, setToggle] = useState(showHelperText);

  const [formData, setFormData] = useState({});
  const handleChange = (e, values) => {
    if (values) {
      setFormData(values);
    } else {
      const { name, value } = e.target;
      setFormData({ name, value });
    }
  };
  const checkInputBoxActive = () => {
    Object.keys(formData || {}).length && onFormChange?.(formData as IHandleForm);
  };

  useEffect(() => {
    setToggle(showHelperText);
  }, [showHelperText]);

  if (content.editMode === EditModeEnum.DATE) {
    const dateValue = changeImpactTemporary[content.column]
      ? new Date(changeImpactTemporary[content.column])
      : undefined;
    const minDate =
      content.minDateRestriction && changeImpactTemporary[content.minDateRestriction]
        ? new Date(changeImpactTemporary[content.minDateRestriction])
        : undefined;
    const maxDate =
      content.maxDateRestriction && changeImpactTemporary[content.maxDateRestriction]
        ? new Date(changeImpactTemporary[content.maxDateRestriction])
        : undefined;

    return (
      <CustomDatePicker
        selectedDate={
          dateValue
            ? new Date(dateValue.getTime() + new Date().getTimezoneOffset() * 60000)
            : undefined
        }
        onChange={(newDate: Date | undefined) => {
          const adjustedDate = newDate
            ? new Date(Date.UTC(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()))
            : undefined;
          onFormChange?.({
            keyName: content.column,
            value: adjustedDate ? adjustedDate.toISOString() : undefined,
            name: content.column,
          });
        }}
        isEmpty={isAddImpact}
        minDate={
          minDate ? new Date(minDate.getTime() + new Date().getTimezoneOffset() * 60000) : undefined
        }
        maxDate={
          maxDate ? new Date(maxDate.getTime() + new Date().getTimezoneOffset() * 60000) : undefined
        }
        sx={{
          width: '342px',
          height: '48px',
          '.react-datepicker-popper': {
            marginTop: '-10px',
            marginBottom: '-10px',
          },
        }}
        hasError={!!errors?.[content.column]}
        errorMsg={errors?.[content.column] ?? undefined}
        iconSx={{
          position: 'relative',
          width: '24px',
          height: '24px',
          bottom: '65px',
          top: '-68px',
          color: theme.newPalette.alert[50],
          left: '305px',
          marginTop: theme.spacing(1.625),
        }}
      />
    );
  }

  if (content.editMode === EditModeEnum.SELECT) {
    // @ts-ignore
    let selectOptions =
      content?.selectOptions && content?.selectOptions
        ? content?.selectOptions.map((item, index) => ({
            id: `${index + 1}`,
            value: item === 'Select Impact' ? '' : item,
            name: item,
            backgroundColor: content.backgroundColors?.[index],
          }))
        : [];
    const defaultSingleSelected = changeImpactTemporary[content.column] as string;
    // only for category option to remove select option if value selected
    if (defaultSingleSelected && isCategorySelection) {
      selectOptions = selectOptions.filter((item) => item.name !== 'Select Impact');
    }
    return (
      <>
        <SelectComponent
          isDisabled={isDisabled}
          errorLabel={content.column === 'changeImpactStatus'}
          options={selectOptions as IOption[]}
          width={234}
          height={48}
          multiple={false}
          statusMode={!!content.backgroundColors}
          inputLabel={
            content.column === 'changeImpactState'
              ? 'Select'
              : !['riskLevel', 'riskLikelihood'].includes(content.column)
                ? 'Select Impact'
                : ''
          }
          isEditMode
          hasError={
            !!errors?.[
              content?.categoryName ? `${content?.categoryName}.${content.column}` : content.column
            ]
          }
          isRequired={content.isRequired}
          onSelect={(selected) => {
            if (!dbAICalculatedValue) setToggle?.(false);
            if (defaultSingleSelected !== selected[0]) {
              onFormChange?.({
                categoryName: content?.categoryName,
                keyName: content.column,
                value: selected[0],
                name: content.column,
              });
            }
          }}
          value={defaultSingleSelected ? [defaultSingleSelected] : []}
          enableTooltip
        />
        {toggle || defaultSingleSelected === 'Calculate with AI' ? (
          <Typography sx={{ fontSize: '10px', width: 234, display: 'flex', justifyContent: 'end' }}>
            {CALCULATED_WITH_AI}
          </Typography>
        ) : null}
      </>
    );
  }

  if (content.editMode === EditModeEnum.MULTISELECT) {
    const editSelectOptions = content.selectableOptions
      ? content.selectableOptions
      : (content.selectOptions?.map((item, index) => ({
          id: `${index + 1}`,
          name: item,
          value: item,
        })) as IOption[]) ?? [];

    const defaultMultiSelected = changeImpactTemporary[content.column] as string[];

    return (
      <SelectComponent
        options={editSelectOptions}
        showSearchBar
        width={232}
        height={48}
        multiple
        statusMode={false}
        isEditMode
        hasError={!!errors?.[content.column]}
        isRequired={content.isRequired}
        onSelect={(selected) => {
          onFormChange?.({
            keyName: content.column,
            value: selected,
            name: content.column,
          });
        }}
        value={defaultMultiSelected || []}
        enableTooltip
      />
    );
  }

  if (content.editMode === EditModeEnum.ROWSELECT) {
    return (
      <SelectRowForm
        key={content.column}
        isEditMode
        onFormChange={onFormChange}
        defaultValues={changeImpactTemporary?.[content.column]}
        optionConfig={content?.selectOptions || undefined}
        errors={errors || {}}
        keyName={content.column}
        onAdd={onAdd}
        onDelete={onDelete}
      />
    );
  }
  const getDeepestLevel = (organizationOptions: ReferenceData) => {
    const shgMapping = organizationOptions.shgMapping;

    let highestLevel = 1;
    shgMapping?.forEach((mapping) => {
      mapping?.locations?.forEach((location) => {
        if (location.level > highestLevel) {
          highestLevel = location.level;
        }
      });
    });
    if (highestLevel === 1) {
      return LevelKey.LEVEL_1_KEY;
    }
    if (highestLevel === 2) {
      return LevelKey.LEVEL_2_KEY;
    }
    if (highestLevel === 3) {
      return LevelKey.LEVEL_3_KEY;
    }
  };

  // for modal fields
  if (content.editMode === EditModeEnum.MODAL) {
    const lowestLevel =
      content.column === 'businessProcessLevel3Ids'
        ? content.modalData
          ? getLowestLevel(content.modalData)
          : undefined
        : getDeepestLevel(organizationOptions);
    let columnName = content.column;

    if (content.column === 'businessProcessLevel3Ids') {
      let bphColumnName = content.column;
      if (lowestLevel === LevelKey.LEVEL_2_KEY) {
        bphColumnName = 'businessProcessLevel2Ids';
      } else if (lowestLevel === LevelKey.LEVEL_1_KEY) {
        bphColumnName = 'businessProcessLevel1Ids';
      }

      columnName = bphColumnName;
    }

    return (
      <DisplayModalForm
        items={
          content.column === 'level04'
            ? changeImpactTemporary.level04 ?? []
            : changeImpactTemporary[columnName] ?? []
        }
        content={content}
        manipulate={manipulate}
        handleGetlevel04Ids={handleGetlevel04Ids}
        changeImpactTemporary={changeImpactTemporary}
        organizationOptions={organizationOptions || ({} as ReferenceData)}
        errors={errors}
        hasLocationError={hasLocationError}
      />
    );
  }

  // For ciNotes field
  if (content.column === 'notes') {
    return (
      <InputField
        name={content.column}
        label={'Change impacts notes'}
        value={changeImpactTemporary[content.column]?.notes ?? ''}
        type={Field.TextArea}
        onChange={(e) => {
          const { value } = e.target;
          handleChange(e, {
            keyName: content.column,
            value,
            name: content.column,
          });
        }}
        onFocus={() => checkInputBoxActive()}
        onBlur={() => checkInputBoxActive()}
        isEditMode={content.isEditable}
        placeholder={'e.g.: This impact will help with creation of...'}
        width={textAreaWidth}
        height={120}
        characterLimit={4000}
        isRequired={false}
        multiline
        hasError={!!errors?.[`${content.column}.${content.column}`]}
        errorMessage={errors?.[`${content.column}.${content.column}`] ?? undefined}
      />
    );
  }

  if (content.editMode === EditModeEnum.CHECKBOX) {
    const defaultSelected = changeImpactTemporary?.[content.column]
      ? typeof changeImpactTemporary?.[content.column] === 'string'
        ? changeImpactTemporary?.[content.column].split(', ')
        : changeImpactTemporary?.[content.column]
      : [];
    return (
      <CheckboxForm
        options={content?.selectOptions as string[]}
        errorMessage={errors?.[content.column] ?? undefined}
        onChange={(value) => {
          onFormChange?.({
            name: content.column,
            value,
          });
        }}
        defaultSelected={defaultSelected}
      />
    );
  }

  // For owner field
  return (
    <InputField
      keyName={content.column}
      name={content.column}
      label={''}
      value={changeImpactTemporary[content.column]}
      onChange={(e) => {
        handleChange(e, null);
      }}
      onFocus={() => checkInputBoxActive()}
      onBlur={() => checkInputBoxActive()}
      isRequired={content.isRequired ?? true}
      isEditMode
      placeholder={content?.placeholder}
      width={232}
      height={48}
      characterLimit={4800}
      hasError={!!errors?.[content.column]}
      errorMessage={errors?.[content.column] ?? undefined}
      errorIconSx={{
        top: theme.spacing(2),
        right: theme.spacing(1.25),
      }}
    />
  );
}

function isFieldEmpty(obj: object, key: string) {
  // checks if a key does not exist in an object or the array is empty
  return !obj[key];
}

function AttributeTable({
  changeImpactTemporary,
  isAddImpact,
  isEditMode,
  showEditIcon,
  onDividerClick,
  isErrorFree,
  errors,
  manipulate,
  onFormChange,
  onChangeCategories,
  onAdd,
  onDelete,
  handleGetlevel04Ids,
  organizationOptions,
  subcategories,
  subCategoryScoreApplyValue,
  setSubCategoryScoreApplyValue,
  handleSubcategoryScoreValueCheckBox,
  calculateWithAIAlert,
  oldCIDetails,
  hasLocationError,
}: GenericChildProps) {
  const changeImpactState = useSelector((state: TRootState) => state.changeImpactDetail);
  const params = useParams();
  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';
  const { referenceData } = useReferenceData({ projectId });
  const theme = useTheme();
  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );

  const [stakeholderPersonaPOCMapped, setStakeholderPersonaPOCMapped] = useState<
    IRowItemDetail[][] | undefined
  >(undefined);

  const tableContents: AttributesConfigurationProps[] = useMemo(
    () =>
      attributesConfiguration(referenceData, stakeholderData).map((attrConfig) => {
        const isDisabled = isEditMode
          ? false
          : isFieldEmpty(changeImpactTemporary, attrConfig.column);

        return {
          ...attrConfig,
          title:
            attrConfig.title ||
            `${changeImpactState.allCleanAttributeNamesMapping[attrConfig.column]}`,
          isRequired: attrConfig.isRequired ?? true,
          isEditable: attrConfig.isEditable ?? true,
          isDisabled: attrConfig.isDisabled ?? isDisabled,
          isAlwaysEditable: attrConfig.isAlwaysEditable ?? false,
          isDeselectable: attrConfig.isDeselectable ?? true,
          minDateRestriction: attrConfig.minDateRestriction,
          maxDateRestriction: attrConfig.maxDateRestriction,
          icon: attrConfig.icon,
          iconDisabled: attrConfig.iconDisabled,
        } as AttributesConfigurationProps;
      }),
    [changeImpactTemporary, referenceData, stakeholderData]
  );

  const handleDetailsData = () => {
    const filteredStk = stakeholderData.filter((stk) =>
      changeImpactTemporary.level04?.some((tempStk) => tempStk.id === stk.id)
    );
    const level04: IStakeholderAndPerception[] = changeImpactTemporary?.level04
      ? changeImpactTemporary?.level04.map(({ id, perceptionOfChange }) => ({
          id,
          perceptionOfChange,
        }))
      : [];

    const stkPersonasPOCMapped: IRowItemDetail[][] = mapStakeholderGroupDetails(
      filteredStk,
      true,
      level04.length > 0 ? level04 : undefined
    );
    const stkPersonasMapped = stakeholderAlongWithPerceptionChange(
      filteredStk,
      level04.length > 0 ? level04 : undefined
    );
    const resultant = convertResponseAsStoryComponentNeeded(stkPersonasMapped);
    setStakeholderPersonaPOCMapped(resultant);
  };

  useEffect(() => {
    if (stakeholderData && stakeholderData.length > 0) handleDetailsData();
  }, [referenceData, changeImpactTemporary]);

  const getErrorKey = (content) =>
    content?.categoryName ? `${content.categoryName}.${content.column}` : content.column;

  return (
    <DetailsDetailsSection
      icon={<SquareForeshadowIcon />}
      title="Change impacts"
      isRequired={showEditIcon && (isEditMode || isAddImpact)}
      isEditMode={isEditMode}
      handleClick={onDividerClick}
      showInfoIcon={false}
      showEditIcon={showEditIcon && !isAddImpact}
      isErrorFree={isErrorFree}
    >
      {/* attributes table */}
      <Grid container direction="column" sx={{ marginLeft: '1%' }}>
        {tableContents
          .filter((item) =>
            item.column === 'degreeOfImpactProcess'
              ? null
              : item.column === 'degreeOfImpactTechnology'
                ? null
                : item
          )
          .map((content, index) => {
            // Check if changeImpactState has value for viewMode
            if (
              !isEditMode &&
              content.column === 'changeImpactState' &&
              !changeImpactTemporary[content.column]
            ) {
              return null;
            }

            return (
              <Box
                width={1000}
                key={`attributes-box-${content.column}`}
                style={{ height: 'fit-content', display: 'contents' }}
              >
                <Grid item xs={12} alignItems="center" alignContent="center" display="contents">
                  {content.column === 'level04' && !isEditMode && !isAddImpact ? (
                    <DetailsRowItemScrollable
                      key={`attributes-box-${content.column}`}
                      label={stakeholderGroupsPOCRowLabel}
                      items={stakeholderPersonaPOCMapped}
                      sx={{ p: '12px' }}
                      isLoading={stakeholderPersonaPOCMapped === undefined}
                    />
                  ) : (
                    <Grid
                      container
                      direction="row"
                      alignItems={
                        // Only apply alignItems="center" for fields NOT in the excluded list
                        ![
                          'level04',
                          'degreeOfImpactPeople',
                          'location3Ids',
                          'businessProcessLevel3Ids',
                          'notes',
                        ].includes(content.column)
                          ? 'center'
                          : undefined
                      }
                      p={
                        content.column === 'level04' || content.title === 'Location'
                          ? '12px 0px 12px 12px'
                          : '12px'
                      }
                    >
                      {/* title element */}
                      <Grid item xs={4} sx={{ marginTop: '4px' }}>
                        <Typography
                          sx={content.column === 'level04' ? titleTextShg : titleTextStyle}
                        >
                          {`${content.column === 'level04' ? stakeholderGroupsPOCRowLabel : content.title?.split(':')[0]}${
                            content.isRequired ? '*' : ''
                          }`}
                        </Typography>
                        {content.column === 'degreeOfImpactPeople' &&
                        !isEditMode &&
                        !isAddImpact ? (
                          <DegreeImpact subcategories={subcategories} />
                        ) : null}
                      </Grid>
                      {/* input fields or displayed values element */}
                      <Grid
                        item
                        xs={8}
                        sx={{
                          '&.MuiGrid-root': content.column !== 'notes' ? { maxWidth: 'none' } : {},
                        }}
                      >
                        {content.column === 'degreeOfImpactPeople' ? (
                          <>
                            <Box sx={{ display: 'flex', marginBottom: 2 }}>
                              {isEditMode || isAddImpact ? (
                                <>
                                  <Typography sx={{ marginRight: 5 }}>
                                    Turn the toggle on to calculate all the degrees of impact with
                                    AI
                                  </Typography>
                                  <ToggleSwitch
                                    label="AI score"
                                    isChecked={
                                      subCategoryScoreApplyValue?.isSwitchApplyToAllAISScore
                                    }
                                    onChange={() =>
                                      handleSubcategoryScoreValueCheckBox &&
                                      handleSubcategoryScoreValueCheckBox(
                                        'isSwitchApplyToAllAISScore'
                                      )
                                    }
                                    sx={{ ...theme.newTypography.label.regular.s }}
                                  />
                                </>
                              ) : null}
                            </Box>
                            {calculateWithAIAlert?.length ? (
                              <Alert severity="info">{calculateWithAIAlert}</Alert>
                            ) : null}

                            <Grid container direction="row" xs={12}>
                              {tableContents
                                .filter((impact) =>
                                  impact.column === 'degreeOfImpactPeople'
                                    ? impact
                                    : impact.column === 'degreeOfImpactProcess'
                                      ? impact
                                      : impact.column === 'degreeOfImpactTechnology'
                                        ? impact
                                        : null
                                )
                                .map((contentImp, index) => (
                                  <Grid direction="column" xs={4}>
                                    <div>
                                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Typography
                                          sx={{
                                            fontSize: 14,
                                            marginLeft: 2,
                                            minWidth: theme.spacing(9.5),
                                          }}
                                        >
                                          {' '}
                                          {contentImp.title?.split(':')[1]}
                                          {contentImp.isRequired ? '*' : ''}
                                        </Typography>
                                        {isEditMode || isAddImpact ? (
                                          <FormGroup
                                            sx={{
                                              '& .css-v147bo-MuiFormControlLabel-root .MuiFormControlLabel-label':
                                                {
                                                  fontSize: 12,
                                                  fontWeight: 500,
                                                },
                                            }}
                                          >
                                            <FormControlLabel
                                              control={
                                                <Checkbox
                                                  disabled={
                                                    changeImpactTemporary[contentImp.column] ===
                                                      SubcategoriesEnum.NoImpact ||
                                                    subCategoryScoreApplyValue?.isSwitchApplyToAllAISScore
                                                  }
                                                  checked={
                                                    (subCategoryScoreApplyValue &&
                                                      subCategoryScoreApplyValue[
                                                        contentImp.column
                                                      ]) ||
                                                    changeImpactTemporary[contentImp.column] ===
                                                      SubcategoriesEnum.NoImpact
                                                  }
                                                  sx={{
                                                    '& .MuiSvgIcon-root': {
                                                      border: '0px !important',
                                                      backgroundColor: '#FFFFFF',
                                                      borderRadius: '2px',
                                                      fontSize: '12px !important',
                                                    },
                                                  }}
                                                />
                                              }
                                              label="Apply to All"
                                              sx={{ marginLeft: 4 }}
                                              onChange={() =>
                                                handleSubcategoryScoreValueCheckBox &&
                                                handleSubcategoryScoreValueCheckBox(
                                                  contentImp.column
                                                )
                                              }
                                            />
                                          </FormGroup>
                                        ) : null}
                                      </Box>
                                      <div>
                                        {isEditMode &&
                                        ((contentImp.isEditable && !contentImp.isDisabled) ||
                                          contentImp.isAlwaysEditable) ? (
                                          <>
                                            <DisplayEdit
                                              isDisabled={
                                                subCategoryScoreApplyValue?.isSwitchApplyToAllAISScore
                                              }
                                              content={contentImp}
                                              changeImpactTemporary={changeImpactTemporary}
                                              isAddImpact={isAddImpact}
                                              errors={errors}
                                              manipulate={manipulate}
                                              onFormChange={onChangeCategories}
                                              onAdd={onAdd}
                                              onDelete={onDelete}
                                              handleGetlevel04Ids={handleGetlevel04Ids}
                                              organizationOptions={
                                                organizationOptions || ({} as ReferenceData)
                                              }
                                              isCategorySelection
                                              showHelperText={
                                                changeImpactTemporary.AIGeneratedFields?.includes(
                                                  contentImp.column
                                                ) &&
                                                oldCIDetails &&
                                                oldCIDetails[contentImp.column] ==
                                                  changeImpactTemporary[contentImp.column]
                                              }
                                              dbAICalculatedValue={
                                                !isAddImpact
                                                  ? oldCIDetails &&
                                                    oldCIDetails[contentImp.column] ==
                                                      changeImpactTemporary[contentImp.column]
                                                  : false
                                              }
                                              hasLocationError={hasLocationError}
                                            />
                                            {contentImp.subCategories?.length &&
                                              contentImp.subCategories
                                                .sort((a, b) =>
                                                  (a.title ?? '').localeCompare(b.title ?? '')
                                                )
                                                .map((subCategory) => (
                                                  <>
                                                    <Typography
                                                      sx={{
                                                        fontSize: 14,
                                                        marginLeft: 1,
                                                        minWidth: theme.spacing(9.5),
                                                      }}
                                                    >
                                                      {' '}
                                                      {subCategory.title}{' '}
                                                      {subCategory.isRequired ? '*' : ''}
                                                    </Typography>
                                                    <DisplayEdit
                                                      isDisabled={
                                                        changeImpactTemporary[contentImp.column] ===
                                                          SubcategoriesEnum.NoImpact ||
                                                        subCategoryScoreApplyValue?.isSwitchApplyToAllAISScore
                                                      }
                                                      content={subCategory}
                                                      changeImpactTemporary={
                                                        changeImpactTemporary[
                                                          getCategoryNameByKey(contentImp.column)
                                                        ]
                                                      }
                                                      isAddImpact={isAddImpact}
                                                      errors={errors}
                                                      manipulate={manipulate}
                                                      onFormChange={onChangeCategories}
                                                      onAdd={onAdd}
                                                      onDelete={onDelete}
                                                      handleGetlevel04Ids={handleGetlevel04Ids}
                                                      organizationOptions={
                                                        organizationOptions || ({} as ReferenceData)
                                                      }
                                                      isCategorySelection
                                                      showHelperText={
                                                        changeImpactTemporary.AIGeneratedFields?.includes(
                                                          `${subCategory.categoryName}.${subCategory.column}`
                                                        ) &&
                                                        oldCIDetails &&
                                                        oldCIDetails[
                                                          getCategoryNameByKey(contentImp.column)
                                                        ][subCategory.column] ==
                                                          changeImpactTemporary[
                                                            getCategoryNameByKey(contentImp.column)
                                                          ][subCategory.column]
                                                      }
                                                      dbAICalculatedValue={
                                                        !isAddImpact
                                                          ? oldCIDetails &&
                                                            oldCIDetails[
                                                              getCategoryNameByKey(
                                                                contentImp.column
                                                              )
                                                            ][subCategory.column] ==
                                                              changeImpactTemporary[
                                                                getCategoryNameByKey(
                                                                  contentImp.column
                                                                )
                                                              ][subCategory.column]
                                                          : false
                                                      }
                                                      hasLocationError={hasLocationError}
                                                    />
                                                  </>
                                                ))}
                                          </>
                                        ) : (
                                          <DisplayContent
                                            changeImpact={changeImpactTemporary}
                                            content={contentImp}
                                          />
                                        )}
                                      </div>
                                    </div>
                                  </Grid>
                                ))}
                            </Grid>
                          </>
                        ) : (
                          <Grid
                            item
                            xs={8}
                            sx={{
                              '&.MuiGrid-root':
                                content.column !== 'notes' ? { maxWidth: 'none' } : {},
                            }}
                          >
                            {isEditMode &&
                            ((content.isEditable && !content.isDisabled) ||
                              content.isAlwaysEditable) ? (
                              <DisplayEdit
                                content={content}
                                changeImpactTemporary={changeImpactTemporary}
                                isAddImpact={isAddImpact}
                                errors={errors}
                                manipulate={manipulate}
                                onFormChange={onFormChange}
                                onAdd={onAdd}
                                onDelete={onDelete}
                                handleGetlevel04Ids={handleGetlevel04Ids}
                                organizationOptions={organizationOptions || ({} as ReferenceData)}
                                hasLocationError={hasLocationError}
                              />
                            ) : (
                              <DisplayContent
                                changeImpact={changeImpactTemporary}
                                content={content}
                              />
                            )}
                          </Grid>
                        )}
                      </Grid>
                    </Grid>
                  )}
                </Grid>

                {/* custom divider after each row */}
                {index !== tableContents.length - 1 && <CustomDivider />}
              </Box>
            );
          })}
      </Grid>
    </DetailsDetailsSection>
  );
}

export default AttributeTable;
