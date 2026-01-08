// mui
import { ButtonBase, SxProps, Typography, styled, Box } from '@mui/material';

// icon
import ChipCloseIcon from 'src/icons/chipCloseIcon';

// component
import { CustomChip } from 'src/stories/components/CustomChip';

const ButtonText = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.grey[20],
  ...theme.newTypography.label.regular.l,
}));

const StyledButtonBase = styled(ButtonBase)(({ theme }) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.newPalette.action.focus}`,
    outlineOffset: theme.spacing(0.5),
    borderRadius: theme.shape.borderRadius,
  },
}));

export interface ChipListProps {
  content: string[];
  buttonText?: string;
  textPillStyle?: SxProps;
  closeIconColor?: string;
  onButtonClick?: () => void;
  onDelete?: (word: string) => void;
  sx?: SxProps;
}

function ChipList({
  content,
  buttonText,
  textPillStyle,
  closeIconColor,
  onButtonClick,
  onDelete,
  sx,
}: ChipListProps) {
  if (content.length === 0) {
    return <></>;
  }
  return (
    <Box sx={{ display: 'flex', ...sx }}>
      {content.map((word) => (
        <Box
          key={`tag-div-${word}`}
          style={{
            padding: '4px 8px 4px 0px ',
          }}
        >
          <CustomChip
            sx={textPillStyle}
            deleteIcon={
              <div style={{ padding: '8px', display: 'flex' }}>
                <ChipCloseIcon color={closeIconColor} />
              </div>
            }
            onDelete={() => onDelete?.(word)}
            label={word}
            onKeyDown={(e) => {
              if (onDelete !== undefined && e.key === 'Enter') {
                onDelete?.(word);
              }
            }}
          />
        </Box>
      ))}

      {buttonText && (
        <StyledButtonBase
          onClick={onButtonClick}
          onKeyDown={(e) => {
            if (onButtonClick !== undefined && e.key === 'Enter') {
              onButtonClick();
            }
          }}
        >
          <ButtonText>{buttonText}</ButtonText>
        </StyledButtonBase>
      )}
    </Box>
  );
}

export default ChipList;
