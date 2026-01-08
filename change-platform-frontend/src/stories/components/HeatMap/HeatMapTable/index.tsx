// mui
import { TableContainer, Table, TableBody, SxProps } from '@mui/material';
import { ReactNode } from 'react';

// components
import THead, { ITHead } from 'src/stories/components/HeatMap/HeatMapTable/THead';
import TRow from 'src/stories/components/HeatMap/HeatMapTable/TRow';

export interface Values {
  tableHead: ITHead[];
  tableRows: { label: string; values: number[]; colors: string[] }[];
}

interface IProps {
  values: Values;
  sortIconColors?: string[];
  styles?: {
    head?: SxProps;
    table?: SxProps;
    row?: SxProps;
    labels?: {
      last?: SxProps;
      default?: SxProps;
    };
    cells?: SxProps;
    formatCellTooltip?: (val: number) => string | ReactNode;
  };
}

export default function HeatMapTable({ styles, values, sortIconColors }: IProps) {
  const { tableHead, tableRows } = values;

  const numberOfCols = tableRows[0]?.values.length;

  return (
    <TableContainer
      sx={{
        border: 'none',
        position: 'relative',
        boxSizing: 'border-box',
        minWidth: 700,
        overflow: 'visible',
        ...styles?.table,
      }}
    >
      <Table size={'medium'}>
        <THead
          values={tableHead}
          sortIconColors={sortIconColors}
          numberOfCols={numberOfCols}
          sx={{ ...styles?.head }}
          labelStyles={{ ...styles?.labels }}
        />
        <TableBody>
          {tableRows.map((e) => (
            <TRow
              key={e.label}
              values={e.values}
              colors={e.colors}
              label={e.label}
              sx={{ ...styles?.row }}
              styles={{ cells: styles?.cells }}
              formatTooltip={styles?.formatCellTooltip}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
