/* eslint-disable react-hooks/rules-of-hooks */

'use client';

// MUI
import {
  useTheme,
  SxProps,
  Card,
  Typography,
  CardContent,
  Stack,
  Box,
  Divider,
  ButtonBase,
  useMediaQuery,
} from '@mui/material';

// Components
import { Iconify } from 'src/stories/components/Iconify';
import { Tooltip } from 'src/stories/components/Tooltip';
import React, { ReactNode } from 'react';
import { SelectComponent } from 'src/stories/components/Select/Select';
import { CIDTooltip } from '@/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';
import { IOption } from 'src/@types/option';
import { commsSubTitle, fadeInTimeout } from 'src/_cmp_static';
import { InsightsNoDataCard } from '@/app/(global)/insights-dashboard/metrics/shared/InsightsNoDataCard';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from 'src/stories/components/SkeletonLoading/SkeletonLoading';
import useProgramCommsInsights from 'src/hooks/backend/useProgramCommsInsights';
import useProjectCommsInsights from 'src/hooks/backend/useProjectCommsInsights';

export interface ICommsInsightsCardProps {
  isLoading: boolean;
  label: string;
  count?: number | null;
  showTimeHorizon: boolean;
  column: string;
  subColumn: string;
  toolTipInfo: string | React.ReactNode;
  toolTipTitle: string;
  insightTimeHorizon?: IOption[];
  handleExploreMore: (index: number) => void;
  error?: boolean;
  isCommunicationsDataEmpty: boolean;
  NoDataText: string;
  sx?: SxProps;
  cardList: Array<ICommsInsightsCardDetails>;
  selectedOption: string[];
  handleSelectOnSelect: (value: string[]) => void;
  id: string;
  level: string;
}

export interface ICommsInsightsCardDetails {
  communicationId: string;
  title: string;
  contentType?: string | null;
  days: number;
  projectId: string;
  projectName: string;
  startDate: string;
  endDate?: string | null;
  stakeholderCount: number;
  empRange?: string | null;
  ciCount?: number | null;
}

interface ITooltipRowData {
  title: string;
  subtitle?: string;
  value: ReactNode;
}

const TooltipRowData = ({ title, subtitle, value }: ITooltipRowData) => {
  const theme = useTheme();

  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      sx={{
        width: '100%',
        borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
        paddingY: theme.spacing(1.5),
      }}
    >
      <Typography
        sx={{ color: theme.newPalette.texts[35], ...theme.newTypography.label.regular.s }}
      >
        {title}
        {subtitle && (
          <>
            <br />
            {subtitle}
          </>
        )}
      </Typography>
      <Typography
        sx={{
          color: value === 'No Data' ? theme.newPalette.neutrals[60] : theme.newPalette.texts[20],
          ...theme.newTypography.label.regular.s,
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
};

export const DetailTooltip = ({
  details,
  subColumn,
  handleExploreMore,
}: {
  details: ICommsInsightsCardDetails;
  subColumn: string;
  handleExploreMore: (index) => void;
}) => {
  const theme = useTheme();
  const { clientLabel } = useSelector((state: TRootState) => state.clientLabel);

  const labelTextStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: 'Graphik',
    fontWeight: '500',
    fontSize: '14px',
  };

  const subLabelTextStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: 'Graphik',
    fontWeight: '400',
    fontSize: '12px',
  };

  const getDate = (startDate, endDate) => {
    const start = new Date(startDate);

    const format = { year: 'numeric', month: 'long', day: 'numeric' } as const;

    const formattedStart = start.toLocaleDateString('en-US', format);

    if (endDate) {
      const end = new Date(endDate);
      const formattedEnd = end.toLocaleDateString('en-US', format);
      return `${formattedStart} - ${formattedEnd}`;
    }
    return `${formattedStart}`;
  };

  return (
    <Stack
      direction="column"
      rowGap={3}
      sx={{
        padding: theme.spacing(2),
        background: theme.newPalette.common.white,
        borderRadius: theme.spacing(1),
        height: 'fit-content',
        width: 400,
      }}
    >
      <Stack direction="column" rowGap={0.5}>
        <Typography sx={labelTextStyle}>{details.title}</Typography>
        <Typography sx={subLabelTextStyle}>{details.contentType}</Typography>
        <Typography sx={subLabelTextStyle}>{details.projectName}</Typography>
        <Typography sx={subLabelTextStyle}>
          {getDate(details.startDate, details.endDate)}
        </Typography>
      </Stack>
      <Stack direction="column" sx={{ width: '100%' }}>
        <TooltipRowData title={subColumn} value={details.days} />
        <TooltipRowData
          title={commsSubTitle.targetedGroups}
          subtitle={`(${clientLabel?.level04 || commsSubTitle.stakeholderGroup})`}
          value={details.stakeholderCount}
        />
        <TooltipRowData
          title={commsSubTitle.targetedEmployees}
          value={details.empRange || 'No Data'}
        />
        <TooltipRowData
          title={commsSubTitle.targetedImpact}
          value={
            details.ciCount === null ? 'No Data' : details.ciCount === 0 ? 'None' : details.ciCount
          }
        />
      </Stack>
      <ButtonBase
        onClick={handleExploreMore}
        sx={{
          width: '100%',
          textAlign: 'left',
          display: 'block',
          '&:focus': {
            outline: 'auto',
            outlineColor: theme.newPalette.primary.main,
          },
        }}
      >
        <Typography
          sx={{
            height: 'auto',
            color: theme.newPalette.texts[20],
            ...theme.newTypography.label.regular.s,
            textDecoration: 'underline',
            cursor: 'pointer',
            lineHeight: theme.spacing(6),
          }}
        >
          {'Explore more'}
        </Typography>
      </ButtonBase>
    </Stack>
  );
};

