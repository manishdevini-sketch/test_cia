// mui
import { Grid, Typography, Checkbox, Stack, Box, SxProps, Divider, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { RoundedButton } from 'src/stories/components/Button';

interface CheckboxListProps {
  title?: string;
  subtitle?: string;
  nameMapping: object;
  checked: string[];
  handleButtonClick: () => void;
  handleCheckboxClick: (entry: string) => void;
  sx?: SxProps;
  numColumns?: number;
}

export default function CheckboxList(props: CheckboxListProps) {
  const {
    title,
    subtitle,
    nameMapping,
    checked,
    handleButtonClick,
    handleCheckboxClick,
    sx,
    numColumns = 2,
  } = props;
  const theme = useTheme();

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: '8px',
        p: 4,
        ...sx,
      }}
    >
      <Stack spacing={1} justifyContent={'space-between'} mb={2}>
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent={'space-between'}
          mb={2}
        >
          <Stack justifyContent={'space-around'} alignContent={'center'} justifyItems={'center'}>
            <Typography
              sx={{
                mt: 2.5,
                ...theme.typography.checkboxTitle,
                color: theme.palette.grey[750],
                paddingBottom: '0px',
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                ...theme.typography.checkboxSubtitle,
                color: theme.palette.grey[750],
              }}
            >
              {subtitle}
            </Typography>
          </Stack>
          <Iconify icon={'material-symbols:tune'} width={'75px'} height={'75px'} padding={'12px'} />
        </Stack>

        {/* Checkbox Grid comes here */}
        <Grid container spacing={3} pb={2}>
          {Object.entries(nameMapping).map(([key, value]) => (
            <Grid key={`${key}`} item xs={Math.floor(12 / numColumns)}>
              <Checkbox checked={checked.includes(key)} onClick={() => handleCheckboxClick(key)} />{' '}
              {value}
            </Grid>
          ))}
        </Grid>

        <Divider />

        <Box display="flex" justifyContent="center">
          <RoundedButton
            icon={'material-symbols:save'}
            text="Save"
            handleClick={handleButtonClick}
            sx={{ widht: 'auto', m: 1 }}
            iconStyle={{}}
          />
        </Box>
      </Stack>
    </Box>
  );
}
