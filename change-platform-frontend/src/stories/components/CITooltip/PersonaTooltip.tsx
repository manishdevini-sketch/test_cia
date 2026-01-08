// react
import React, { useState } from 'react';

// next
import { useRouter } from 'next/navigation';

// mui
import {
  Button,
  styled,
  TableBody,
  TableCell,
  TableHead,
  useTheme,
  TableRow,
  Table,
  TableSortLabel,
  SvgIcon,
  Typography,
  Skeleton,
  alpha,
} from '@mui/material';
import { Stack } from '@mui/system';

// iconify
import { Iconify } from 'src/stories/components/Iconify';

// components
import { getImpactvalue } from '@/stories/components/CISummaryOrgHeatMap/Utils';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// validator
import { CIPersonaResponse } from 'src/validator/change-impacts';

// hooks
import useChangeImpactsPersona from 'src/hooks/backend/useChangeImpactsPersona';

// utils
import { roundToOneDecimal } from 'src/utils/utils';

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

const StyledIconify = styled(Iconify)(({ theme }) => ({
  color: theme.palette.cmp.iconDarkGrey,
  fontSize: theme.spacing(3),
  transformOrigin: 'center',
}));

const PersonaTooltip = ({ rows, setOpenFirstColumnTooltip, programId, projectId }) => {
  const data = rows.sgdetails;
  const theme = useTheme();
  const router = useRouter();
  const { isLoadingpersonaPopupData, personaPopupData } = useChangeImpactsPersona(
    projectId,
    programId,
    rows.id,
    5
  );

  // State for sorting
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<string>('name');

  // Handle sorting logic
  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Sort the data based on the selected column
  const sortedData = Array.isArray(personaPopupData)
    ? [...personaPopupData].sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];
        if (order === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        }
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      })
    : [];

  const onClickImpact = (id: string, projId: string | undefined) => {
    if (id && programId && (projectId || projId)) {
      const baseUrl = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projId ?? projectId}${PATH_PAGE.cmpStakeholderAnalysis}${PATH_PAGE.stakeholderDetail}`;
      router.push(`${baseUrl}/${id}`);
    }
  };

  return (
    <Stack direction="column">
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
        {/* {`${row[`${switchType}`]}`} */}
        <div style={{ fontSize: 'large' }}>{`${rows.Personas} details`}</div>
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
      <Stack direction="row">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ borderBottom: ' 2px solid #E5E5E6' }}>
              <TableCell sx={{ background: '#fff' }}>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleRequestSort('name')}
                  sx={{ fontSize: 'small', width: '145px' }}
                >
                  {'Stakeholder group'}
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ background: '#fff' }}>
                <TableSortLabel
                  active={orderBy === 'impact'}
                  direction={orderBy === 'impact' ? order : 'asc'}
                  onClick={() => handleRequestSort('impact')}
                  sx={{ minWidth: '100px' }}
                >
                  {'Impact'}
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ background: '#fff' }}>
                <TableSortLabel
                  active={orderBy === 'perceptionOfChange'}
                  direction={orderBy === 'perceptionOfChange' ? order : 'asc'}
                  onClick={() => handleRequestSort('perceptionOfChange')}
                >
                  {'Perception'}
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ background: '#fff' }}>
                <TableSortLabel
                  active={orderBy === 'cicount'}
                  direction={orderBy === 'cicount' ? order : 'asc'}
                  onClick={() => handleRequestSort('cicount')}
                >
                  {'CIs'}
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!isLoadingpersonaPopupData
              ? sortedData?.map((row: CIPersonaResponse) => (
                  <TableRow key={row.name} sx={{ borderBottom: ' 1px solid #E5E5E6' }}>
                    <TableCell>
                      {' '}
                      <TextButton onClick={() => onClickImpact(row?.id, row?.projectId)}>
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
                        >{` ${row.name}`}</Typography>
                      </TextButton>
                    </TableCell>
                    <TableCell
                      sx={{ minWidth: '100px' }}
                    >{` ${getImpactvalue(row?.impact ?? 0)} | ${roundToOneDecimal((console.log('try', row?.impact), row?.impact)) ?? 0}`}</TableCell>
                    <TableCell>{` ${row?.perceptionOfChange ?? 'TBD'}`}</TableCell>
                    <TableCell>{` ${row?.ciCount ?? 0}`}</TableCell>
                  </TableRow>
                ))
              : [...Array(3)].map((_, index) => (
                  <TableRow key={`table-row-${index}`}>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4) }}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: '100px' }}>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4) }}
                      />
                    </TableCell>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4) }}
                      />
                    </TableCell>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: alpha(theme.newPalette.grey[90], 0.4) }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </Stack>
    </Stack>
  );
};

export default PersonaTooltip;
