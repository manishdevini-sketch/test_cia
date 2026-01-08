// components
import { InsufficientCardData } from '@/stories/components/InsightCard/ErrorInsightCard';
import { tableHeadData } from '@/stories/components/InsightCard/InsightCard.data';
import { Tooltip } from '@/stories/components/Tooltip';

// mui
import {
  Box,
  ButtonBase,
  Stack,
  styled,
  SxProps,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { useRef, useState } from 'react';
import { fadeInTimeout } from 'src/_cmp_static';

// constants
import { PerceptionChange } from 'src/constants/changeImpact';
import { ImpactLevel, InfluenceImpactLevel } from 'src/constants/stakeholder';
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from 'src/stories/components/SkeletonLoading/SkeletonLoading';

// utils
import { roundToOneDecimal } from 'src/utils/utils';

export interface DataProps {
  id: string;
  title: string;
  value: string | ImpactLevel | PerceptionChange;
}

export interface IStakeholderData {
  id?: string;
  title?: string;
  impactLevel?: ImpactLevel;
  averageScore?: number;
  numOfImpacts?: string;
  numOfPlannedComms?: string;
  influence?: string;
  involvement?: string;
  perception?: string;
  mostImpactedSubcategory?: string;
  estimateNoOfEmployees?: string;
  projectName?: string;
}

export interface IRowData {
  impactLevel?: ImpactLevel;
  averageScore?: number;
  numOfImpacts?: number;
  numOfPlannedComms?: number;
  influence?: InfluenceImpactLevel;
  involvement?: InfluenceImpactLevel;
  perception?: PerceptionChange;
  mostImpactedSubcategory?: string;
  tableData?: IStakeholderData[];
}

export interface IInsightCardBody {
  header?: string;
  subHeader?: string;
  subtitle?: string;
  programName?: string;
  data?: IRowData;
  handleEmailClick?: () => void;
  link?: string;
  sx?: SxProps;
  isSkeletonLoading?: boolean;
  id: string;
  handleExploreMore: (index: number) => void;
  subBusinessAreaName?: string;
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.medium.xl,
  color: theme.newPalette.texts[20],
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 1,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}));

const TrimTypography = styled(Typography)(({ theme }) => ({
  fontWeight: 500,
  color: theme.newPalette.texts[20],
  ...theme.newTypography.label.regular.s,
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 1,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}));

const TableHeadRow = styled(TableCell)(({ theme }) => ({
  ...theme.newTypography.label.regular.s,
  color: theme.newPalette.texts[35],
  backgroundColor: 'transparent',
  fontWeight: 400,
  textAlign: 'right',
  padding: theme.spacing(1.5, 0),
  '&:first-of-type': {
    textAlign: 'left',
    paddingLeft: 0,
    borderRadius: 0,
    boxShadow: 'none',
    minWidth: 240,
  },
  '&:last-of-type': {
    paddingRight: 0,
    borderRadius: 0,
    boxShadow: 'none',
    width: 96,
  },
}));

const TableBodyRow = styled(TableCell)(({ theme }) => ({
  ...theme.newTypography.label.regular.s,
  color: theme.newPalette.texts[35],
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 1,
  cursor: 'pointer',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  textAlign: 'right',
  fontWeight: 400,
  padding: theme.spacing(1.5, 0),
  borderTop: 0,
  borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
  '&:last-child td, &:last-child th': {
    border: 0,
  },
  '&:first-of-type': {
    textAlign: 'left',
    color: theme.newPalette.texts[20],
    fontWeight: 500,
    paddingLeft: 0,
    borderRadius: 0,
    boxShadow: 'none',
  },
  '&:last-of-type': {
    paddingRight: 0,
    borderRadius: 0,
    boxShadow: 'none',
  },
}));

const TooltipSection = ({ header, insightTitle }) => {
  const theme = useTheme();
  return (
    <Stack direction="column" rowGap={1} sx={{ padding: theme.spacing(2) }}>
      <Typography
        sx={{
          color: theme.newPalette.texts[20],
          fontWeight: theme.newTypography.fontWeightMedium,
          ...theme.newTypography.label.regular.m,
        }}
      >
        {header}
      </Typography>
      <Typography
        sx={{ color: theme.newPalette.texts[35], ...theme.newTypography.label.regular.s }}
      >
        {insightTitle}
      </Typography>
    </Stack>
  );
};

