// react
import React, { useState } from 'react';

// mui
import {
  Stack,
  useTheme,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  styled,
  Box,
  Typography,
} from '@mui/material';

// component
import { Tooltip } from '@/stories/components/Tooltip';

// static
import { fadeInTimeout, mostSignificantImpactLabels } from 'src/_cmp_static';

// component
import {
  SkeletonLoading,
  SkeletonLoadingType,
} from '@/stories/components/SkeletonLoading/SkeletonLoading';

// utils
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';
import { LevelType } from 'src/@types/global';
import { roundToOneDecimal } from 'src/utils/utils';

interface additionalCIProps {
  additionalSignificantCI: string;
  impactScore: string;
  noOfImpactedGroup: string;
  noOfImpactEmployees: string;
  risk: string;
  noOfPlannedComs: string;
  noAssignedInter: string;
  mostImpactedSub: string;
}

interface mostImpactedSGProps {
  id: string;
  name: string;
}
interface MostSignificantCIAdditionalProps {
  rowsImpact?: HighestCICurrMonthItem[];
  mostImpactedSG: string;
  isSkeletonLoading?: boolean;
  handleExploreMore: (index) => void;
  level?: string;
  projectName: string;
}

interface HighestCICurrMonthItem {
  id: string; // UUID as a string
  name: string;
  projectId: string; // UUID as a string
  impactScore: number;
  impactCategory: string;
  finalScore: number;
  riskScore: number;
  riskCategory: string;
  impactStakeholderGroups: number;
  estimatedNoOfEmployees: string; // Assuming it's a comma-separated string of categories
  plannedCommunicationCount: number;
  assignedInterventionsCount: number;
  mostImpactedSubCategory: string;
}

const StyledTableCell = styled(TableCell)(() => ({
  ...useTheme().newTypography.label.regular.s,
  backgroundColor: 'white',
  height: '32px',
  padding: '0px',
  fontWeight: 400,
  minWidth: '140px',
}));

const StyledTableRowCell = styled(TableCell)(() => ({
  ...useTheme().newTypography.label.regular.s,
  height: '40px',
  padding: '0px',
  fontWeight: 400,
  minWidth: '140px',
}));

const StyledTableRowCellNoData = styled(Typography)(() => ({
  color: useTheme().newPalette.neutrals[60],
  fontSize: '12px',
}));

const StyledStack = styled(Stack)(() => ({
  flexDirection: 'row',
  height: '40px',
  paddingRight: '45px',
  justifyContent: 'space-between',
  alignItems: 'center',
}));

const StyledDiver = styled(Divider)(() => ({
  borderColor: useTheme().newPalette.neutrals[90],
  width: '85%',
}));

const filterName: Array<any> = [];

