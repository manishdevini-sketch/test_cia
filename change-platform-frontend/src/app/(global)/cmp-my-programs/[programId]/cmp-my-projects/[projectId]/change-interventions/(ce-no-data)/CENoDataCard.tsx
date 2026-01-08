// mui
import { Stack, Typography, styled } from '@mui/material';

// components
import { FilledButton } from 'src/stories/components/Button';

// assets
import { SpreadSheetArrowIcon } from 'src/assets';

const StyledStack = styled(Stack)(({ theme }) => ({
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  padding: '75px 210px',
  borderRadius: theme.palette.cmp.cardBorderRadius,
  backgroundColor: theme.palette.grey[75],
}));

const StyledTitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.grey[450],
  fontFamily: theme.typography.fontFamily,
  ...theme.typography.headlineSection,
}));

const StyledDescription = styled(Typography)(({ theme }) => ({
  color: theme.palette.grey[450],
  fontFamily: theme.typography.fontFamily,
  ...theme.typography.textSection,
}));

interface ICENoDataCard {
  hasIcon?: boolean;
  title: string;
  description: string;
  link: string;
  buttonTitle?: string;
  buttonIcon?: string;
}

export const CENoDataCard = ({
  hasIcon,
  title,
  description,
  buttonTitle,
  buttonIcon,
  link,
}: ICENoDataCard) => (
  <StyledStack>
    {hasIcon && (
      <SpreadSheetArrowIcon sx={{ width: '100px', height: '100px', marginBottom: '42px' }} />
    )}
    <StyledTitle mb={2.5}>{title}</StyledTitle>
    <StyledDescription mb={4}>{description}</StyledDescription>
    {buttonTitle && (
      <FilledButton link={link} endIcon={buttonIcon}>
        {buttonTitle}
      </FilledButton>
    )}
  </StyledStack>
);
