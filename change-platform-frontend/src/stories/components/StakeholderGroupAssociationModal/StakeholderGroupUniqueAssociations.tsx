// @mui
import { Grid, Stack, styled, Typography } from '@mui/material';

type SHGUniqueAssociationsProps = {
  header: string;
  ciOptions: string[];
  commsOptions: string[];
};

const StyledWrapper = styled(Stack)(({ theme }) => ({
  minHeight: '397px',
  maxHeight: '397px',
  backgroundColor: theme.newPalette.common.white,
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
}));

const StyledHeader = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h4,
}));

const StyledSubHeader = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h5,
  paddingBottom: theme.spacing(1.5),
}));

const StyledList = styled(Stack)(({ theme }) => ({
  ...theme.newTypography.body.regular.s,
  px: theme.spacing(1.5),
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  overflowWrap: 'anywhere',
}));

const OptionsContainer = styled(Grid)(({ theme }) => ({
  maxHeight: 274,
  overflowY: 'auto',
  overflowX: 'hidden',
  '&::-webkit-scrollbar': {
    width: theme.spacing(1),
    height: '144px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.newPalette.surface[82],
    borderRadius: theme.spacing(1),
  },
}));

const StakeholderGroupUniqueAssociations = ({
  header,
  ciOptions,
  commsOptions,
}: SHGUniqueAssociationsProps) => (
  <StyledWrapper rowGap={1.5}>
    <Grid item xs={12}>
      <StyledHeader>{header}</StyledHeader>
    </Grid>
    <Grid container item columnSpacing={1.5}>
      <OptionsContainer item xs={6}>
        <StyledSubHeader>{'Change impacts: '}</StyledSubHeader>
        {ciOptions?.map((option) => (
          <StyledList key={option} my={1} mx={1.5}>
            {option}
          </StyledList>
        ))}
      </OptionsContainer>
      <OptionsContainer item xs={6}>
        <StyledSubHeader>{'Communications: '}</StyledSubHeader>
        {commsOptions?.map((option) => (
          <StyledList key={option} my={1} mx={1.5}>
            {option}
          </StyledList>
        ))}
      </OptionsContainer>
    </Grid>
  </StyledWrapper>
);

export default StakeholderGroupUniqueAssociations;