const StyledRow = styled(Divider)(() => ({
  borderColor: useTheme().newPalette.neutrals[90],
  width: '100%',
}));
export function MostSignificantCIAdditional({
  rowsImpact,
  mostImpactedSG,
  isSkeletonLoading,
  handleExploreMore,
  level,
  projectName,
}: MostSignificantCIAdditionalProps) {
  const theme = useTheme();
  const renderText = (text: string | number | undefined | null) => {
    if (text === '' || text === null || text === undefined || text === 0) {
      return <StyledTableRowCellNoData>No data</StyledTableRowCellNoData>;
    }

    return text;
  };

  const calculateMaxDisplayLength = (minWidth: number) => {
    const averageCharWidth = 10;
    return Math.floor(minWidth / averageCharWidth);
  };

  const renderTooltipRowDetails = (tooltipBodyDetails: HighestCICurrMonthItem, index) => (
    <Stack sx={{ mt: theme.spacing(1) }}>
      <Typography
        sx={{
          ...theme.newTypography.label.medium.m,
          fontWeight: 500,
          width: '90%',
          mb: theme.spacing(1),
        }}
      >
        {tooltipBodyDetails.name}
      </Typography>
      <Typography
        sx={{
          ...theme.newTypography.label.regular.s,
          color: theme.newPalette.neutrals[20],
          width: theme.spacing(32.5),
          textAlign: 'justify',
        }}
      >
        {level === LevelType.PROJECT ? (
          <span>{`In the ${projectName} project`}</span>
        ) : (
          <span>{`In the ${projectName} program`}</span>
        )}
      </Typography>
      <StyledStack
        sx={{
          mt: theme.spacing(2),
        }}
      >
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.impactScore}
        </Typography>

        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {`${tooltipBodyDetails.impactCategory ? tooltipBodyDetails.impactCategory : 'No Impact'} | ${tooltipBodyDetails.impactScore ? roundToOneDecimal(Math.trunc(Number(tooltipBodyDetails.impactScore) * 100) / 100) : 'No data'}`}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack
        sx={{
          height: '58px',
        }}
      >
        <Typography sx={{ ...theme.newTypography.label.regular.s, width: '70%' }}>
          {mostSignificantImpactLabels.noOfImpactedGroup(mostImpactedSG)}
        </Typography>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {tooltipBodyDetails.impactStakeholderGroups
            ? tooltipBodyDetails.impactStakeholderGroups
            : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.noOfImpactEmployees}
        </Typography>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {tooltipBodyDetails.estimatedNoOfEmployees
            ? tooltipBodyDetails.estimatedNoOfEmployees
            : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.riskImpact}
        </Typography>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {tooltipBodyDetails.riskCategory ? tooltipBodyDetails.riskCategory : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.noOfPlannedComs}
        </Typography>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {tooltipBodyDetails.plannedCommunicationCount
            ? tooltipBodyDetails.plannedCommunicationCount
            : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.noAssignedInter}
        </Typography>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {tooltipBodyDetails.assignedInterventionsCount
            ? tooltipBodyDetails.assignedInterventionsCount
            : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <StyledStack>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>
          {mostSignificantImpactLabels.mostImpactedSub}
        </Typography>
        <Typography
          sx={{
            ...theme.newTypography.label.regular.s,
            whiteSpace: 'normal',
            textAlign: 'right',
            wordBreak: 'break-word',
          }}
        >
          {tooltipBodyDetails.mostImpactedSubCategory
            ? tooltipBodyDetails.mostImpactedSubCategory
            : 'No data'}
        </Typography>
      </StyledStack>
      <StyledDiver />
      <div
        style={{ cursor: 'pointer', width: '100px' }}
        onClick={(e) => {
          if (rowsImpact?.slice(1).length) {
            handleExploreMore(rowsImpact?.slice(1)[index]);
          }
        }}
      >
        <Typography
          sx={{
            ...theme.newTypography.label.regular.s,
            color: 'text',
            textDecoration: 'underline',
            marginTop: '20px',
          }}
        >
          Explore more
        </Typography>
      </div>
    </Stack>
  );

  return (
    <Stack>
      <Divider sx={{ borderColor: theme.newPalette.grey[70], my: theme.spacing(3) }} />
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ maxHeight: '200px', maxWidth: '100%' }}>
          <TableContainer
            sx={{
              maxWidth: '100%',
              overflow: 'hidden',
            }}
          >
            <Table sx={{ tableLayout: 'fixed' }}>
              <SkeletonLoading
                variant={SkeletonLoadingType.SIMPLE_CARD}
                crossFadeChildren={isSkeletonLoading}
                fadeInTimeout={fadeInTimeout}
                sx={{
                  alignItems: 'normal',
                  my: isSkeletonLoading ? 'inherit' : 1,
                  height: isSkeletonLoading ? 'inherit' : 32,
                  borderRadius: 1,
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        ...useTheme().newTypography.label.regular.s,
                        backgroundColor: 'white',
                        height: '40px',
                        padding: '0px',
                        fontWeight: 400,
                        minWidth: '340px',
                        '&:first-of-type ': {
                          paddingLeft: '0px',
                        },
                      }}
                    >
                      {mostSignificantImpactLabels.additionalSignificantCI}
                    </TableCell>
                    <StyledTableCell>{mostSignificantImpactLabels.impactScore}</StyledTableCell>
                    <StyledTableCell>
                      {mostSignificantImpactLabels.noOfImpactedGroup(mostImpactedSG)}
                    </StyledTableCell>
                    <StyledTableCell>
                      {mostSignificantImpactLabels.noOfImpactEmployees}
                    </StyledTableCell>
                    <StyledTableCell>{mostSignificantImpactLabels.riskImpact}</StyledTableCell>
                    <StyledTableCell>{mostSignificantImpactLabels.noOfPlannedComs}</StyledTableCell>
                  </TableRow>
                </TableHead>
              </SkeletonLoading>
              <TableBody>
                {rowsImpact?.slice(1).map((row, index) => {
                  filterName.push([row]);
                  return (
                    <SkeletonLoading
                      key={row.id}
                      variant={SkeletonLoadingType.SIMPLE_CARD}
                      crossFadeChildren={isSkeletonLoading}
                      fadeInTimeout={fadeInTimeout}
                      sx={{
                        alignItems: 'normal',
                        my: isSkeletonLoading ? 'inherit' : 1,
                        height: isSkeletonLoading ? 'inherit' : 16,
                        borderRadius: 1,
                      }}
                    >
                      <Tooltip
                        title={renderTooltipRowDetails(row, index)}
                        sx={{ minHeight: '430px', width: '313px' }}
                        placement="right"
                        filteredPlacement="right"
                      >
                        <div>
                          <TableRow
                            key={row.id}
                            sx={{
                              '&:hover': {
                                backgroundColor: '#F5F5F5',
                              },
                            }}
                          >
                            <TableCell
                              sx={{
                                ...theme.newTypography.label.medium.s,
                                height: '40px',
                                padding: '0px',
                                fontWeight: 400,
                                minWidth: '340px',
                                '&:first-of-type ': {
                                  paddingLeft: '0px',
                                  ...theme.newTypography.label.medium.s,
                                },
                              }}
                            >
                              <Typography
                                sx={{
                                  fontWeight: 500,
                                  color: '#313034',
                                  fontSize: '12px',
                                  lineHeight: '130%',
                                }}
                              >
                                {shortenToDisplayLength(row.name, calculateMaxDisplayLength(340))}
                              </Typography>
                            </TableCell>
                            <StyledTableRowCell>
                              {renderText(
                                `${row.impactCategory ? row.impactCategory : 'No Impact'} | ${row.impactScore ? roundToOneDecimal(Math.trunc(Number(row.impactScore) * 100) / 100) : 'No data'}`
                              )}
                            </StyledTableRowCell>
                            <StyledTableRowCell>
                              {renderText(row.impactStakeholderGroups)}
                            </StyledTableRowCell>
                            <StyledTableRowCell>
                              {renderText(row.estimatedNoOfEmployees)}
                            </StyledTableRowCell>
                            <StyledTableRowCell>{renderText(row.riskCategory)}</StyledTableRowCell>
                            <StyledTableRowCell>
                              {renderText(row.plannedCommunicationCount)}
                            </StyledTableRowCell>
                          </TableRow>
                          <StyledRow />
                        </div>
                      </Tooltip>
                    </SkeletonLoading>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>
    </Stack>
  );
}

export default MostSignificantCIAdditional;
