'use client';

// @mui
import { Box, Stack, useMediaQuery, useTheme } from '@mui/material';

// react
import { useEffect } from 'react';

// context
import { TemplatesMap, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// types
import { IOption } from 'src/@types/option';

// static data
import { selectorTitle } from 'src/_cmp_static/_cmp_bulk_upload';

// Component
import { CommonSelectComponent } from '@/stories/components/BulkUploadV2/BulkUploadSelector';
import useRoles from 'src/hooks/useRoles';
import { EnterpriseEditorAccess } from 'src/auth/role-access-groups';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setShowErrorWarningModal,
  setOnConfirmCallback,
  setIsExportError,
} from 'src/redux/slices/bulkUpload';

export const BulkUploadSelectorContainer = ({ isXlUp, isLgUp, isMdUp, children }) => {
  const theme = useTheme();
  return (
    <Box width={isXlUp ? 1214 : isLgUp ? 974 : isMdUp ? 728 : 728}>
      <Stack
        sx={{
          backgroundColor: theme.newPalette.neutrals[20],
          padding:
            isXlUp || isLgUp ? theme.spacing(2, 3, 3, 3) : theme.spacing(1.5, 2.25, 2.25, 2.25),
          borderRadius: theme.spacing(2),
          width: '100%',
        }}
      >
        {children}
      </Stack>
    </Box>
  );
};

export const BulkUploadAdminSelector = () => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const isXlUp = useMediaQuery(theme.breakpoints.up('xl')); // >= 1920px
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg')); // >= 1440px
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // >= 1024px

  const { selectedAdminTemplate, updateSelectedAdminTemplate } = useBulkUploadModal();
  const { hasUploadError, isErrorFileDownloaded, isErrorFileName } = useSelector(
    (propState: TRootState) => propState.bulkUpload
  );

  useEffect(() => {
    updateSelectedAdminTemplate('');
    return () => {
      updateSelectedAdminTemplate('');
    };
  }, []);

  const { roleProvidesAccess } = useRoles();

  const templates: IOption[] = Object.keys(TemplatesMap)
    // .filter((key) => {
    //   if (key === 'CLIENTCONSENT' && roleProvidesAccess(EnterpriseEditorAccess)) {
    //     return false;
    //   }
    //   return true;
    // })
    .map((key) => ({
      id: TemplatesMap[key].id,
      name: TemplatesMap[key].value,
      value: key,
    }));

  const handleTemplateChange = (selectedValue) => {
    const selected = templates.find((template) => template.value === selectedValue[0]);

    if (hasUploadError && isErrorFileName != null && !isErrorFileDownloaded) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(
        setOnConfirmCallback(() => {
          updateSelectedAdminTemplate(selected ? selected.value : '');
          setIsExportError(false);
        })
      );
    } else {
      updateSelectedAdminTemplate(selected ? selected.value : '');
      dispatch(setIsExportError(false));
    }
  };

  return (
    <BulkUploadSelectorContainer isXlUp={isXlUp} isLgUp={isLgUp} isMdUp={isMdUp}>
      <Box
        sx={{
          width: 399,
          [theme.breakpoints.down('lg')]: {
            width: 399,
          },
          [theme.breakpoints.down('lg')]: {
            width: 326,
          },
        }}
      >
        <CommonSelectComponent
          id={`program-${templates.length}`}
          titleText={selectorTitle.adminTemplateSelectorTitle}
          inputLabel="Select a topic"
          value={selectedAdminTemplate}
          isDisabled={false}
          options={templates}
          onSelect={handleTemplateChange}
          omitSort
          customWidth={isXlUp ? 399 : isLgUp ? 399 : isMdUp ? 300 : 399}
          customHeight={376}
          panelMaxWidth={isXlUp ? 399 : isLgUp ? 399 : isMdUp ? 326 : 326}
          bulkUploadSelectorSearch={false}
          selectSxProps={{
            [theme.breakpoints.down('lg')]: {
              height: 38,
            },
          }}
          labelSxProps={{
            [theme.breakpoints.down('lg')]: {
              marginTop: theme.spacing(-1.25),
              fontSize: theme.spacing(1.875),
            },
          }}
          showSearchBar
          optionsSxProps={{ marginRight: theme.spacing(1) }}
          placeholder="Search option name"
          removeOptional
        />
      </Box>
    </BulkUploadSelectorContainer>
  );
};
