// TODO: fix linting error no useless fragments
/* eslint-disable react/jsx-no-useless-fragment */

'use client';

// mui
import { Grid, SxProps, useTheme, Typography, Link, Stack } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';

// custom components
import { CustomDivider } from 'src/stories/components/CustomDivider';
import { SelectComponent } from 'src/stories/components/Select/Select';
import InputField from '@/stories/components/InputField/InputField';

// icons
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';
import { CustomChip } from 'src/stories/components/CustomChip';

// types
import { IOption } from 'src/@types/option';

// utils
import { ErrorsInterface } from 'src/utils/validate';

interface IDetailsDetailsRowItemProps {
  selectMode?: boolean;
  multiSelectMode?: boolean;
  freeTextMode?: boolean;
  columnTitle: string;
  options: IOption[];
  isRequired: boolean;
  isEditMode?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleSelect?: (value: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleTextchange?: (value: any) => void;
  statusSelect?: boolean;
  sx?: SxProps;
  defaultSelection?: IOption[];
  placeholder?: string;
  freeTextValue?: string;
  isTextLink?: boolean;
  isMultiLink?: boolean;
  multiFreeTextValue?: string[];
  isDisabled?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  openInNewTab?: boolean;
  overrideLink?: string;
  characterLimit?: number;
  errors?: ErrorsInterface;
}

const FreeTextDisplay = ({
  freeTextValue,
  multiFreeText,
}: {
  freeTextValue?: string;
  multiFreeText?: string[];
}) => {
  const theme = useTheme();

  if (!freeTextValue || freeTextValue?.length === 0 || multiFreeText?.length === 0) {
    return (
      <Stack sx={{ marginLeft: theme.spacing(-0.5) }}>
        <EmptyPlaceholderIcon />
      </Stack>
    );
  }

  if (multiFreeText && multiFreeText.length > 0) {
    return (
      <Stack direction={'row'} flexWrap="wrap">
        {multiFreeText?.map((text) => (
          <CustomChip
            key={text}
            label={text}
            sx={{
              background: theme.palette.cmp.secondaryBlue80,
              color: theme.palette.cmp.secondaryBlue20,
              paddingX: theme.spacing(0.25),
              marginY: theme.spacing(0.5),
              borderRadius: '25px',
              height: 'auto',
              minHeight: '32px',
              marginRight: theme.spacing(1),
            }}
          />
        ))}
      </Stack>
    );
  }
  return (
    <Typography sx={{ ...theme.typography.detailsDetailsFreeText }}>{freeTextValue}</Typography>
  );
};

export const DetailsDetailsRowItem = ({
  selectMode,
  multiSelectMode,
  freeTextMode,
  columnTitle,
  options,
  isRequired,
  isEditMode,
  handleSelect,
  handleTextchange,
  statusSelect,
  placeholder,
  freeTextValue,
  isTextLink = true,
  isMultiLink = false,
  multiFreeTextValue,
  isDisabled,
  sx,
  defaultSelection,
  hasError,
  errorMessage,
  openInNewTab,
  overrideLink,
  characterLimit,
  errors,
}: IDetailsDetailsRowItemProps) => {
  const theme = useTheme();

  const handleChange = (e) => {
    handleTextchange?.(e.target.value);
  };

  const mapColTitleToSchema = (colTitle: string) => {
    if (colTitle === 'Content sources') {
      return errors?.contentSources ?? '';
    }
    if (colTitle === 'Sender/organizer') {
      return errors?.senderOrganizer ?? '';
    }
    if (colTitle === 'Engagement level') {
      return errors?.engagement ?? '';
    }
    if (colTitle === 'Approver') {
      return errors?.approver ?? '';
    }
    if (colTitle === 'Owner') {
      return errors?.owner ?? '';
    }
    if (colTitle === 'Stakeholder groups') {
      return errors?.level04Ids;
    }
    return '';
  };

  const getChangeImpacts = (masterDataCis, selectedOptions) => {
    if (masterDataCis.length) {
      if (selectedOptions.some((selectedCi) => selectedCi.status === 'Descoped')) {
        const unlinkedCis = masterDataCis.filter(
          (eachCis) =>
            eachCis.status === 'Descoped' &&
            selectedOptions.some((selectedCi) => selectedCi.id === eachCis.id)
        );

        return [...unlinkedCis, ...masterDataCis.filter((eachCi) => eachCi.status !== 'Descoped')];
      }
      const nonDescopedCis = masterDataCis.filter((eachCi) => eachCi.status !== 'Descoped');
      return nonDescopedCis;
    }

    return [];
  };
  return (
    <Grid container direction="column">
      <Grid
        container
        direction="row"
        alignItems="center"
        minHeight={'80px'}
        maxHeight={'auto'}
        sx={sx}
      >
        <Grid item xs={4} width={'auto'}>
          <Typography
            sx={{
              paddingLeft: theme.spacing(1),
              ...theme.typography.headlineLabelMediumMedium,
              color: theme.newPalette.neutrals[20],
            }}
          >
            {isRequired ? `${columnTitle}*` : columnTitle}
          </Typography>
        </Grid>
        <Grid item xs={8} width={'auto'}>
          {selectMode && !multiSelectMode && (
            <SelectComponent
              options={options}
              width={232}
              height={48}
              multiple={false}
              statusMode={statusSelect}
              isEditMode={isEditMode}
              hasError={hasError}
              value={defaultSelection?.[0]?.value ? [defaultSelection[0].value] : []}
              onSelect={handleSelect}
              panelMaxWidth={614}
              enableTooltip
            />
          )}

          {!selectMode && multiSelectMode && columnTitle === 'Change impacts' && (
            <SelectComponent
              showSearchBar
              options={getChangeImpacts(options, defaultSelection)}
              width={232}
              height={48}
              multiple
              isEditMode={isEditMode}
              hasError={hasError}
              value={(defaultSelection?.map((option) => option.value) as string[]) || []}
              onSelect={handleSelect}
              panelMaxWidth={614}
              enableTooltip
            />
          )}
          {!selectMode && multiSelectMode && columnTitle !== 'Change impacts' && (
            <SelectComponent
              showSearchBar
              options={options}
              width={232}
              height={48}
              multiple
              isEditMode={isEditMode}
              hasError={hasError}
              value={(defaultSelection?.map((option) => option.value) as string[]) || []}
              onSelect={handleSelect}
              panelMaxWidth={614}
              enableTooltip
            />
          )}
          {!selectMode &&
            !multiSelectMode &&
            freeTextMode &&
            (isEditMode ? (
              <InputField
                name={columnTitle}
                label={''}
                value={freeTextValue as string}
                onChange={handleChange}
                isRequired
                isEditMode
                placeholder={placeholder}
                width={340}
                height={48}
                characterLimit={characterLimit}
                hasError={hasError || !!mapColTitleToSchema(columnTitle)}
                errorMessage={
                  errors
                    ? mapColTitleToSchema(columnTitle)
                    : hasError
                      ? errorMessage || 'This field is required'
                      : ''
                }
                errorIconSx={{
                  // half height of inputfield - half height of icon = 24 - 6
                  top: 18,
                }}
              />
            ) : (
              <Grid
                container
                direction="row"
                alignItems="center"
                sx={{
                  display: 'flex',
                  flexShrink: 0,
                  marginLeft: theme.spacing(2.1),
                }}
              >
                {isTextLink ? (
                  <>
                    {isMultiLink ? (
                      <FreeTextDisplay
                        freeTextValue={freeTextValue}
                        multiFreeText={multiFreeTextValue}
                      />
                    ) : null}
                    {freeTextValue ? (
                      <>
                        <Link
                          target={openInNewTab ? '_blank' : '_self'}
                          rel={openInNewTab ? 'noopener' : ''}
                          href={overrideLink || freeTextValue}
                          color="inherit"
                          underline="always"
                          sx={{
                            ...theme.typography.detailsDetailsFreeTextLink,
                            color: theme.palette.grey[1000],
                            ...(isMultiLink && { marginLeft: theme.spacing(4) }),
                          }}
                        >
                          Go to {freeTextValue}
                        </Link>
                        <OpenInNew
                          sx={{
                            color: theme.palette.grey[850],
                            marginRight: theme.spacing(2),
                            size: '18px',
                            marginLeft: theme.spacing(1),
                          }}
                        />
                      </>
                    ) : null}
                  </>
                ) : (
                  <FreeTextDisplay
                    freeTextValue={
                      columnTitle === 'Approver' || columnTitle === 'Owner'
                        ? freeTextValue?.replace(/\|/g, ',')
                        : freeTextValue
                    }
                    multiFreeText={multiFreeTextValue}
                  />
                )}
              </Grid>
            ))}
        </Grid>
      </Grid>
      <CustomDivider />
    </Grid>
  );
};
