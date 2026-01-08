// react
import React, { useEffect, useState } from 'react';

// mui
import {
  Table,
  TableCell,
  TableContainer,
  TableRow,
  IconButton,
  TableSortLabel,
  Box,
  styled,
  Typography,
  useTheme,
} from '@mui/material';
import { Stack, useMediaQuery } from '@mui/system';

// components
import {
  getCellColor,
  sortedRows,
  headers,
  subHeaders,
  getImpactvalue,
} from '@/stories/components/CISummaryOrgHeatMap/Utils';
import { CISummaryToolTip } from 'src/stories/components/CISummaryOrgHeatMap/CISummaryToolTip';
import OrganisationTooltip from 'src/stories/components/CITooltip/OrganisationTooltip';
import PersonaTooltip from 'src/stories/components/CITooltip/PersonaTooltip';

// icons
import Iconify from 'src/stories/components/Iconify/Iconify';

// utils
import { roundToOneDecimal } from 'src/utils/utils';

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

const CISummaryOrgHeatMap = ({
  switchType,
  category,
  data,
  activeIndex,
  programId,
  projectId,
  onChangePersonaSortOrder,
  sortPersonaOrder,
  onChangeOrgSortOrder,
  sortOrgOrder,
}) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredSubHeader, setHoveredSubHeader] = useState<number | null>(null);
  const [hoveredColumn, setHoveredColumn] = useState<string | null>(null);
  const theme = useTheme();
  const [order, setOrder] = useState<'asc' | 'desc'>(
    switchType === 'Personas' ? sortPersonaOrder : sortOrgOrder
  );
  const [orderBy, setOrderBy] = useState('totalavg');
  const [expandedHeader, setExpandedHeader] = useState('People');
  const [openFirstColumnTooltip, setOpenFirstColumnTooltip] = useState(false);
  const [clickedRow, setClickedRow] = useState<number | null>(null);
  useEffect(() => {
    setOpenFirstColumnTooltip(false);
  }, [activeIndex]);
  useEffect(() => {
    setOrderBy('totalavg');
  }, []);

  const rows = data.map((item) => ({
    id: item.id || 0,
    [switchType]: item.name,
    CIs: item.ciCount,
    totalavg: item.totall4ciavg || 0,
    peopleavg: item.people || 0,
    processavg: item.process || 0,
    technologyavg: item.technology || 0,
    commscount: activeIndex ? item.commsCount : item.commscount || 0,
    perception: activeIndex ? item.perceptionOfChange : item.perception || 0,
    employees: item.employees || 0,
    'Employee experience': item.peopleSubcategories.employeeExperience || 0,
    Leadership: item.peopleSubcategories.leadership || 0,
    'Culture and behavior': item.peopleSubcategories.cultureAndBehaviorChange || 0,
    'Learning and skilling': item.peopleSubcategories.learningSkilling || 0,
    'Inclusion and diversity': item.peopleSubcategories.IDE || 0,
    'Operating model': item.processSubcategories.opModel || 0,
    'Process and procedures': item.processSubcategories.processProcedures || 0,
    'Organizational design': item.processSubcategories.orgDesign || 0,
    'Roles and responsibilities': item.processSubcategories.rolesResponsibilities || 0,
    'Ways of working': item.processSubcategories.waysOfWorking || 0,
    Governance: item.processSubcategories.governance || 0,
    Sustainability: item.processSubcategories.sustainability || 0,
    'Data and analytics': item.technologySubcategories.dataAnalytics || 0,
    'Insights and reporting': item.technologySubcategories.insightsReporting || 0,
    Security: item.technologySubcategories.security || 0,
    'Systems and platforms': item.technologySubcategories.systemsPlatforms || 0,
    'Tools and templates': item.technologySubcategories.toolsTemplates || 0,
    sgdetails: item.sgdetails || 0,
  }));

  const sortedData = sortedRows(rows, order, orderBy);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
    if (switchType === 'Personas') {
      onChangePersonaSortOrder(isAsc ? 'desc' : 'asc');
    } else {
      onChangeOrgSortOrder(isAsc ? 'desc' : 'asc');
    }
  };

  const handleToggleSubHeaders = (header) => {
    setExpandedHeader((prev) => (prev === header ? '' : header));
  };

  const subCategoriesMap = {
    'Employee experience': 'employeeExperience',
    Leadership: 'leadership',
    'Culture and behavior': 'cultureBehaviorChange',
    'Learning and skilling': 'learningSkilling',
    'Inclusion and diversity': 'ide',
    Governance: 'governance',
    'Operating model': 'opModel',
    'Organizational design': 'orgDesign',
    'Process and procedures': 'processProcedure',
    Sustainability: 'sustainability',
    'Roles and responsibilities': 'rolesResponsibilities',
    'Ways of working': 'workingWays',
    'Data and analytics': 'dataAnalytics',
    'Insights and reporting': 'insightsReporting',
    Security: 'security',
    'Systems and platforms': 'systemPlatform',
    'Tools and templates': 'toolsTemplate',
  };

  const isXLScreen = useMediaQuery(theme.breakpoints.up('xl'));
  const isLGScreen = useMediaQuery(theme.breakpoints.between('lg', 'xl'));

  const getWidth = () => {
    if (isXLScreen) {
      return '85px';
    }
    if (isLGScreen) {
      return '74px';
    }
    return '45px';
  };

  const getHeight = () => {
    if (data.length <= 11) return '400px';
    if (data.length > 11 && data.length < 14) {
      return `${400 + (data.length - 12) * 30}px`;
    }
    return '500px';
  };

  const getSubHeader = (subHeader) => {
    switch (subHeader) {
      case 'peopleavg':
        return 'People';
      case 'processavg':
        return 'Process';
      case 'technologyavg':
        return 'Technology';
      default:
        return subHeader;
    }
  };

  return (
    <TableContainer>
      <Table>
        <TableRow>
          <TableCell />
          <TableCell />
          {headers.map((header, index) => (
            <TableCell
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              colSpan={expandedHeader === header ? subHeaders[header].length : 1}
              sx={{
                borderBottom: '2px solid  #ccc',
                borderRight: index !== headers.length - 1 ? '2px solid #f0f0f0' : 'none',
                padding: '0px',
                height: '40px',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    maxWidth: expandedHeader !== header ? '85px' : 'fit-content',
                  }}
                >
                  <Box
                    sx={{
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      textAlign: 'center',
                      fontWeight: 500,
                      color: theme.newPalette.texts[20],
                      fontSize: theme.spacing(1.75),
                      fontFamily: 'Graphik',
                      lineHeight: '19.60px',
                    }}
                  >
                    {header}
                  </Box>
                  {subHeaders[header].length > 1 && expandedHeader !== header && (
                    <IconButton
                      onClick={() => handleToggleSubHeaders(header)}
                      sx={{
                        '&:hover': {
                          backgroundColor: expandedHeader !== header ? '#f0f0f0' : 'transparent',
                        },
                      }}
                    >
                      {expandedHeader !== header && (
                        <Iconify
                          icon="ri:expand-horizontal-s-line"
                          sx={{
                            fontSize: theme.spacing(2),
                            color: theme.newPalette.texts[35],
                          }}
                        />
                      )}
                    </IconButton>
                  )}
                </Box>
              </Box>
            </TableCell>
          ))}
        </TableRow>
        <TableRow>
          <TableCell
            sx={{
              width: '150px',
              padding: '0px',
              height: '40px',
              fontWeight: 'Bold',
            }}
          >
            <TableSortLabel
              active={orderBy === switchType}
              direction={orderBy === switchType ? order : 'desc'}
              onClick={() => handleRequestSort(switchType)}
              sx={{
                fontWeight: '500',
                fontSize: '14px',
                whiteSpace: 'nowrap',
              }}
            >
              {(switchType?.charAt(0)?.toUpperCase() ?? '') +
                (switchType?.slice(1)?.toLowerCase() ?? '')}
            </TableSortLabel>
          </TableCell>
          <TableCell
            sx={{
              width: '50px',
              height: '40px',
              fontWeight: 'Bold',
              padding: '0px',
            }}
          >
            <TableSortLabel
              active={orderBy === 'CIs'}
              direction={orderBy === 'CIs' ? order : 'desc'}
              onClick={() => handleRequestSort('CIs')}
            >
              CIs
            </TableSortLabel>
          </TableCell>
          {headers.map((header) =>
            expandedHeader === header ? (
              subHeaders[header].map((subHeader, subIndex) => (
                <TableCell
                  onMouseEnter={() => {
                    setHoveredSubHeader(subHeader);
                  }}
                  onMouseLeave={() => {
                    setHoveredSubHeader(null);
                  }}
                  // eslint-disable-next-line react/no-array-index-key
                  key={subIndex}
                  align="center"
                  sx={{
                    maxWidth: getWidth(),
                    height: '40px',
                    borderRight: '2px solid white',
                    padding: '0px',
                  }}
                >
                  <TableSortLabel
                    active={orderBy === subHeader}
                    direction={orderBy === subHeader ? order : 'desc'}
                    onClick={() => handleRequestSort(subHeader)}
                  >
                    <Box
                      sx={{
                        width: isLGScreen ? '48px' : '60px',
                        paddingLeft: isLGScreen ? '0px' : '5px',
                        fontFamily: 'Graphik',
                        fontSize: '12px',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                        textAlign: 'center',
                        fontWeight: ['peopleavg', 'processavg', 'technologyavg'].includes(subHeader)
                          ? 'bold'
                          : 400,
                      }}
                    >
                      {['peopleavg', 'processavg', 'technologyavg'].includes(subHeader)
                        ? 'Average'
                        : subHeader}
                    </Box>
                    {hoveredSubHeader === subHeader &&
                      !(
                        subHeader === 'peopleavg' ||
                        subHeader === 'processavg' ||
                        subHeader === 'technologyavg'
                      ) && (
                        <CISummaryToolTip
                          content={
                            <Stack
                              direction="column"
                              gap={1}
                              sx={{
                                // width: '277px',
                                maxHeight: getHeight(),
                                overflowY: 'auto',
                                scrollBehavior: 'smooth',
                                '::-webkit-scrollbar': {
                                  width: '8px',
                                },
                                '::-webkit-scrollbar-thumb': {
                                  backgroundColor: '#888',
                                  borderRadius: '4px',
                                },
                                '::-webkit-scrollbar-thumb:hover': {
                                  backgroundColor: '#555',
                                },
                              }}
                            >
                              <Box
                                sx={{
                                  fontFamily: 'Graphik',
                                  fontSize: '14px',
                                  fontWeight: 500,
                                  lineHeight: '19.6px',
                                  textAlign: 'left',
                                  textUnderlinePosition: 'from-font',
                                  textDecorationSkipInk: 'none',
                                }}
                              >
                                {subHeader}{' '}
                                {` | ${category[header.toLocaleLowerCase()][subCategoriesMap[subHeader]].scale ? category[header.toLocaleLowerCase()][subCategoriesMap[subHeader]].scale : 'No Impact'} - ${roundToOneDecimal(category[header.toLocaleLowerCase()][subCategoriesMap[subHeader]].score) ? roundToOneDecimal(category[header.toLocaleLowerCase()][subCategoriesMap[subHeader]].score) : 0}`}
                              </Box>
                            </Stack>
                          }
                          placement="bottom"
                        />
                      )}
                    {hoveredSubHeader === subHeader &&
                      (subHeader === 'peopleavg' ||
                        subHeader === 'processavg' ||
                        subHeader === 'technologyavg') && (
                        <CISummaryToolTip
                          content={
                            <Stack
                              direction="column"
                              gap={1}
                              sx={{
                                maxHeight: getHeight(),
                                overflowY: 'auto',
                                scrollBehavior: 'smooth',
                                '::-webkit-scrollbar': {
                                  width: '8px',
                                },
                                '::-webkit-scrollbar-thumb': {
                                  backgroundColor: '#888',
                                  borderRadius: '4px',
                                },
                                '::-webkit-scrollbar-thumb:hover': {
                                  backgroundColor: '#555',
                                },
                              }}
                            >
                              <Box
                                sx={{
                                  fontFamily: 'Graphik',
                                  fontSize: '14px',
                                  fontWeight: 500,
                                  lineHeight: '19.6px',
                                  textAlign: 'left',
                                  textUnderlinePosition: 'from-font',
                                  textDecorationSkipInk: 'none',
                                }}
                              >
                                <strong>{header} </strong>{' '}
                                {` | ${category[header.toLocaleLowerCase()].scale ? category[header.toLocaleLowerCase()].scale : 'No Impact'} - ${roundToOneDecimal(category[header.toLocaleLowerCase()].score) ? roundToOneDecimal(category[header.toLocaleLowerCase()].score) : 0}`}
                              </Box>
                            </Stack>
                          }
                          placement="bottom"
                        />
                      )}
                  </TableSortLabel>
                </TableCell>
              ))
            ) : (
              <TableCell
                key={header}
                align="center"
                sx={{
                  borderRight: '2px solid white',
                  backgroundColor: '#E6E6E6',
                  padding: '0px',
                }}
              >
                {header === 'Total' ? (
                  <TableSortLabel
                    active={orderBy === 'totalavg'}
                    direction={orderBy === 'totalavg' ? order : 'desc'}
                    onClick={() => handleRequestSort('totalavg')}
                  >
                    <Box
                      sx={{ paddingLeft: '5px', fontSize: '12px', fontWeight: 'bold' }}
                    >{`Average`}</Box>
                  </TableSortLabel>
                ) : header === 'People' ? (
                  <TableSortLabel
                    active={orderBy === 'peopleavg'}
                    direction={orderBy === 'peopleavg' ? order : 'desc'}
                    onClick={() => handleRequestSort('peopleavg')}
                    onMouseEnter={() => {
                      setHoveredColumn('peopleavg');
                    }} // Set the specific subHeader for tooltips
                    onMouseLeave={() => setHoveredColumn(null)}
                  >
                    <Box
                      sx={{ paddingLeft: '5px', fontSize: '12px', fontWeight: 'bold' }}
                    >{`Average`}</Box>
                    {hoveredColumn === 'peopleavg' && (
                      <CISummaryToolTip
                        content={
                          <Stack
                            direction="column"
                            gap={1}
                            sx={{
                              maxHeight: getHeight(),
                              overflowY: 'auto',
                              scrollBehavior: 'smooth',
                              '::-webkit-scrollbar': {
                                width: '8px',
                              },
                              '::-webkit-scrollbar-thumb': {
                                backgroundColor: '#888',
                                borderRadius: '4px',
                              },
                              '::-webkit-scrollbar-thumb:hover': {
                                backgroundColor: '#555',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                fontFamily: 'Graphik',
                                fontSize: '14px',
                                fontWeight: 500,
                                lineHeight: '19.6px',
                                textAlign: 'left',
                                textUnderlinePosition: 'from-font',
                                textDecorationSkipInk: 'none',
                              }}
                            >
                              <strong>People</strong>{' '}
                              {` | ${category.people.scale ? category.people.scale : 'No Impact'} - ${roundToOneDecimal(category.people.score) ? roundToOneDecimal(category.people.score) : 0}`}
                            </Box>
                          </Stack>
                        }
                        placement="bottom"
                      />
                    )}
                  </TableSortLabel>
                ) : header === 'Process' ? (
                  <TableSortLabel
                    active={orderBy === 'processavg'}
                    direction={orderBy === 'processavg' ? order : 'desc'}
                    onClick={() => handleRequestSort('processavg')}
                    onMouseEnter={() => {
                      setHoveredColumn('processavg');
                    }} // Set the specific subHeader for tooltips
                    onMouseLeave={() => setHoveredColumn(null)}
                  >
                    <Box
                      sx={{ paddingLeft: '5px', fontSize: '12px', fontWeight: 'bold' }}
                    >{`Average`}</Box>
                    {hoveredColumn === 'processavg' && (
                      <CISummaryToolTip
                        content={
                          <Stack
                            direction="column"
                            gap={1}
                            sx={{
                              maxHeight: getHeight(),
                              overflowY: 'auto',
                              scrollBehavior: 'smooth',
                              '::-webkit-scrollbar': {
                                width: '8px',
                              },
                              '::-webkit-scrollbar-thumb': {
                                backgroundColor: '#888',
                                borderRadius: '4px',
                              },
                              '::-webkit-scrollbar-thumb:hover': {
                                backgroundColor: '#555',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                fontFamily: 'Graphik',
                                fontSize: '14px',
                                fontWeight: 500,
                                lineHeight: '19.6px',
                                textAlign: 'left',
                                textUnderlinePosition: 'from-font',
                                textDecorationSkipInk: 'none',
                              }}
                            >
                              <strong>Process</strong>{' '}
                              {` | ${category.process.scale ? category.process.scale : 'No Impact'} - ${roundToOneDecimal(category.process.score) ? roundToOneDecimal(category.process.score) : 0}`}
                            </Box>
                          </Stack>
                        }
                        placement="bottom"
                      />
                    )}
                  </TableSortLabel>
                ) : header === 'Technology' ? (
                  <TableSortLabel
                    active={orderBy === 'technologyavg'}
                    direction={orderBy === 'technologyavg' ? order : 'desc'}
                    onClick={() => handleRequestSort('technologyavg')}
                    onMouseEnter={() => {
                      setHoveredColumn('technologyavg');
                    }} // Set the specific subHeader for tooltips
                    onMouseLeave={() => setHoveredColumn(null)}
                  >
                    <Box
                      sx={{ paddingLeft: '5px', fontSize: '12px', fontWeight: 'bold' }}
                    >{`Average`}</Box>
                    {hoveredColumn === 'technologyavg' && (
                      <CISummaryToolTip
                        content={
                          <Stack
                            direction="column"
                            gap={1}
                            sx={{
                              maxHeight: getHeight(),
                              overflowY: 'auto',
                              scrollBehavior: 'smooth',
                              '::-webkit-scrollbar': {
                                width: '8px',
                              },
                              '::-webkit-scrollbar-thumb': {
                                backgroundColor: '#888',
                                borderRadius: '4px',
                              },
                              '::-webkit-scrollbar-thumb:hover': {
                                backgroundColor: '#555',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                fontFamily: 'Graphik',
                                fontSize: '14px',
                                fontWeight: 500,
                                lineHeight: '19.6px',
                                textAlign: 'left',
                                textUnderlinePosition: 'from-font',
                                textDecorationSkipInk: 'none',
                              }}
                            >
                              <strong>Technology</strong>{' '}
                              {` | ${category.technology.scale ? category.technology.scale : 'No Impact'} - ${roundToOneDecimal(category.technology.score) ? roundToOneDecimal(category.technology.score) : 0}`}
                            </Box>
                          </Stack>
                        }
                        placement="bottom"
                      />
                    )}
                  </TableSortLabel>
                ) : null}
              </TableCell>
            )
          )}
        </TableRow>

        {sortedData.map((row, rowIndex) => (
          <TableRow
            // eslint-disable-next-line react/no-array-index-key
            key={rowIndex}
            onMouseEnter={() => {
              setHoveredRow(rowIndex);
              setHoveredColumn('first');
            }}
            onMouseLeave={() => {
              setHoveredRow(null);
              setHoveredColumn(null);
            }}
            style={{ position: 'relative', height: '40px' }}
          >
            {/* First Column with Tooltip */}
            <TableCell
              sx={{
                fontFamily: 'Graphik',
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '19.6px',
                padding: '0px',
              }}
            >
              <Box
                sx={{
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  cursor: 'pointer',

                  width: '145px',
                }}
                onClick={() => {
                  setOpenFirstColumnTooltip(true);
                  setClickedRow(rowIndex);
                }}
              >
                {row[switchType]}
              </Box>

              {openFirstColumnTooltip && clickedRow === rowIndex && (
                <CISummaryToolTip
                  content={
                    switchType === 'Personas' ? (
                      <PersonaTooltip
                        rows={row}
                        setOpenFirstColumnTooltip={setOpenFirstColumnTooltip}
                        programId={programId}
                        projectId={projectId}
                      />
                    ) : (
                      <OrganisationTooltip
                        row={row}
                        switchType={switchType}
                        setOpenFirstColumnTooltip={setOpenFirstColumnTooltip}
                        programId={programId}
                        projectId={projectId}
                        activeIndex={activeIndex}
                      />
                    )
                  }
                  open={openFirstColumnTooltip}
                  placement="right"
                >
                  <div />
                </CISummaryToolTip>
              )}
            </TableCell>

            {/* CIs Column */}
            <TableCell sx={{ padding: '0px' }}>{row.CIs}</TableCell>

            {/* Expanded Header Cells with Tooltip */}
            {headers.map((header) => (
              <React.Fragment key={header}>
                {expandedHeader === header ? (
                  subHeaders[header].map((subHeader) => (
                    <TableCell
                      key={subHeader}
                      onMouseEnter={() => {
                        setHoveredColumn(subHeader);
                      }} // Set the specific subHeader for tooltips
                      onMouseLeave={() => setHoveredColumn(null)} // Reset hover when leaving the subHeader cell
                      sx={{
                        cursor: 'pointer',
                        backgroundColor: getCellColor(row[subHeader], theme),
                        border: '2px solid white',
                        filter:
                          hoveredRow === rowIndex &&
                          hoveredColumn === subHeader &&
                          row[subHeader] > 0
                            ? 'blur(1px) drop-shadow(0 0 8px #7947F9) brightness(1)'
                            : 'none',
                      }}
                    >
                      {hoveredRow === rowIndex && hoveredColumn === subHeader && (
                        <CISummaryToolTip
                          content={
                            <Stack direction="column" spacing={1}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                              >
                                {`${row[`${switchType}`]} | ${getSubHeader(subHeader)}`}
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                              >
                                <div
                                  style={{
                                    height: '10px',
                                    borderRadius: '50%',
                                    marginRight: '5px',
                                    background: getCellColor(row[subHeader], theme),
                                  }}
                                />
                                {`${getImpactvalue(row[subHeader])} | ${roundToOneDecimal(row[subHeader])}`}
                              </Box>
                            </Stack>
                          }
                          open
                          placement="bottom"
                        >
                          <div />
                        </CISummaryToolTip>
                      )}
                    </TableCell>
                  ))
                ) : (
                  <TableCell
                    onMouseEnter={() => setHoveredColumn(header)} // Set the specific subHeader for tooltips
                    onMouseLeave={() => setHoveredColumn(null)} // Reset hover when leaving the subHeader cell
                    sx={{
                      backgroundColor: getCellColor(
                        row[subHeaders[header][subHeaders[header].length - 1]],
                        theme
                      ),
                      cursor: 'pointer',
                      border: '2px solid white',
                      filter:
                        hoveredRow === rowIndex &&
                        hoveredColumn === header &&
                        row[subHeaders[header][subHeaders[header].length - 1]] > 0
                          ? 'blur(1px) drop-shadow(0 0 8px #7947F9) brightness(1)'
                          : 'none',
                    }}
                  >
                    {hoveredRow === rowIndex && hoveredColumn === header && (
                      <CISummaryToolTip
                        content={
                          <Stack direction="column" spacing={1}>
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                            >
                              {`${row[`${switchType}`]} | ${header}`}
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                            >
                              <div
                                style={{
                                  height: '10px',
                                  borderRadius: '50%',
                                  marginRight: '5px',
                                  background: getCellColor(
                                    row[subHeaders[header][subHeaders[header].length - 1]],
                                    theme
                                  ),
                                }}
                              />

                              {`${getImpactvalue(row[subHeaders[header][subHeaders[header].length - 1]])} | ${roundToOneDecimal(row[subHeaders[header][subHeaders[header].length - 1]])}`}
                            </Box>
                          </Stack>
                        }
                        open
                        placement="bottom"
                      >
                        <div />
                      </CISummaryToolTip>
                    )}
                  </TableCell>
                )}
              </React.Fragment>
            ))}
          </TableRow>
        ))}
      </Table>
    </TableContainer>
  );
};

export default CISummaryOrgHeatMap;
