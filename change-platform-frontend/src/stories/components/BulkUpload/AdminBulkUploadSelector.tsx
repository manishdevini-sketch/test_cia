'use client';

// @mui
import { FormControl, Stack, useTheme } from '@mui/material';

// react
import { useEffect, useState } from 'react';

import { IOption } from 'src/@types/option';

// context
import { TemplatesMap, TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// static data
import { manageDataSelector, selectorTitle } from 'src/_cmp_static/_cmp_bulk_upload';

// Component
import { SelectComponent } from '@/stories/components/Select/Select';

export interface IAdminBulkUploadSelector {
  templates?: any[];
  activePage: TopicsEnum;
}

type CommonSelectProps = {
  id: string;
  isDisabled: boolean;
  titleText: string;
  value: string;
  onSelect: (value: string[]) => void;
  options: IOption[];
  inputLabel: string;
  customWidth?: number;
  customHeight?: number;
  panelMaxWidth?: number;
  omitSort?: boolean;
};

const CommonSelectComponent = ({
  id,
  isDisabled,
  titleText,
  value,
  onSelect,
  options,
  inputLabel,
  customWidth,
  customHeight,
  panelMaxWidth,
  omitSort,
}: CommonSelectProps) => {
  const theme = useTheme();

  const selectButtonSize = { width: 334, height: 48 };

  const formSxProps = {
    backgroundColor: theme.newPalette.common.white,
    m: theme.spacing(0.5, 0, 0, 0),
  };

  const menuListProps = {
    backgroundColor: theme.newPalette.common.white,
    padding: `${theme.spacing(2)} ${theme.spacing(1)}`,
  };

  const scrollSxProps = {
    backgroundColor: theme.newPalette.common.white,
  };

  const searchSxProps = {
    backgroundColor: theme.newPalette.common.white,
    marginRight: theme.spacing(0.01),
    input: {
      '& .MuiInputBase-input': {
        color: theme.newPalette.texts[44],
      },
      '&::placeholder': {
        color: theme.newPalette.texts[44],
        fontSize: theme.spacing(1.75),
      },
    },

    '& .MuiSvgIcon-root svg': {
      color: theme.newPalette.texts[60],
    },
  };

  const menuListSxProps = {
    backgroundColor: theme.newPalette.common.white,
    '&:hover': {
      backgroundColor: theme.newPalette.blue[95],
      borderRadius: theme.spacing(0.5),
    },
    padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
    margin: `${theme.spacing(1)} 0`,
  };

  const inputLabelSxProps = {
    padding: `${theme.spacing(0.5)} 0`,
    marginTop: theme.spacing(-1),
  };

  const titleSxProps = { height: theme.spacing(2), marginLeft: 0 };

  return (
    <SelectComponent
      key={id}
      titleText={titleText}
      inputLabel={inputLabel}
      value={[value]}
      onSelect={onSelect}
      options={options}
      width={selectButtonSize.width}
      height={selectButtonSize.height}
      multiple={false}
      isDisabled={isDisabled}
      isEditMode
      isRequired
      enableTooltip
      showSearchBar={!titleText.includes('Topic')}
      omitSort={omitSort}
      formControlSxProps={formSxProps}
      menuListProps={menuListProps}
      scrollSxProps={scrollSxProps}
      menuListSxProps={menuListSxProps}
      searchSxProps={searchSxProps}
      customWidth={customWidth}
      customHeight={customHeight}
      panelMaxWidth={panelMaxWidth}
      inputLabelSxProps={inputLabelSxProps}
      titleSxProps={titleSxProps}
    />
  );
};

export const AdminBulkUploadSelector = ({ activePage, ...restProps }: IAdminBulkUploadSelector) => {
  const theme = useTheme();

  useEffect(() => {
    updateSelectedAdminTemplate('');
  }, []);

  const { selectedAdminTemplate, updateSelectedAdminTemplate } = useBulkUploadModal();

  const templates: any[] = Object.keys(TemplatesMap).map((key) => ({
    id: TemplatesMap[key].id,
    name: TemplatesMap[key].value,
    value: key,
  }));

  const handleTemplateChange = (selectedValue) => {
    const selected = templates.find((template) => template.value === selectedValue[0]);
    updateSelectedAdminTemplate(selected ? selected.value : '');
  };

  return (
    <Stack
      sx={{
        backgroundColor: theme.newPalette.common.white,
        padding: theme.spacing(2, 3, 3, 3),
        borderRadius: theme.spacing(2),
      }}
    >
      <Stack direction="row" rowGap={2} justifyContent={'space-between'} id="bulkselector1">
        <FormControl aria-label={manageDataSelector.programAltText} sx={{ margin: 0 }}>
          <CommonSelectComponent
            id={`program-${templates.length}`}
            titleText={selectorTitle.adminTemplateSelectorTitle}
            inputLabel="Select a template"
            value={selectedAdminTemplate}
            isDisabled={false}
            options={templates}
            onSelect={handleTemplateChange}
            omitSort
            customWidth={334}
            customHeight={356}
            panelMaxWidth={334}
          />
        </FormControl>
      </Stack>
    </Stack>
  );
};
