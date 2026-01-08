// react
import React from 'react';

// mui
import {
  Skeleton,
  TableCell,
  TableRow,
  alpha,
  useTheme,
  TableBody,
  SvgIcon,
  Table,
  TableHead,
} from '@mui/material';
import { Stack, styled } from '@mui/system';

// iconify
import { Iconify } from 'src/stories/components/Iconify';

// components
import { getImpactvalue } from 'src/stories/components/CISummaryOrgHeatMap/Utils';

// hooks
import useChangeImpactsPersona from 'src/hooks/backend/useChangeImpactsPersona';

// utils
import { roundToOneDecimal } from 'src/utils/utils';

interface RowData {
  [key: string]: string | number;
  peopleavg: number;
  processavg: number;
  technologyavg: number;
  commscount: number;
  perception: number;
  CIs: number;
  employees: number;
}

interface OrganisationTooltipProps {
  row: RowData;
  switchType: string;
  setOpenFirstColumnTooltip: (open: boolean) => void;
  programId: string;
  projectId?: string;
  activeIndex: number;
}

const OrganisationTooltip: React.FC<OrganisationTooltipProps> = ({
  row,
  switchType,
  setOpenFirstColumnTooltip,
  programId,
  projectId,
  activeIndex,
}) => {
  const { isLoadingpersonaPopupData, personaPopupData } = useChangeImpactsPersona(
    projectId,
    programId,
    row.id,
    activeIndex
  );

  const StyledIconify = styled(Iconify)(({ theme }) => ({
    color: theme.palette.cmp.iconDarkGrey,
    fontSize: theme.spacing(3),
    transformOrigin: 'center',
  }));
  const theme = useTheme();
  return (
    <Stack direction="column" spacing={1}>
      <Stack
        direction="row"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0px 24px',
          alignItems: 'center',
        }}
        spacing={1}
      >
        <div style={{ fontSize: 'large' }}>{`${row[`${switchType}`]} details`}</div>
        <div
          onClick={() => {
            setOpenFirstColumnTooltip(false);
          }}
          style={{ cursor: 'pointer' }}
        >
          <SvgIcon>
            <StyledIconify icon={'ic:baseline-clear'} />
          </SvgIcon>
        </div>
      </Stack>

      <Stack direction="row" spacing={0.5}>
        <Stack direction="column">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ borderBottom: ' 2px solid #E5E5E6' }}>
                <TableCell sx={{ background: '#fff' }}>{'Category'}</TableCell>
                <TableCell sx={{ background: '#fff' }}>{'Impact'}</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {!isLoadingpersonaPopupData ? (
                <>
                  <TableRow sx={{ borderBottom: ' 1px solid #E5E5E6' }}>
                    <TableCell>{` People`}</TableCell>
                    <TableCell
                      sx={{ minWidth: '100px' }}
                    >{`${getImpactvalue(personaPopupData[0]?.peopleaverage)} | ${roundToOneDecimal(personaPopupData[0]?.peopleaverage)}`}</TableCell>
                  </TableRow>
                  <TableRow sx={{ borderBottom: ' 1px solid #E5E5E6' }}>
                    <TableCell>{` Process`}</TableCell>
                    <TableCell
                      sx={{ minWidth: '100px' }}
                    >{`${getImpactvalue(personaPopupData[0]?.processaverage)} | ${roundToOneDecimal(personaPopupData[0]?.processaverage)}`}</TableCell>
                  </TableRow>
                  <TableRow sx={{ borderBottom: ' 2px solid #E5E5E6' }}>
                    <TableCell>{` Technology`}</TableCell>
                    <TableCell
                      sx={{ minWidth: '100px' }}
                    >{`${getImpactvalue(personaPopupData[0]?.technologyaverage)} | ${roundToOneDecimal(personaPopupData[0]?.technologyaverage)}`}</TableCell>
                  </TableRow>
                </>
              ) : (
                [...Array(3)].map((_, index) => (
                  <TableRow key={`table-row-${index}`}>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4) }}
                      />
                    </TableCell>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        sx={{
                          backgroundColor: alpha(theme.newPalette.grey[90], 0.4),
                          width: '100px',
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Stack>
        <Stack direction="column">
          <Table size="small">
            <TableRow>
              <TableHead>
                <TableCell
                  sx={{
                    fontFamily: 'Graphik',
                    background: '#fff',
                    fontWeight: 500,
                    fontSize: '14px',
                  }}
                >
                  {'Change interventions'}
                </TableCell>
              </TableHead>
              {!isLoadingpersonaPopupData ? (
                <TableCell> {` ${personaPopupData[0]?.commsCount ?? 0}`}</TableCell>
              ) : (
                <TableCell>
                  <Skeleton
                    animation="wave"
                    sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4), width: '100px' }}
                  />
                </TableCell>
              )}
            </TableRow>

            <TableRow>
              <TableHead>
                {' '}
                <TableCell
                  sx={{
                    fontFamily: 'Graphik',
                    background: '#fff',
                    fontWeight: 500,
                    fontSize: '14px',
                  }}
                >
                  {'Perception'}
                </TableCell>
              </TableHead>
              {!isLoadingpersonaPopupData ? (
                <TableCell>{` ${personaPopupData[0]?.perceptionOfChange ?? 'TBD'}`}</TableCell>
              ) : (
                <TableCell>
                  <Skeleton
                    animation="wave"
                    sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4), width: '100px' }}
                  />
                </TableCell>
              )}
            </TableRow>

            <TableRow>
              <TableHead>
                {' '}
                <TableCell
                  sx={{
                    fontFamily: 'Graphik',
                    background: '#fff',
                    fontWeight: 500,
                    fontSize: '14px',
                  }}
                >
                  {'CIs'}
                </TableCell>
              </TableHead>
              {!isLoadingpersonaPopupData ? (
                <TableCell
                  sx={{ background: '#fff' }}
                >{` ${personaPopupData[0]?.ciCount ?? 0}`}</TableCell>
              ) : (
                <TableCell>
                  <Skeleton
                    animation="wave"
                    sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4), width: '100px' }}
                  />
                </TableCell>
              )}
            </TableRow>

            <TableRow>
              <TableHead>
                {' '}
                <TableCell
                  sx={{
                    fontFamily: 'Graphik',
                    background: '#fff',
                    fontWeight: 500,
                    fontSize: '14px',
                  }}
                >
                  {'Employees'}
                </TableCell>
              </TableHead>
              {!isLoadingpersonaPopupData ? (
                <TableCell>{` ${personaPopupData[0]?.employees ?? 0}`}</TableCell>
              ) : (
                <TableCell>
                  <Skeleton
                    animation="wave"
                    sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4), width: '100px' }}
                  />
                </TableCell>
              )}
            </TableRow>
          </Table>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default OrganisationTooltip;
