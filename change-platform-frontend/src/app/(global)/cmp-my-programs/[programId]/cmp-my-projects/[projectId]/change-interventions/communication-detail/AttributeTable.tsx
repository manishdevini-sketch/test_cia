// mui
import { Grid, styled, Typography, useTheme } from '@mui/material';

// component
import { CustomDivider } from 'src/stories/components/CustomDivider';
import CustomDatePicker from 'src/stories/components/CustomDatePicker/CustomDatePicker';
import { DetailsDetailsRowItem } from 'src/stories/components/DetailsDetails/DetailsDetailsRowItem';
import DetailsRowItemScrollable from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

// interface
import { AttributesConfigurationProps } from '@/change-interventions/communication-detail/PageConfiguration';

// types
import { CommunicationDetails } from 'src/validator/communications/communications';
import { IOption } from 'src/@types/option';
import { EditModeEnum, ModalType } from 'src/@types/formPageConfiguration';
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';

// utils
import {
  mapStakeholderGroupDetails,
  convertResponseAsStoryComponentNeeded,
} from '@/stories/components/DetailsRowItemScrollable/utils';
import { ErrorsInterface } from 'src/utils/validate';

// validator
import { OrganizationOptions } from 'src/validator/organization-filters';

// static
import { stakeholderGroupsRowLabel } from 'src/_cmp_static';
import { placeholders } from 'src/_cmp_static/_cmp_communications_detail';
import { useParams } from 'next/navigation';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';
import CommDisplayModalForm from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/communication-detail/CommDisplayModalForm';
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';
import { NestedData } from '@/stories/components/AddCategoryListModal/utils';
import { ReferenceData } from 'src/validator/referenceData';
import { Stack } from '@mui/system';

interface AttributeTableProps {
  content: AttributesConfigurationProps;
  communicationTemporary: CommunicationDetails;
  isAddCommunication: boolean;
  isEditMode: boolean;
  showEditIcon: boolean;
  handleFieldChange: (field: string, value: string[] | string | undefined) => void;
  isErrorFree: boolean;
  errors?: ErrorsInterface;
  manipulate?: ({ name, func }: { name: string; func: (value: string[]) => string[] }) => void;
  handleGetlevel04Ids?: ([]) => [];
  organizationOptions: ReferenceData;
  hasLocationError?: boolean;
}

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

interface WrapWithTextPillProps {
  value: string | string[];
  attribute: string;
}

function WrapWithTextPill({ value, attribute }: WrapWithTextPillProps) {
  const theme = useTheme();
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return (
        <Stack sx={{ paddingLeft: theme.spacing(0.5) }}>
          <EmptyPlaceholderIcon />
        </Stack>
      );
    }
    return (
      <>
        {value.map((item) => (
          <TextPill
            key={`text-pill-${attribute}-${item}`}
            sx={{
              flex: '0 0 auto',
              marginLeft: theme.spacing(1.2),
            }}
          >
            {item}
          </TextPill>
        ))}
      </>
    );
  }
  if (value) {
    return <TextPill sx={{ marginLeft: theme.spacing(1.75) }}>{value}</TextPill>;
  }
  return <EmptyPlaceholderIcon />;
}

