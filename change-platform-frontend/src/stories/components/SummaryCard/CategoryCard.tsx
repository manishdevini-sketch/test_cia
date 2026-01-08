import React from 'react';
// mui
import {
  Stack,
  Card,
  CardContent,
  Typography,
  Divider,
  Collapse,
  Box,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

// components
import {
  SummaryCardItemProps,
  SubcategoryText,
} from 'src/stories/components/SummaryCard/SummaryCard';
import PillStatus from 'src/stories/components/Display/PillStatus';
import { Iconify } from 'src/stories/components/Iconify';

// custom hooks
import { useFullDivider } from 'src/hooks/useFullDivider';

// static
import { ciCategoryCard } from 'src/_cmp_static';
import { Tooltip } from '@/stories/components/Tooltip';

interface ChangeImpact {
  id: string | number;
  name: string;
}

export interface EmployeeExperienceStakeholderDetails {
  id: string;
  name: string;
  impactScoreScale: string;
  impactScore: number;
  ciCount: number;
  perception: string;
}

export interface EmployeeExperienceData {
  impactedCICount: number;
  percentage: number;
  score: number;
  scale: string;
  ciList: ChangeImpact[];
  stakeholderDetails: EmployeeExperienceStakeholderDetails[];
}

const CategoryCard = ({
  title,
  status,
  chipLabel,
  aIGenerated,
  impactsText,
  data,
  collapsed,
  handleCategoryClick,
  subCategory,
  opens,
  item,
}: SummaryCardItemProps) => {
  const theme = useTheme();
  const { showFullDivider } = useFullDivider();

  const isXLScreen = useMediaQuery(theme.breakpoints.up('xl'));
  const isLGScreen = useMediaQuery(theme.breakpoints.between('lg', 'xl'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('md', 'lg'));

  const titleStyle = {
    ...theme.newTypography.title.h2,
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    fontSize:
      isMediumScreen || isLGScreen
        ? theme.newTypography.title.h4.fontSize
        : theme.newTypography.title.h3.fontSize,
  };

  const labelTextStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    ...theme.newTypography.label.regular.m,
    fontSize: isMediumScreen
      ? theme.newTypography.label.regular.s
      : theme.newTypography.label.regular.m,
    marginBottom: 1,
  };

  const dividerStyle = {
    borderColor: '#E0E0E0',
    marginLeft: theme.spacing(showFullDivider(0) ? 0 : -3),
    marginRight: theme.spacing(showFullDivider(0) ? 0 : -3),
  };

  const subCategoryStyle = {
    color: theme.newPalette.texts[35],
    fontSize: theme.newTypography.body.regular.xs.fontSize,
    fontWeight: theme.newTypography.fontWeightRegular,
    lineHeight: theme.newTypography.label.regular.m.lineHeight,
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  const aIGeneratedStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    ...theme.newTypography.body.regular.s,
  };
  const getwidth = () => {
    if (isXLScreen) {
      return theme.spacing(52);
    }
    if (isLGScreen) {
      return theme.spacing(45.2);
    }
    if (isMediumScreen) {
      return theme.spacing(35);
    }
  };

  return (
    <Box>
      <Stack direction="row" columnGap={1} sx={{ height: '100%', gap: theme.spacing(0.8) }}>
        <Card
          sx={{
            width: getwidth(),
            boxShadow: 3,
          }}
        >
          <CardContent sx={{ flex: 1 }}>
            <Stack
              onClick={(event) => handleCategoryClick(event, item, title)}
              sx={{ cursor: item?.status ? 'pointer' : 'default' }}
            >
              <Stack
                direction="row"
                sx={{
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  alignSelf: 'stretch',
                  width: '100%',
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  gap={0.5}
                  sx={{
                    alignSelf: 'stretch',
                  }}
                >
                  <Typography sx={titleStyle}>{title}</Typography>
                  <Tooltip
                    title={
                      title === 'People'
                        ? 'The People category pertains to the effects a change initiative has on individuals within an organization. It encompasses the emotional, psychological, and practical adjustments that employees must make to adapt to the change, as well as the level of support and change intervention needed to facilitate a smooth transition.'
                        : title === 'Process'
                          ? 'The Process category pertains to the effects a change initiative has on the workflows, procedures, and systems within an organization. It involves assessing how existing processes will need to be restructured, optimized, or replaced to align with the change as well as the level of effort needed for a seamless transition onto the new processes.'
                          : 'The Technology category addresses the impact a change initiative has on the tools, systems, and technologies used within an organization. This category also involves assessing the effort needed for training employees on new technologies, ensuring compatibility, and managing potential disruptions.'
                    }
                    placement="top"
                  >
                    <Box>
                      <Iconify
                        icon={'material-symbols:help-outline'}
                        sx={{
                          color: theme.newPalette.texts[44],
                          marginBottom: theme.spacing(1),
                        }}
                      />
                    </Box>
                  </Tooltip>
                </Stack>
                <PillStatus
                  label={chipLabel === 'No Impact | 0' ? 'No Impact | ' : chipLabel}
                  status={status}
                />
              </Stack>

              <Typography sx={labelTextStyle}>{impactsText}</Typography>
            </Stack>

            {/* Subcategory section */}
            <Collapse in={!collapsed} timeout="auto" unmountOnExit={false}>
              <Divider sx={dividerStyle} />
              <Divider sx={dividerStyle} />
              <Stack
                direction="column"
                sx={{
                  width: '100%',
                  marginTop: theme.spacing(2),
                  minHeight: '500px',
                }}
              >
                <Stack direction="row" justifyContent="space-between" sx={{ width: '100%' }}>
                  <Typography sx={subCategoryStyle}>{ciCategoryCard.subCategory}</Typography>
                  <Typography sx={subCategoryStyle}>{ciCategoryCard.impactScore}</Typography>
                </Stack>
                {data.map((item, index) => (
                  <React.Fragment key={index}>
                    <Stack
                      sx={
                        opens && subCategory === item.label.replace(/\s+/g, '').toLowerCase()
                          ? {
                              backgroundColor: '#F2F2F2',
                              padding: `${theme.spacing(2)} ${theme.spacing(0.5)} 0 ${theme.spacing(0.5)}`,
                              cursor:
                                item.chipLabel === 'null | null' ||
                                item.chipLabel === 'No Impact | 0'
                                  ? 'default'
                                  : 'pointer',
                            }
                          : {
                              padding: `${theme.spacing(2)} ${theme.spacing(0.5)} 0 ${theme.spacing(0.5)}`,
                              cursor:
                                item.chipLabel === 'null | null' ||
                                item.chipLabel === 'No Impact | 0'
                                  ? 'default'
                                  : 'pointer',
                            }
                      }
                      onClick={(event) => handleCategoryClick(event, item, title)}
                    >
                      <SubcategoryText
                        label={item.label}
                        levelValue={
                          item.levelValue === 'No Impact | 0' ? 'No Impact |' : item.levelValue
                        }
                        impactValue={item.impactValue}
                        chipLabel={item.chipLabel}
                        status={item.status}
                      />
                    </Stack>
                  </React.Fragment>
                ))}
              </Stack>
            </Collapse>
          </CardContent>
          <Collapse in={!collapsed} timeout="auto" unmountOnExit={false}>
            <Stack
              sx={{
                p: theme.spacing(2),
                display: 'flex',
              }}
            >
              <Typography sx={aIGeneratedStyle}> {aIGenerated || 'Loading...'}</Typography>
            </Stack>
          </Collapse>
        </Card>
      </Stack>
    </Box>
  );
};

export default CategoryCard;
