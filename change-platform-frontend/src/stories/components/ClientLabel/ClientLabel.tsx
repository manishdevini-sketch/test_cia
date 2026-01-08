'use client';

import { Box, Grid, Typography, Theme, useTheme, Divider } from '@mui/material';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';
import { SquareForeshadowIcon } from 'src/icons/detailIcons';

import { useEffect, useState } from 'react';
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';
import { Notification, NotificationAlert, SIZES } from '@/stories/components/Notification';
import InputField from 'src/stories/components/InputField/InputField';
import { ClientLabelDetailValidationSchema } from 'src/validator/forms/client-label';
import { ZodError } from 'zod';
import { ClientLabelType } from 'src/@types/client-label';

export interface ErrorsInterface {
  [key: string]: string;
}

const titleTextStyle = (theme: Theme) => ({
  color: theme.newPalette.neutrals[20],
  fontFamily: 'Graphik, Verdana',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: '500',
  lineHeight: '18px',
  alignItems: 'center',
});

const headerTextStyle = (theme: Theme) => ({
  color: theme.newPalette.neutrals[20],
  fontFamily: 'Graphik, Verdana',
  fontSize: '16px',
  fontStyle: 'normal',
  fontWeight: '600',
  lineHeight: '18px',
  alignItems: 'center',
});

