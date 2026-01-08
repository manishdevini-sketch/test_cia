'use client';

// react
import { useEffect, useState } from 'react';

// mui
import {
  Button,
  IconButton,
  Stack,
  styled,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

// components
import { getImpactvalue } from 'src/stories/components/CISummaryOrgHeatMap/Utils';
import { SuggestedActionSections } from 'src/stories/components/CISummarySection';
import { EmployeeExperienceStakeholderDetails } from 'src/stories/components/EmployeeExperienceDetails/EmployeeExperienceDetails';
import ScrollableBox from 'src/stories/components/SingleFilterDropdown/ScrollableBox';

// icon
import ArrowDownIcon from 'src/icons/arrowDownIcon';
import ArrowUpIcon from 'src/icons/arrowUpIcon';

// next
import { useRouter } from 'next/navigation';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// @types
import { impactValue } from 'src/stories/components/Slider';
import { impactMultiDescription } from 'src/stories/components/Slider/Slider.data';
import { Tooltip } from '@/stories/components/Tooltip';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { setCISummary } from 'src/redux/slices/changeImpact';
import { TRootState } from 'src/redux/rootReducer';

// utils
import { roundToOneDecimal } from 'src/utils/utils';

const TableRoot = styled('div')(({ theme }) => ({
  '*, *:first-type-of': {
    margin: 0,
    padding: 0,
  },
  'th:first-of-type': {
    padding: theme.spacing(2.5, 1.5, 2.5, 1.5),
  },
  'td:first-of-type': {
    padding: theme.spacing(1.5),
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
    backgroundColor: '#fff',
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
    padding: theme.spacing(1.5),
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

const TruncatedTypography = styled(Typography)(({ theme }) => ({
  maxWidth: '200px',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  color: theme.newPalette.neutrals[20],
  fontSize: theme.spacing(1.5),
}));

const TextButton = styled(Button)(({ theme }) => ({
  color: theme.newPalette.texts[35],
  backgroundColor: 'transparent',
  padding: 0,
  minWidth: 0,
  ...theme.newTypography.button.s,
  '&:hover': {
    textDecoration: 'underline',
    backgroundColor: 'transparent',
    color: theme.newPalette.blue[50],
    textUnderlineOffset: 'auto',
    textDecorationThickness: 'auto',
  },
  '&:active': {
    backgroundColor: 'transparent',
    color: theme.newPalette.texts[35],
  },
}));

export interface DynamicTableProps {
  tableHeaders?: string[];
  tableData?: EmployeeExperienceStakeholderDetails[];
  isFullScreen?: boolean;
}

export interface DynamicTableDataProps {
  id: string;
  name: string;
  impactScoreScale: string;
  impactScore: number;
  ciCount: number;
  perception: string;
  onSort?: (type: string, header: string) => void;
}

const defaultHeader = ['No Data'];
const defaultData = [];

export const DynamicTable = ({
  tableHeaders = defaultHeader,
  tableData = defaultData,
  isFullScreen,
  sliderData,
  valueLabelFormat,
  employeeExperienceData,
  subCategory,
  projectId,
  programId,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) => {
  const [value, setValue] = useState<number>(employeeExperienceData.levelValue.split('|')[1]);
  const router = useRouter();
  const theme = useTheme();
  const handleChange = (event: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setValue(newValue);
    }
  };
  const { averageScore, impactLevel } = impactValue(value);
  const impactLabel = impactMultiDescription(subCategory, impactLevel);

  const dispatch = useDispatch();
  const changeImpactState = useSelector((state: TRootState) => state.changeImpact);

  useEffect(() => {
    setValue(value);
  }, [value]);

  const onClickImpact = (id: string, projId: string | undefined) => {
    if (id && programId && (projectId || projId)) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projId ?? projectId}${PATH_PAGE.cmpStakeholderAnalysis}${PATH_PAGE.stakeholderDetail}`;
      router.push(`${baseUrl}/${id}`);
    }
  };

  const [sortedData, setSortedData] = useState(tableData);
  const [headerClicked, setHeaderClicked] = useState<string>('Stakeholder Group');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  useEffect(() => {
    setSortedData(tableData);
  }, [tableData]);

  const perceptionSort = (
    sortOrderParams: 'asc' | 'desc',
    valueA: string,
    valueB: string
  ): number => {
    // Converting values to lowercase to make the comparison case-insensitive
    const perceptionPriority: { [key: string]: number } = {
      tbd: 1,
      negative: 2,
      neutral: 3,
      positive: 4,
    };
    const perceptionA = perceptionPriority[valueA.toLowerCase()];
    const perceptionB = perceptionPriority[valueB.toLowerCase()];

    if (sortOrderParams === 'asc') {
      return perceptionA - perceptionB;
    }

    return perceptionB - perceptionA;
  };

  const handleSort = (header: string) => {
    const newSortOrder = headerClicked === header && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newSortOrder);
    setHeaderClicked(header);

    const sorted = [...sortedData].sort((a, b) => {
      if (header === 'Stakeholder Group') {
        return newSortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      }

      let primaryComparison = 0;

      if (header === 'Impact') {
        primaryComparison =
          newSortOrder === 'asc' ? a.impactScore - b.impactScore : b.impactScore - a.impactScore;
      } else if (header === 'CIs') {
        primaryComparison = newSortOrder === 'asc' ? a.ciCount - b.ciCount : b.ciCount - a.ciCount;
      } else if (header === 'Perception') {
        primaryComparison = perceptionSort(newSortOrder, a.perception, b.perception);
      }

      // If primary sorting results in a tie, apply secondary sorting by 'Stakeholder Group' (name).
      if (primaryComparison === 0) {
        return a.name.localeCompare(b.name);
      }

      return primaryComparison;
    });

    setSortedData(sorted);
  };

  const getMinWidth = (header: string) => {
    if (header === 'Stakeholder Group') {
      return 185;
    }
    if (header === 'Perception') {
      return 100;
    }
    if (header === 'Impact') {
      return 75;
    }
    return 50;
  };

  const MAX_CHARACTER_LIMIT = 25;

  const onHandleClickCICount = (id: string) => {
    if (programId && projectId) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}`;
      router.push(`${baseUrl}#CITable`);
    } else if (programId) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.changeImpactsAnalysis}`;
      router.push(`${baseUrl}#ciTable`);
    }
    dispatch(
      setCISummary({
        ...changeImpactState.overAllCISummary,
        filteredSGName: [sortedData?.find((item) => item.id === id)?.name],
      })
    );
  };

  return (
    <TableRoot>
      <Stack
        sx={{
          width: 700,
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingLeft: theme.spacing(2),
        }}
      >
        <Stack pb={isFullScreen ? 1 : 3}>
          <ScrollableBox
            sx={{
              height: isFullScreen ? 664 : 344,
              overflowY: 'auto',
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
              ...theme.typography.checkboxLabel,
            }}
            scrollSx={{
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
            <Table size="small">
              <TableHead
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                }}
              >
                {tableHeaders.map((header) => (
                  <TableCell
                    sx={{
                      color: '#58565D',
                      background: 'white',
                      minWidth: 70,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                    key={header}
                    onClick={() => handleSort(header)}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      sx={{ minWidth: getMinWidth(header) }}
                    >
                      {header}
                      {headerClicked === header && (
                        <IconButton size="small">
                          {sortOrder === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />}
                        </IconButton>
                      )}
                    </Stack>
                  </TableCell>
                ))}
              </TableHead>
              <TableBody>
                {sortedData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <TextButton onClick={() => onClickImpact(item.id, item?.projectId)}>
                        {item?.name?.length > MAX_CHARACTER_LIMIT ? (
                          <Tooltip
                            title={item.name}
                            filteredPlacement="top-start"
                            arrow
                            size="small"
                          >
                            <Typography
                              sx={{
                                textDecoration: 'underline',
                                maxWidth: '180px',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                fontWeight: theme.newTypography.fontWeightRegular,
                                fontFamily: theme.newTypography.fontFamilySecondary,
                                ...theme.newTypography.label.regular.s,
                              }}
                            >
                              {item.name}
                            </Typography>
                          </Tooltip>
                        ) : (
                          <Typography
                            sx={{
                              textDecoration: 'underline',
                              maxWidth: '180px',
                              fontWeight: theme.newTypography.fontWeightRegular,
                              fontFamily: theme.newTypography.fontFamilySecondary,
                              ...theme.newTypography.label.regular.s,
                            }}
                          >
                            {item.name}
                          </Typography>
                        )}
                      </TextButton>
                    </TableCell>
                    <TableCell>
                      <TruncatedTypography>{`${getImpactvalue(item.impactScore)} | ${roundToOneDecimal(item.impactScore) || 0}`}</TruncatedTypography>
                    </TableCell>
                    <TableCell>
                      <TextButton onClick={() => onHandleClickCICount(item.id)}>
                        <Typography
                          sx={{
                            textDecoration: 'underline',
                            maxWidth: '200px',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            fontWeight: theme.newTypography.fontWeightRegular,
                            fontFamily: theme.newTypography.fontFamilySecondary,
                            ...theme.newTypography.label.regular.s,
                          }}
                        >
                          {item.ciCount}
                        </Typography>
                      </TextButton>
                    </TableCell>
                    <TableCell>
                      <TruncatedTypography>{item.perception ?? 'TBD'}</TruncatedTypography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {isFullScreen && (
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={tableHeaders.length + 1} align="center" />
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </ScrollableBox>
        </Stack>
        <Stack>
          <SuggestedActionSections
            value={averageScore}
            handleChange={handleChange}
            sliderData={sliderData}
            minValue={0.9}
            maxValue={5.1}
            steps={1}
            valueLabelFormat={valueLabelFormat}
            isCustomSlider
            impactLevel={impactLevel}
            impactedLabel={impactLabel}
            isFullScreen={isFullScreen}
          />
        </Stack>
      </Stack>
    </TableRoot>
  );
};

export default DynamicTable;
