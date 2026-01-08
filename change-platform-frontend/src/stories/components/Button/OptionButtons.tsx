// @mui
import { Button, styled, SxProps, useTheme } from '@mui/material';
import { FilledButton } from 'src/stories/components/Button/FilledButton';

export const OptionStyledButton = styled(Button)(({ theme }) => ({
  height: '34px',
  width: 'auto',
  padding: '16px',
  borderRadius: '28px',
  fontFamily: 'Graphik, Verdana',
  fontSize: '16px',
  fontWeight: theme.newTypography.fontWeightRegular,
  boxShadow: 'none',
}));

interface IOptionButtonsProps {
  labels: string[];
  handleSelect: (label: string) => void;
  sx?: SxProps;
}

export const OptionButtons = ({ labels, handleSelect, sx }: IOptionButtonsProps) => {
  const optionsDivStyle = {
    marginBottom: '16px',
    display: 'inline-block',
    paddingRight: '10px',
  } as React.CSSProperties;
  const theme = useTheme();

  return (
    <div>
      {labels.map((label, i) => (
        <div style={optionsDivStyle} key={`button-${i}-${label}`}>
          <FilledButton
            size="medium"
            onClick={() => handleSelect(label)}
            sx={{
              border: `1px solid ${theme.newPalette.surface[90]}`,
              textTransform: 'none',
              '&:hover': {
                color: theme.newPalette.neutrals[30],
                backgroundColor: theme.newPalette.surface[90],
                border: `1px solid ${theme.newPalette.neutrals[30]}`,
              },
              '&:active': {
                backgroundColor: theme.newPalette.surface[90],
                color: theme.newPalette.neutrals[30],
                border: `1px solid ${theme.newPalette.neutrals[30]}`,
              },
            }}
          >
            {label}
          </FilledButton>
        </div>
      ))}
    </div>
  );
};
