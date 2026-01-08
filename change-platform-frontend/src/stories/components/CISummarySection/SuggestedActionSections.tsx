'use client';

// mui
import {
  Stack,
  styled,
  SxProps,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  useTheme,
} from '@mui/material';

// components
import { ISlider, Slider } from '@/stories/components/Slider';

// constant
import { DegreeImpactPeople } from 'src/constants/changeImpact';

// static
import { averageImpact } from 'src/_cmp_static';

const TableRoot = styled('div')(({ theme }) => ({
  '*, *:first-type-of': {
    margin: 0,
    padding: 0,
  },
  'th:first-of-type': {
    padding: theme.spacing(3.05, 1.5, 3.1, 1.5),
  },
  'td:first-of-type': {
    padding: theme.spacing(2.25, 0, 2, 2.25),
  },
  width: '100%',
  border: 'none',
  fontSize: theme.newTypography.body.regular.s.fontSize,
  position: 'relative',
  th: {
    whiteSpace: 'nowrap',
    borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
    position: 'relative',
    lineHeight: theme.newTypography.body.regular.l.lineHeight,
    fontWeight: theme.newTypography.fontWeightMedium,
    fontSize: theme.newTypography.body.regular.s.fontSize,
    height: theme.spacing(7.75),
    color: theme.newPalette.texts[35],
    backgroundColor: 'transparent',
    cursor: 'pointer',
    padding: theme.spacing(2.5, 1.5, 2.5, 1.5),
  },
  tr: {
    padding: 0,
    borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
  },
  'tr:last-child': {
    padding: 0,
    borderBottom: `none`,
  },
  td: {
    lineHeight: theme.newTypography.body.regular.l.lineHeight,
    verticalAlign: 'middle',
    padding: 0,
    fontSize: theme.spacing(1.5),
  },
  a: {
    textDecoration: 'none',
  },
  'a p': {
    color: theme.newPalette.neutrals[20],
    textDecoration: 'none',
  },
  'a:hover p': {
    color: theme.newPalette.blue[50],
  },
  'td:nth-child(odd) a p': {
    textDecoration: 'underline',
    color: theme.newPalette.neutrals[20],
  },
  'td:nth-child(odd) a:hover p': {
    color: theme.newPalette.blue[50],
    textDecoration: 'underline',
  },
  '.MuiPaper-root': {
    borderRradius: '0px',
    boxShadow: 'none',
  },
  '.MuiTableFooter-root': {
    borderTop: `1px solid ${theme.newPalette.neutrals[90]}`,
  },
}));

export const Wrapper = styled(Stack)(({ theme }) => ({
  width: 364,
  padding: theme.spacing(1, 2, 2.25, 2),
  justifyContent: 'flex-start',
  alignItems: 'center',
}));

export const StyledStack = styled(Stack)(({ theme }) => ({
  paddingTop: theme.spacing(1.25),
}));

export const StyledTitle = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.regular.m,
  fontWeight: theme.newTypography.fontWeightMedium,
  color: theme.newPalette.texts[35],
}));

export const StyledLabel = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.body.regular.s,
  fontWeight: theme.newTypography.fontWeightRegular,
  color: theme.newPalette.texts[35],
}));

interface ISuggestedActionData {
  title: string;
  description: string;
}

interface ISuggestedAction extends ISlider {
  impactLevel: DegreeImpactPeople;
  impactedLabel?: string | ISuggestedActionData[];
  isFullScreen?: boolean;
  sx?: SxProps;
}

export default function SuggestedActionSections({
  value,
  handleChange,
  sliderData,
  steps,
  minValue,
  maxValue,
  valueLabelFormat,
  impactLevel,
  impactedLabel,
  isFullScreen,
  sx,
}: ISuggestedAction) {
  const theme = useTheme();

  return (
    <TableRoot>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              {isFullScreen
                ? `Explore suggested actions by average impact`
                : `Explore suggested actions`}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>
              <Wrapper
                direction="column"
                rowGap={1}
                sx={{
                  ...sx,
                  width: '100%',
                  padding: 0,
                  flex: 'flex',
                  alignItems: 'left',
                  justifyContent: 'left',
                }}
              >
                <Slider
                  value={value}
                  sliderData={sliderData}
                  handleChange={handleChange}
                  steps={steps}
                  minValue={minValue}
                  maxValue={maxValue}
                  valueLabelFormat={valueLabelFormat}
                  isCustomSlider
                  sliderSx={{ width: '98%' }}
                  sx={{ width: '98%', marginBottom: '18px' }}
                />
                <Stack
                  sx={{
                    height: isFullScreen ? 'auto' : '220px',
                    width: isFullScreen ? '400px' : '100%',
                    overflowX: 'hidden',
                    scroll: 'auto',
                    paddingRight: '20px',
                    paddingTop: '10px',
                    '&::-webkit-scrollbar': { width: 8 },
                    '&::-webkit-scrollbar-thumb': {
                      background: theme.palette.grey[375],
                      borderRadius: theme.spacing(1.25),
                      border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
                      backgroundClip: 'content-box',
                    },
                    '&::-webkit-scrollbar-track': {
                      margin: theme.spacing(1),
                    },
                  }}
                >
                  <StyledStack direction="column" rowGap={1}>
                    <StyledTitle
                      sx={{ marginBottom: '5px' }}
                    >{`${averageImpact} ${impactLevel}`}</StyledTitle>
                    {Array.isArray(impactedLabel) ? (
                      impactedLabel.map((impact) => (
                        <StyledStack key={crypto.randomUUID()} direction="column" rowGap={1}>
                          <StyledTitle>{impact.title}:</StyledTitle>
                          <StyledLabel sx={{ paddingRight: '20px' }}>
                            {impact.description}
                          </StyledLabel>
                        </StyledStack>
                      ))
                    ) : (
                      <StyledLabel>{impactedLabel}</StyledLabel>
                    )}
                  </StyledStack>
                </Stack>
              </Wrapper>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableRoot>
  );
}