export const ClientLabel = ({

}) => {
  const theme = useTheme();
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [errors, setErrors] = useState<ErrorsInterface>({});
  const [form, Setform] = useState<ErrorsInterface>({});

  const [isErrorFree, setIsErrorFree] = useState<boolean>(true);
  const [onUpdtedSuccess, setOnUpdtedSuccess] = useState<boolean>(false);
  const [onCreationFailedAPI, setOnCreationFailedAPI] = useState<boolean>(false);
  const [clientLabelList, setClientLabelList] = useState<ClientLabelType[]>([]);
  const onFormChange = ({ value, name }) => {
    Setform({ ...form, [name]: value });
    clearErrorField(name);
  }
  const categories = { '0': 'Location', '3': 'Organization Heirarchy', '7': 'Business Process heirarchy' };
  const { clientLabel, mutateClientLabel, updateClientLabel, isLoadingUpdateClientLabel } = useClientLabel();

  useEffect(() => {
    Setform({ ...clientLabel });
    const list = Object.keys(clientLabel).map((field) => ({
      field,
      labelName: clientLabel[field],
    }));
    setClientLabelList(list);
  }, [clientLabel]);
  const cancelEditMode = () => {
    setIsEditMode(!isEditMode)
    onSetToDefault();
  }
  const hanleSave = async () => {
    try {
      ClientLabelDetailValidationSchema.parse(form);
      setErrors({});
      const clientLabelListUpdated: ClientLabelType[] = [];
      clientLabelList.forEach((label) => {
        clientLabelListUpdated.push({
          field: label.field.charAt(0).toUpperCase() + label.field.slice(1),
          labelName: form[label.field]
        })
      })
      try{
        await updateClientLabel({
          "data": clientLabelListUpdated
        })
        onSetToDefault();
        setOnUpdtedSuccess(true);
        setTimeout(()=>{
          setOnUpdtedSuccess(false);
        },5000)
        setIsEditMode(false);
      }
      catch(e){
        setOnCreationFailedAPI(true);
        setTimeout(()=>{
          setOnCreationFailedAPI(false);
        },5000)
      }
      

    } catch (e) {
      if (e instanceof ZodError) {
        const fieldErrors: { [key: string]: string } = {};
        e.errors.forEach((error) => {
          fieldErrors[error.path.join('.')] = error.message;
        });
        scrollToError(fieldErrors);
      }
    }

  }

  const clearErrorField = (name: string) => {
    if (errors[name]) {
      setErrors((prevErrors) => {
        const { [name]: _removedError, ...rest } = prevErrors;
        return rest;
      });
    }
  };

  useEffect(() => {
    if (errors) {
      setIsErrorFree(false);
    }
    setIsErrorFree(true);
  }, [errors]);

  const scrollToError = (errorFields: ErrorsInterface) => {
    setErrors(errorFields);
    const firstErrorField = Object.keys(errorFields)[0];
    if (firstErrorField) {
      setTimeout(() => {
        const errorElement = document.querySelectorAll('.Mui-error');
        if (errorElement) {
          errorElement[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 0);
    }
  };

  const onSetToDefault = () => {
    setErrors({});
    const errorElement = document.querySelectorAll('#client-label-update-model');
    if (errorElement) {
      errorElement[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    mutateClientLabel();
  }

  return (
    <Box id="client-label-update-model">
      <DetailsDetailsSection
        icon={<SquareForeshadowIcon />}
        title="Client Label"
        isRequired
        isEditMode={isEditMode}
        handleClick={cancelEditMode}
        showInfoIcon={false}
        showEditIcon={!isEditMode}
        isErrorFree={isErrorFree}
      >
        { onUpdtedSuccess && <Grid container item xs={12} style={{marginBottom:theme.spacing(2)}}>
          <Notification
            title={'Successfully Updated'}
            state={NotificationAlert.SUCCESS}
            size={SIZES.SMALL}
            sx={{
              width: 'unset',
            }}
          />
        </Grid>}
        { onCreationFailedAPI && <Grid container item xs={12} style={{marginBottom:theme.spacing(2)}}>
          <Notification
            title={'Network Error'}
            state={NotificationAlert.ALERT}
            size={SIZES.SMALL}
            sx={{
              width: 'unset',
            }}
          />
        </Grid>}
        <Grid container>
          
          {clientLabelList.map((content, index) => (
            <Box
              key={`attributes-box-${content.field}`}
              style={{ height: 'fit-content', display: 'contents' }}
            >
              {categories[index] &&
                <Grid container item xs={12} alignItems="center" alignContent="center" style={{ marginBottom: "10px", marginTop: index !== 0 ? "20px" : "0px" }}>
                  <Typography sx={headerTextStyle}>
                    {categories[index]}
                  </Typography>
                </Grid>
              }
              <Grid container item xs={12} alignItems="center" alignContent="center" display="contents">

                <Grid container direction="row" p="12px">
                  {/* title element */}
                  <Grid item xs={4}>
                    <Typography sx={titleTextStyle}>
                      {`${content.field.charAt(0).toUpperCase() + content.field.slice(1)}${'*'}`}
                    </Typography>
                  </Grid>
                  {/* input fields or displayed values element */}
                  <Grid container item xs={8}>
                    {isEditMode ?
                      <>
                        <InputField
                          keyName={content.field}
                          name={content.field}
                          label={''}
                          value={form[content.field]}
                          onChange={(e) => {
                            const { name, value } = e.target;
                            onFormChange?.({ name, value });
                          }}
                          isRequired={true}
                          isEditMode
                          placeholder={""}
                          width={232}
                          height={48}
                          characterLimit={50}
                          hasError={!!errors?.[content.field]}
                          errorMessage={errors?.[content.field] ?? undefined}
                          errorIconSx={{
                            top: theme.spacing(2),
                            right: theme.spacing(1.25),
                          }}
                        />
                      </>
                      :
                      <Typography>{content.labelName}</Typography>

                    }
                  </Grid>
                </Grid>

              </Grid>
            </Box>
          ))}
        </Grid>
        <Grid container xs={12} justifyContent="flex-end">
          {isEditMode &&
            <>
              <Grid style={{ paddingLeft: "10px" }}>
                <OutlinedButton onClick={cancelEditMode} size="small">
                  Cancel
                </OutlinedButton>
              </Grid>
              <Grid style={{ paddingLeft: "10px" }}>
                <FilledButton onClick={hanleSave} size="small" disabled={isLoadingUpdateClientLabel}>
                  Save
                </FilledButton>
              </Grid>
              <Grid style={{ paddingLeft: "10px" }}>
                <FilledButton onClick={() => onSetToDefault()} size="small" >
                  Reset
                </FilledButton>
              </Grid>
            </>
          }
        </Grid>
      </DetailsDetailsSection>
    </Box>
  );
};