const AttributeTable = ({
  content,
  communicationTemporary,
  isAddCommunication,
  isEditMode,
  showEditIcon,
  handleFieldChange,
  isErrorFree,
  errors,
  manipulate,
  handleGetlevel04Ids,
  organizationOptions,
  hasLocationError,
}: AttributeTableProps) => {
  const theme = useTheme();
  const params = useParams();
  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';
  const { orgLevels, referenceData } = useReferenceData({ projectId });

  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(orgLevels, 4, true);

  if (content.editMode === EditModeEnum.DATE) {
    const dateValue = communicationTemporary?.[content.column]
      ? new Date(communicationTemporary?.[content.column])
      : undefined;
    const minDate =
      content.minDateRestriction && communicationTemporary?.[content.minDateRestriction]
        ? new Date(communicationTemporary?.[content.minDateRestriction])
        : undefined;
    const maxDate =
      content.maxDateRestriction && communicationTemporary?.[content.maxDateRestriction]
        ? new Date(communicationTemporary?.[content.maxDateRestriction])
        : undefined;
    return (
      <Grid container direction="column">
        <Grid container direction="row" alignItems="center" height={'80px'}>
          <Grid item xs={4}>
            <Typography
              sx={{
                paddingLeft: theme.spacing(1),
                ...theme.typography.headlineLabelMediumMedium,
                color: theme.newPalette.neutrals[20],
              }}
            >
              {content.isRequired ? `${content.title}*` : content.title}
            </Typography>
          </Grid>
          <Grid item xs={8}>
            <CustomDatePicker
              sx={{
                width: '342px',
                height: '48px',
                '.react-datepicker-popper': {
                  marginTop: '-10px',
                  marginBottom: '-10px',
                },
              }}
              selectedDate={
                dateValue
                  ? new Date(dateValue.getTime() + new Date().getTimezoneOffset() * 60000)
                  : undefined
              }
              isUnselected={!dateValue && !isEditMode}
              onChange={(newDate: Date | undefined) => {
                const adjustedDate = newDate
                  ? new Date(newDate.getTime() - new Date().getTimezoneOffset() * 60000)
                  : undefined;
                if (isEditMode) {
                  handleFieldChange(
                    content.column,
                    adjustedDate ? adjustedDate.toISOString() : undefined
                  );
                }
              }}
              isEmpty={isAddCommunication}
              minDate={
                minDate
                  ? new Date(minDate.getTime() + new Date().getTimezoneOffset() * 60000)
                  : undefined
              }
              maxDate={
                maxDate
                  ? new Date(maxDate.getTime() + new Date().getTimezoneOffset() * 60000)
                  : undefined
              }
              isView={!isEditMode}
              hasError={
                errors && content.isRequired
                  ? !!errors?.date
                  : !isErrorFree &&
                    content.isRequired &&
                    (communicationTemporary[content.column]?.length === 0 ||
                      communicationTemporary[content.column] === undefined)
              }
              errorMsg={
                errors && content.isRequired
                  ? errors?.date
                  : !isErrorFree &&
                      content.isRequired &&
                      (communicationTemporary[content.column]?.length === 0 ||
                        communicationTemporary[content.column] === undefined) === true
                    ? 'This field is required'
                    : undefined
              }
              iconSx={{
                position: 'relative',
                width: 24,
                height: 24,
                bottom: theme.spacing(8.125),
                top: theme.spacing(-6.9),
                color: theme.newPalette.alert[50],
                left: theme.spacing(38.125),
              }}
            />
          </Grid>
        </Grid>
        <CustomDivider />
      </Grid>
    );
  }

  if (content.editMode === EditModeEnum.MODAL) {
    const filteredStk = stakeholderData.filter((stk) =>
      communicationTemporary.stakeholderGroups?.some((tempStk) => tempStk === stk.id)
    );
    const lowestLevel =
      communicationTemporary?.location3Ids && communicationTemporary?.location3Ids?.length > 0
        ? 3
        : communicationTemporary?.location2Ids && communicationTemporary?.location2Ids?.length > 0
          ? 2
          : 1;
    const lowestLevelCol =
      communicationTemporary?.location3Ids && communicationTemporary?.location3Ids?.length > 0
        ? 'location3Ids'
        : communicationTemporary?.location2Ids && communicationTemporary?.location2Ids?.length > 0
          ? 'location2Ids'
          : 'locations';
    const selectedOptionsData = referenceData?.locations
      ? destructureLocationsByLevel(referenceData?.locations, lowestLevel)
      : [];
    const itemNames = communicationTemporary[lowestLevelCol]
      ?.map((id) => {
        const item = selectedOptionsData?.find((option) => option.value === id);
        return item ? item.name : null;
      })
      .filter((item) => item);

    const handleCheckShg = (filteredStk, status) =>
      convertResponseAsStoryComponentNeeded(filteredStk);

    return (
      <Grid container direction="column">
        {isEditMode ? (
          <Grid container direction="row" alignItems="center">
            <Grid item xs={4}>
              <Typography
                sx={{
                  paddingLeft: theme.spacing(1),
                  ...theme.typography.headlineLabelMediumMedium,
                  color: theme.newPalette.neutrals[20],
                }}
              >
                {content.isRequired ? `${content.title}*` : content.title}
              </Typography>
            </Grid>
            <Grid item xs={8}>
              <CommDisplayModalForm
                items={
                  content.column === 'stakeholderGroups'
                    ? communicationTemporary.stakeholderGroups ?? []
                    : communicationTemporary[content.column] ?? []
                }
                content={content}
                manipulate={manipulate}
                errorText={errors?.stakeholderGroups}
                // @ts-ignore
                handleGetlevel04Ids={handleGetlevel04Ids}
                communicationTemporary={communicationTemporary}
                organizationOptions={organizationOptions}
                hasLocationError={hasLocationError}
              />
            </Grid>
          </Grid>
        ) : content.column === 'stakeholderGroups' ? (
          <DetailsRowItemScrollable
            label={stakeholderGroupsRowLabel}
            items={handleCheckShg(filteredStk as IStakeholderOptionData[], false)}
            isLoading={filteredStk === undefined}
            sxItemLabelBoxProps={{
              width: {
                md: theme.spacing(37.5),
                xs: theme.spacing(37.5),
                xl: theme.spacing(54.5),
                lg: theme.spacing(47.5),
                sm: theme.spacing(37.5),
              },
            }}
          />
        ) : (
          <Grid container direction="row" alignItems="center">
            <Grid item xs={4}>
              <Typography
                sx={{
                  paddingLeft: theme.spacing(1),
                  ...theme.typography.headlineLabelMediumMedium,
                  color: theme.newPalette.neutrals[20],
                }}
              >
                {content.isRequired ? `${content.title}*` : content.title}
              </Typography>
            </Grid>
            <Grid item xs={8} alignItems="left" sx={{ paddingLeft: theme.spacing(1) }}>
              <WrapWithTextPill
                value={itemNames?.filter((item): item is string => item !== null) ?? []}
                attribute={content.column}
              />
            </Grid>
          </Grid>
        )}

        <CustomDivider />
      </Grid>
    );
  }
  if (content.editMode === EditModeEnum.MULTISELECT || content.editMode === EditModeEnum.SELECT) {
    const isMultiselect = content.editMode === EditModeEnum.MULTISELECT;

    // use the already existing selectable options if they exist, if not, create new set
    const selectOptions = content.selectableOptions
      ? content.selectableOptions
      : (content.selectOptions?.map((item, index) => ({
          id: `${index + 1}`,
          value: item,
          name: item,
        })) as IOption[]) ?? [];

    const defaultValues = communicationTemporary?.[content.column];
    const defaultMultiSelected = selectOptions.filter((i) => defaultValues?.includes(i.value));
    const defaultSingleSelected = selectOptions.filter((i) => defaultValues === i.value);
    const hasValue = !(!defaultValues || defaultValues?.length === 0);
    const defaultSelected = isMultiselect ? defaultMultiSelected : defaultSingleSelected;

    const mapColTitleToErrors = (colTitle: string) => {
      if (colTitle === 'stakeholderGroups') {
        return errors?.stakeholderGroups;
      }
      if (colTitle === 'changeImpacts') {
        return errors?.changeImpacts;
      }
      if (colTitle === 'priority') {
        return errors?.priority;
      }
      return '';
    };

    return (
      <DetailsDetailsRowItem
        defaultSelection={defaultSelected}
        key={content.column}
        selectMode={!isMultiselect}
        multiSelectMode={isMultiselect}
        freeTextMode={false}
        columnTitle={content.title || ''}
        options={selectOptions}
        isRequired={content.isRequired || false}
        isEditMode={isEditMode}
        isDisabled={!hasValue}
        handleSelect={(selected) => {
          handleFieldChange(
            content.column,
            isMultiselect
              ? selected.map(
                  (value) => selectOptions.find((option) => option.value === value)?.value || ''
                )
              : selectOptions.find((option) => option.value === selected[0])?.value || ''
          );
        }}
        statusSelect={false}
        hasError={
          errors
            ? !!mapColTitleToErrors(content.column)
            : !isErrorFree && defaultSelected.length === 0 && content.isRequired
        }
      />
    );
  }
  if (content.editMode === EditModeEnum.MULTIFREETEXT) {
    const defaultValue =
      communicationTemporary?.[content.column] &&
      communicationTemporary?.[content.column].length > 0
        ? communicationTemporary?.[content.column].join(';')
        : undefined;
    return (
      <DetailsDetailsRowItem
        freeTextValue={defaultValue}
        multiFreeTextValue={communicationTemporary?.[content.column]}
        key={content.column}
        selectMode={false}
        multiSelectMode={false}
        freeTextMode
        columnTitle={content.title || ''}
        options={[]}
        isRequired={content.isRequired || false}
        isEditMode={isEditMode}
        isDisabled={
          !communicationTemporary[content.column] ||
          communicationTemporary?.[content.column]?.length === 0
        }
        handleTextchange={(value) => {
          const array = value.length > 0 ? value.split(';') : [];
          handleFieldChange(content.column, array);
        }}
        placeholder={content.placeholder || `Enter ${content.title}`}
        isTextLink={false}
        hasError={!isErrorFree && !defaultValue && content.isRequired}
        characterLimit={content.characterLimit}
      />
    );
  }

  const textValue = communicationTemporary?.[content.column];
  const hasPercentage = !!(content.suffix && textValue?.includes('%'));
  const freeTextValue =
    !isEditMode && content.suffix && !hasPercentage && textValue
      ? `${textValue}${content.suffix}`
      : textValue;

  const floatValue = parseFloat(textValue);
  const hasPercentageError =
    content.column === 'engagement' && floatValue !== undefined && textValue
      ? !!(
          (!Number.isNaN(floatValue) && floatValue > 100) ||
          floatValue < 1 ||
          !/^\d+$/.test(textValue)
        )
      : false;

  // for text fields
  return (
    <DetailsDetailsRowItem
      key={content.column}
      selectMode={false}
      multiSelectMode={false}
      freeTextMode
      columnTitle={content.title || ''}
      options={[]}
      isRequired={content.isRequired || false}
      isEditMode={isEditMode}
      isDisabled={
        !communicationTemporary[content.column] ||
        communicationTemporary[content.column].length === 0
      }
      handleTextchange={(value) => {
        handleFieldChange(content.column, value);
      }}
      freeTextValue={freeTextValue}
      placeholder={content.placeholder || `Enter ${content.title}`}
      isTextLink={false}
      hasError={(!isErrorFree && !textValue && content.isRequired) || hasPercentageError}
      errorMessage={hasPercentageError ? placeholders.engagement.error : ''}
      characterLimit={content.characterLimit}
      errors={errors}
    />
  );
};

export default AttributeTable;