const CommsInsightsCard = ({
  label,
  count,
  showTimeHorizon,
  column,
  subColumn,
  toolTipInfo,
  toolTipTitle,
  insightTimeHorizon,
  handleExploreMore,
  error,
  NoDataText,
  sx,
  cardList,
  isCommunicationsDataEmpty,
  selectedOption,
  handleSelectOnSelect,
  isLoading,
  id,
  level,
}: ICommsInsightsCardProps) => {
  const theme = useTheme();
  const isLGUp = useMediaQuery(theme.breakpoints.up('lg'));

  const getPeriod = () => {
    if (label === 'Delayed') {
      return 'Overall';
    }
    return selectedOption?.[0] || 'This month';
  };
  const communicationsHook =
    level === 'PROJECT'
      ? useProjectCommsInsights(id, {
          category: label.toLowerCase(),
          period: getPeriod(),
        })
      : useProgramCommsInsights(id, {
          category: label.toLowerCase(),
          period: getPeriod(),
        });

  const { isLoadingCommsInsights, isValidatingCommsInsights } = communicationsHook;
  const titleStyle = {
    ...theme.newTypography.title.h2,
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    fontSize: '20px',
  };

  const countStyle = {
    ...theme.newTypography.title.h2,
    color: theme.newPalette.primary.main,
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    fontSize: '32px',
    lineHeight: '124% !important',
    width: isLGUp ? '382px' : '100%',
    height: '40px',
    marginBottom: '12px',
  };

  const subTitleStyle = {
    color: theme.newPalette.texts[35],
    fontSize: theme.newTypography.body.regular.xs.fontSize,
    fontWeight: theme.newTypography.fontWeightRegular,
    lineHeight: theme.newTypography.label.regular.m.lineHeight,
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  const dividerStyle = {
    borderColor: '#E0E0E0',
    width: '100%',
  };

  const labelTextStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightMedium,
    ...theme.newTypography.label.regular.s,
    marginBottom: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    width: '310px',
    whiteSpace: 'nowrap',
  };

  const subCategoryStyle = {
    color: theme.newPalette.texts[20],
    fontSize: theme.newTypography.body.regular.xs.fontSize,
    fontWeight: theme.newTypography.fontWeightRegular,
    lineHeight: theme.newTypography.label.regular.m.lineHeight,
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  const noDataStyle = {
    ...theme.newTypography.title.h3,
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    fontSize: '24px',
    width: '40%',
  };

  return (
    <Card
      sx={{
        borderRadius: theme.spacing(2),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...sx,
      }}
    >
      <CardContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing(3),
          [theme.breakpoints.up('lg')]: {
            padding: theme.spacing(3, 4),
          },
          flexGrow:
            error || isCommunicationsDataEmpty ? 0.43 : cardList && cardList.length < 1 ? 0 : 1,
          justifyContent: 'space-between',
        }}
      >
        {(error || isCommunicationsDataEmpty) &&
        !isLoadingCommsInsights &&
        !isValidatingCommsInsights ? (
          <InsightsNoDataCard
            title={label}
            noDataDescription={'noDataDescription'}
            isError={error || !isCommunicationsDataEmpty}
            tooltipDescription={toolTipInfo}
            toolTipTitle={toolTipTitle}
          />
        ) : (
          !isCommunicationsDataEmpty && (
            <>
              <Stack
                direction="column"
                justifyContent="left"
                gap={1}
                sx={{ alignSelf: 'stretch', borderBottom: '1px solid #B2B1B4' }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    height: '27px',
                    alignSelf: 'stretch',
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={0}
                    sx={{
                      marginBottom: !showTimeHorizon ? '17px' : '0px',
                      marginTop: !showTimeHorizon ? '8px' : '0px',
                    }}
                  >
                    <Typography sx={titleStyle}>{label}</Typography>
                    <Tooltip
                      title={toolTipTitle}
                      description={toolTipInfo}
                      placement="top"
                      size="medium"
                    >
                      <Box>
                        <Iconify
                          icon={'material-symbols:help-outline'}
                          sx={{
                            color: theme.newPalette.texts[44],
                            marginBottom: theme.spacing(1),
                            position: 'relative',
                            left: '5px',
                            top: '7px',
                          }}
                        />
                      </Box>
                    </Tooltip>
                  </Stack>

                  {showTimeHorizon && (
                    <Box sx={{ height: '48px', width: '160px' }}>
                      <SelectComponent
                        options={insightTimeHorizon || []}
                        width={isLGUp ? 160 : 120}
                        height={48}
                        multiple={false}
                        statusMode={false}
                        isEditMode
                        hasError={false}
                        value={selectedOption}
                        onSelect={handleSelectOnSelect}
                        isDisabled={!!isLoading}
                        menuListSxProps={!isLGUp ? { padding: theme.spacing(1, 0.5) } : undefined}
                      />
                    </Box>
                  )}
                </Stack>

                {!error &&
                !isCommunicationsDataEmpty &&
                (isLoading || isLoadingCommsInsights || isValidatingCommsInsights) ? (
                  <Stack
                    sx={{
                      borderBottom: '1px solid #B2B1B4',
                      lineHeight: '190% !important',
                      marginTop: '8px',
                    }}
                  >
                    <SkeletonLoading
                      variant={SkeletonLoadingType.COUNT}
                      crossFadeChildren
                      fadeInTimeout={fadeInTimeout}
                    />
                  </Stack>
                ) : (
                  <div style={{ rowGap: '8px', marginTop: '12px', marginBottom: '10px' }}>
                    <Typography sx={countStyle}>{count || 'None'}</Typography>
                  </div>
                )}
              </Stack>

              {!error &&
              !isCommunicationsDataEmpty &&
              (isLoading || isLoadingCommsInsights || isValidatingCommsInsights) ? (
                <SkeletonLoading
                  variant={SkeletonLoadingType.CARD_LIST}
                  crossFadeChildren
                  fadeInTimeout={fadeInTimeout}
                />
              ) : cardList?.length > 0 ? (
                <Stack
                  direction="column"
                  sx={{ width: '100%', minHeight: '500px', cursor: 'pointer' }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    sx={{ width: '100%', marginBottom: theme.spacing(1) }}
                  >
                    <Typography sx={subTitleStyle}>{column}</Typography>
                    <Typography sx={subTitleStyle}>{subColumn}</Typography>
                  </Stack>
                  {cardList?.map((item, index) => (
                    <React.Fragment key={index}>
                      <Stack
                        direction="column"
                        sx={{
                          position: 'relative',
                          width: '100%',
                          '&:hover': {
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: '50%',
                              width: '200%',
                              height: '100%',
                              background: '#F5F5F5',
                              transform: 'translateX(-50%)',
                              transition: 'transform 0.3s ease',
                              zIndex: -1,
                            },
                          },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          sx={{
                            width: '100%',
                            marginTop: theme.spacing(2),
                          }}
                        >
                          <CIDTooltip
                            placement={'right'}
                            content={
                              <DetailTooltip
                                details={item}
                                subColumn={subColumn}
                                handleExploreMore={() => handleExploreMore(index)}
                              />
                            }
                            sx={{ maxWidth: 400 }}
                          >
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              sx={{
                                width: '100%',
                              }}
                            >
                              <Typography sx={labelTextStyle}>{item.title}</Typography>
                              <Typography sx={subCategoryStyle}>{item.days}</Typography>
                            </Stack>
                          </CIDTooltip>
                        </Stack>
                        <Stack sx={{ marginBottom: theme.spacing(0) }} />
                        {index !== cardList.length - 1 && <Divider sx={dividerStyle} />}
                      </Stack>
                    </React.Fragment>
                  ))}
                  <Stack>
                    <ButtonBase
                      onClick={() => handleExploreMore(-1)}
                      sx={{
                        width: '100%',
                        textAlign: 'left',
                        display: 'block',
                      }}
                    >
                      <Typography
                        sx={{
                          height: 'auto',
                          color: theme.newPalette.texts[20],
                          ...theme.newTypography.label.regular.s,
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          lineHeight: theme.spacing(6),
                        }}
                      >
                        {'Explore more'}
                      </Typography>
                    </ButtonBase>
                  </Stack>
                </Stack>
              ) : (
                <Stack sx={{ height: '103px', width: '382px' }}>
                  <Typography sx={noDataStyle}>{NoDataText}</Typography>
                </Stack>
              )}
            </>
          )
        )}
      </CardContent>
    </Card>
  );
};

export default CommsInsightsCard;