const DataSection = ({ title, value, isSkeletonLoading }) => {
  const theme = useTheme();
  return (
    <Stack
      direction="column"
      rowGap={0.5}
      sx={{ minWidth: 140, '&:last-of-type': { minWidth: 306 } }}
    >
      <SkeletonLoading
        variant={SkeletonLoadingType.SIMPLE_CARD}
        crossFadeChildren={!isSkeletonLoading}
        fadeInTimeout={fadeInTimeout}
        sx={{
          alignItems: 'normal',
          minHeight: !isSkeletonLoading ? 'inherit' : 44,
          borderRadius: 1,
        }}
      >
        <>
          <Typography
            sx={{ color: theme.newPalette.texts[35], ...theme.newTypography.label.regular.s }}
          >
            {title}
          </Typography>
          <Typography
            sx={{
              color: value ? theme.newPalette.blue[50] : theme.newPalette.texts[60],
              ...theme.newTypography.title.h5,
            }}
          >
            {value || 'No data'}
          </Typography>
        </>
      </SkeletonLoading>
    </Stack>
  );
};

export const InsightCardBody = ({
  header,
  subHeader,
  subtitle,
  programName,
  data,
  handleEmailClick,
  link,
  sx,
  isSkeletonLoading,
  id,
  handleExploreMore,
  subBusinessAreaName,
}: IInsightCardBody) => {
  const theme = useTheme();
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const cardRef = useRef<HTMLTableRowElement>(null);

  const [cardPosition, setCardPosition] = useState('left');

  const handleCardHover = () => {
    if (cardRef.current) {
      const cardRect = cardRef.current.getBoundingClientRect();
      if (cardRect.left + cardRect.width / 2 < window.innerWidth / 2) {
        setCardPosition('left');
      } else {
        setCardPosition('right');
      }
    }
  };

  const stakeholderData = [
    {
      id: '1',
      title: 'Impact | Score',
      value: `${data?.impactLevel} | ${roundToOneDecimal(data?.averageScore)}`,
    },
    { id: '2', title: '# of impacts', value: data?.numOfImpacts },
    { id: '3', title: '# of planned change interventions', value: data?.numOfPlannedComms },
    { id: '4', title: 'Influence', value: data?.influence },
    { id: '5', title: 'Involvement', value: data?.involvement },
    { id: '6', title: 'Perception', value: data?.perception },
    { id: '7', title: 'Most impacted subcategory', value: data?.mostImpactedSubcategory },
  ];

  const truncatedTitle = (insightTitle: string) =>
    insightTitle.length > 45 ? (
      <Tooltip
        title={<TooltipSection header={header} insightTitle={insightTitle} />}
        filteredPlacement="right"
        arrow
        size="extra-small"
      >
        <StyledTypography>{insightTitle}</StyledTypography>
      </Tooltip>
    ) : (
      <Typography
        sx={{
          ...theme.newTypography.label.medium.xl,
          color: theme.newPalette.texts[20],
        }}
      >
        {insightTitle}
      </Typography>
    );

  const sortedTableData = data?.tableData;

  return data && subHeader && data?.tableData ? (
    <Stack
      direction="column"
      alignItems={data ? 'flex-start' : 'center'}
      justifyContent="center"
      rowGap="18px"
      sx={{ width: '100%', ...sx }}
    >
      <Stack direction="column">
        <SkeletonLoading
          variant={SkeletonLoadingType.SIMPLE_CARD}
          crossFadeChildren={!isSkeletonLoading}
          fadeInTimeout={fadeInTimeout}
          sx={{
            alignItems: 'normal',
            minHeight: !isSkeletonLoading ? 'inherit' : 68,
            minWidth: !isSkeletonLoading ? '100%' : 283,
            borderRadius: 1,
          }}
        >
          <Box>
            {truncatedTitle(subHeader || '')}

            <Stack
              direction="column"
              sx={{ color: theme.newPalette.texts[35], ...theme.newTypography.label.regular.s }}
            >
              <Typography>{subtitle}</Typography>
              {/* <Typography>{programName}</Typography> */}
            </Stack>
          </Box>
        </SkeletonLoading>
      </Stack>

      <Stack direction="row" rowGap={3} columnGap={0.25} sx={{ display: 'flex', flexWrap: 'wrap' }}>
        {stakeholderData.map((item) => (
          <DataSection
            key={item.id}
            title={item.title}
            value={item.value}
            isSkeletonLoading={isSkeletonLoading}
          />
        ))}
      </Stack>
      <SkeletonLoading
        variant={SkeletonLoadingType.SIMPLE_CARD}
        crossFadeChildren={!isSkeletonLoading}
        fadeInTimeout={fadeInTimeout}
        sx={{
          alignItems: 'normal',
          width: !isSkeletonLoading ? '100%' : 82,
          borderRadius: 1,
        }}
      >
        <ButtonBase
          onClick={() => handleExploreMore(0)}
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
      </SkeletonLoading>

      {(sortedTableData?.length ?? 0) > 0 && (
        <>
          <Box
            sx={{ width: '100%', borderBottom: 1, borderColor: theme.newPalette.neutrals[70] }}
          />
          <SkeletonLoading
            variant={SkeletonLoadingType.SIMPLE_TABLE}
            fadeInTimeout={fadeInTimeout}
            crossFadeChildren={!isSkeletonLoading}
          >
            <Table sx={{ width: '100%' }} aria-label="customized table">
              <TableHead sx={{ width: '100%' }}>
                <TableRow sx={{ verticalAlign: 'top' }}>
                  {tableHeadData.map((item) => (
                    <TableHeadRow key={item.id}>
                      {typeof item.title === 'string' && item.title.includes('[header]')
                        ? item.title.replace('[header]', header?.toLowerCase() || '')
                        : item.title}
                      <br />
                      {item.title.includes('[header]') && subBusinessAreaName}
                    </TableHeadRow>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {sortedTableData?.map((row, index) => (
                  <TableRow
                    key={row.id}
                    onMouseEnter={() => {
                      setHoveredRow(row.id || '');
                      handleCardHover();
                    }}
                    onMouseLeave={() => {
                      setHoveredRow(null);
                      setCardPosition('left');
                    }}
                    ref={cardRef}
                    sx={{
                      ':hover': {
                        background: '#F5F5F5',
                      },
                      '&:last-child td, &:last-child th': { border: 0 },
                    }}
                  >
                    <>
                      <TableBodyRow
                        sx={{
                          color: theme.newPalette.texts[20],
                          width: '47%',
                          ...theme.newTypography.label.regular.s,
                        }}
                      >
                        {cardPosition === 'right' ? (
                          <Tooltip
                            title={
                              <Stack
                                direction="column"
                                spacing={1.5}
                                sx={{
                                  padding: theme.spacing(2),
                                  minWidth: 250,
                                  maxHeight: 450,
                                }}
                              >
                                {/* Title and Description */}
                                <Stack spacing={0}>
                                  <Typography
                                    sx={{
                                      fontWeight: theme.newTypography.fontWeightBold,
                                      ...theme.newTypography.label.regular.l,
                                    }}
                                  >
                                    {row.title}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.estimateNoOfEmployees}
                                  </Typography>
                                </Stack>

                                {/* Impact Score Row */}
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  mt="24px !important"
                                >
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Impact | Score
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.impactLevel} | {roundToOneDecimal(row.averageScore)}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* # of impacts */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    # of impacts
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.numOfImpacts}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* # of planned communications */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    # of planned change interventions
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.numOfPlannedComms || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* Influence, Involvement, Perception */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Influence
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      fontWeight: theme.newTypography.fontWeightRegular,
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.influence || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Involvement
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.involvement || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Perception
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.perception || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  mb="12px !important"
                                >
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Most impacted <br /> subcategory
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                      wordBreak: 'break-word',
                                      marginLeft: '60px',
                                      whiteSpace: 'normal',
                                      textAlign: 'right',
                                    }}
                                  >
                                    {row.mostImpactedSubcategory || 'No data'}
                                  </Typography>
                                </Stack>

                                {/* Explore More Link */}
                                <ButtonBase
                                  onClick={() => handleExploreMore(index + 1)}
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
                            }
                            open={hoveredRow === row.id}
                            arrow
                            size="small"
                            filteredPlacement="left"
                            sx={{
                              right: cardPosition === 'right' ? 0 : 'auto',
                            }}
                          >
                            <span>
                              {' '}
                              {row?.title && row.title.length > 35 ? (
                                <TrimTypography>{row.title} </TrimTypography>
                              ) : (
                                row.title
                              )}
                            </span>
                          </Tooltip>
                        ) : (
                          <span>
                            {' '}
                            {row?.title && row.title.length > 35 ? (
                              <TrimTypography>{row.title}</TrimTypography>
                            ) : (
                              row.title
                            )}
                          </span>
                        )}
                      </TableBodyRow>

                      <TableBodyRow
                        sx={{
                          color: theme.newPalette.texts[20],
                          ...theme.newTypography.label.regular.s,
                        }}
                      >
                        {`${row.impactLevel} | ${roundToOneDecimal(row.averageScore)}`}
                      </TableBodyRow>
                      <TableBodyRow
                        sx={{
                          color: theme.newPalette.texts[20],
                          ...theme.newTypography.label.regular.s,
                        }}
                      >
                        {row.numOfImpacts}
                      </TableBodyRow>

                      <TableBodyRow
                        sx={{
                          color: row.numOfPlannedComms
                            ? theme.newPalette.texts[20]
                            : theme.newPalette.neutrals[60],
                        }}
                      >
                        {cardPosition !== 'right' ? (
                          <Tooltip
                            title={
                              <Stack
                                direction="column"
                                spacing={1.5}
                                sx={{
                                  padding: theme.spacing(2),
                                  minWidth: 250,
                                  maxHeight: 450,
                                }}
                              >
                                {/* Title and Description */}
                                <Stack spacing={0}>
                                  <Typography
                                    sx={{
                                      fontWeight: theme.newTypography.fontWeightBold,
                                      ...theme.newTypography.label.regular.l,
                                    }}
                                  >
                                    {row.title}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.estimateNoOfEmployees}
                                  </Typography>
                                </Stack>

                                {/* Impact Score Row */}
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  mt="24px !important"
                                >
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Impact | Score
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.impactLevel} | {roundToOneDecimal(row.averageScore)}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* # of impacts */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    # of impacts
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.numOfImpacts}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* # of planned communications */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    # of planned change interventions
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.numOfPlannedComms || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                {/* Influence, Involvement, Perception */}
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Influence
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      fontWeight: theme.newTypography.fontWeightRegular,
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.influence || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />

                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Involvement
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.involvement || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />
                                <Stack direction="row" justifyContent="space-between">
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Perception
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    {row.perception || 'No data'}
                                  </Typography>
                                </Stack>
                                <Box
                                  sx={{
                                    width: '100%',
                                    borderBottom: 1,
                                    borderColor: theme.newPalette.neutrals[70],
                                  }}
                                />
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  mb="12px !important"
                                >
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[35],
                                      ...theme.newTypography.label.regular.s,
                                    }}
                                  >
                                    Most impacted <br /> subcategory
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: theme.newPalette.texts[20],
                                      ...theme.newTypography.label.regular.s,
                                      wordBreak: 'break-word',
                                      marginLeft: '60px',
                                      whiteSpace: 'normal',
                                      textAlign: 'right',
                                    }}
                                  >
                                    {row.mostImpactedSubcategory || 'No data'}
                                  </Typography>
                                </Stack>

                                {/* Explore More Link */}
                                <ButtonBase
                                  onClick={() => handleExploreMore(index + 1)}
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
                            }
                            open={hoveredRow === row.id}
                            arrow
                            size="small"
                            filteredPlacement="right"
                            sx={{
                              left: cardPosition === 'left' ? 0 : 'auto',
                              right: cardPosition === 'right' ? 0 : 'auto',
                            }}
                          >
                            <span
                              style={{
                                color: '#98959D',
                                ...theme.newTypography.label.regular.s,
                              }}
                            >
                              {row.numOfPlannedComms === '0' ? 'No data' : row.numOfPlannedComms}
                            </span>
                          </Tooltip>
                        ) : (
                          <span
                            style={{
                              color: '#98959D',
                              ...theme.newTypography.label.regular.s,
                            }}
                          >
                            {row.numOfPlannedComms === '0' ? 'No data' : row.numOfPlannedComms}
                          </span>
                        )}
                      </TableBodyRow>
                    </>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SkeletonLoading>
        </>
      )}
    </Stack>
  ) : (
    <InsufficientCardData handleEmailClick={handleEmailClick} />
  );
};
