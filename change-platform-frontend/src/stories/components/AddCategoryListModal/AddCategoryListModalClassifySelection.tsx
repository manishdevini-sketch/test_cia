// react
import { Dispatch, SetStateAction } from 'react';

// mui
import { useTheme, Stack, SxProps, Typography, FormControlLabel } from '@mui/material';

// types
import { IOption } from 'src/@types/option';
import { FormError, ModalForm } from 'src/stories/components/AddCategoryListModal/types';

// components
import { Pill } from 'src/stories/components/Display';
import { RadioButtonItem } from 'src/stories/components/RadioButtonItem';
import { Notification, NotificationAlert, SIZES } from 'src/stories/components/Notification';

interface AddCategoryListModalClassifySelectionProps {
  title: string;
  keyName: string;
  options: IOption[];
  description: string;
  selected: string | null;
  errors: FormError;
  setForm: Dispatch<SetStateAction<ModalForm>>;
  setErrors: Dispatch<SetStateAction<FormError>>;
  sx?: SxProps;
}

export default function AddCategoryListModalClassifySelection({
  title,
  keyName,
  options,
  description,
  selected,
  errors,
  setForm,
  setErrors,
  sx,
}: AddCategoryListModalClassifySelectionProps) {
  const theme = useTheme();

  const modalPerception = (pilllabel: string) => {
    let pillTheme = {
      backgroundColor: theme.newPalette.grey[90],
      color: theme.newPalette.grey[30],
    };
    let [pillBackgroundColor, pillColor] = [pillTheme.backgroundColor, pillTheme.color];

    switch (pilllabel) {
      case options[0].name:
        [pillBackgroundColor, pillColor] = [
          theme.newPalette.success[90],
          theme.newPalette.success[30],
        ];
        break;
      case options[1].name:
        [pillBackgroundColor, pillColor] = [
          theme.newPalette.warning.yellow[90],
          theme.palette.cmp.brown,
        ];
        break;
      case options[2].name:
        [pillBackgroundColor, pillColor] = [
          theme.newPalette.alert[90],
          theme.newPalette.alert[100],
        ];
        break;
      case options[3].name:
        [pillBackgroundColor, pillColor] = [
          theme.palette.grey[1950],
          theme.newPalette.neutrals[30],
        ];
        break;
      default:
    }

    pillTheme = {
      backgroundColor: pillBackgroundColor,
      color: pillColor,
    };

    return pillTheme;
  };

  const handleChange = (option: IOption) => {
    setForm((prevVal) => ({ ...prevVal, [keyName]: option.id }));
    setErrors((prevErrors) => ({ ...prevErrors, [keyName]: undefined }));
  };

  return (
    <Stack
      sx={{
        backgroundColor: theme.newPalette.common.white,
        padding: `${theme.spacing(3)} ${theme.spacing(2)}`,
        rowGap: theme.spacing(3),
        borderRadius: theme.spacing(2),
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        display: 'inline-flex',
        width: '100%',
        ...sx,
      }}
    >
      <Typography sx={{ ...theme.newTypography.title.h5, color: theme.newPalette.texts[20] }}>
        {title}
      </Typography>
      {keyName in errors && errors[keyName] && (
        <Notification
          title={errors[keyName] ?? ''}
          state={NotificationAlert.ALERT}
          size={SIZES.SMALL}
          sx={{
            width: 'unset',
          }}
        />
      )}
      <Stack rowGap={theme.spacing(1)}>
        {options.map((option) => (
          <FormControlLabel
            sx={{
              alignSelf: 'flex-start',
              pl: theme.spacing(1),
            }}
            key={option.id}
            control={
              <RadioButtonItem
                checked={selected === option.id}
                onClick={() => handleChange(option)}
                value={option.id}
                sx={{
                  columnGap: theme.spacing(1),
                  color: 'gray',
                }}
              />
            }
            label={
              <Pill
                label={option.name}
                endIcon={option.icon}
                sx={{
                  backgroundColor: modalPerception(option.name).backgroundColor,
                  color: modalPerception(option.name).color,
                  padding: theme.spacing(0.75, 1.5),
                  '& .MuiChip-deleteIcon': {
                    width: '16px',
                    height: '16px',
                    color: modalPerception(option.name).color,
                    ml: theme.spacing(0.5),
                    mr: 0,
                  },
                  '& .MuiChip-label': {
                    margin: 0,
                  },
                  '&:focus-visible': {
                    backgroundColor: modalPerception(option.name).backgroundColor,
                    outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
                    outlineOffset: theme.spacing(0.5),
                  },
                }}
              />
            }
          />
        ))}
      </Stack>
      <Typography
        sx={{ ...theme.newTypography.label.regular.s, color: theme.newPalette.common.black }}
      >
        {description}
      </Typography>
    </Stack>
  );
}
