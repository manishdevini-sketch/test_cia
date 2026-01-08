// mui
import { Grid, Typography, Checkbox, Stack, Box, SxProps, Divider } from '@mui/material';

// icons
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

// components
import { RoundedButton } from 'src/stories/components/Button';

interface AddAttributesListProps {
  title?: string;
  subtitle?: string;
  nameMapping: object;
  checked: string[];
  handleButtonClick: () => void;
  handleCheckboxClick: (entry: string) => void;
  sx?: SxProps;
  numColumns?: number;
}

export default function AddAttributesList(props: AddAttributesListProps) {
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
  return (
    <Box
      sx={{
        boxShadow: 24,
        borderRadius: '8px',
        paddingTop: 4,
        px: 4,
        position: 'absolute',
        left: '0',
        right: '0',
        background: '#F2F2F2',
        zIndex: 10,
        ...sx,
      }}
    >
      <Stack justifyContent={'space-between'}>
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
                fontFamily: 'Graphik, Verdana',
                fontStyle: 'normal',
                fontWeight: '500',
                fontSize: '20px',
                lineHeight: '22px',
                color: '#505050',
                paddingBottom: '42px',
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                fontFamily: 'Graphik, Verdana',
                fontStyle: 'normal',
                fontWeight: '600',
                fontSize: '18px',
                lineHeight: '44px',
                color: '#505050',
              }}
            >
              {subtitle}
            </Typography>
          </Stack>
        </Stack>

        {/* Checkbox Grid comes here */}
        <Grid container pb={2}>
          {Object.entries(nameMapping).map(([key, value]) => (
            <Grid
              key={`${key}`}
              item
              xs={Math.floor(12 / numColumns)}
              style={{ paddingBottom: '20px' }}
            >
              <Checkbox
                checked={checked.includes(key)}
                onClick={() => handleCheckboxClick(key)}
                icon={<CheckboxIconDropDown />}
                checkedIcon={<CheckboxCheckedIconDropDown />}
              />
              <Typography
                display="inline"
                sx={{
                  fontFamily: 'Graphik, Verdana',
                  fontStyle: 'normal',
                  fontWeight: checked.includes(key) ? '550' : '500',
                  fontSize: '14px',
                  lineHeight: '22px',
                  color: checked.includes(key) ? '#4F4B53' : '#837F89',
                }}
              >
                {value}
              </Typography>
            </Grid>
          ))}
        </Grid>

        {/* default exit options */}
        <Divider
          style={{
            padding: '27px',
            marginLeft: '11px',
            marginRight: '11px',
            marginBottom: '27px',
          }}
        />
        <Box
          display="flex"
          justifyContent="center"
          style={{
            paddingBottom: '35px',
          }}
        >
          <RoundedButton
            text="Apply and close"
            handleClick={handleButtonClick}
            sx={{ widht: 'auto' }}
            iconStyle={{}}
          />
        </Box>
      </Stack>
    </Box>
  );
}
