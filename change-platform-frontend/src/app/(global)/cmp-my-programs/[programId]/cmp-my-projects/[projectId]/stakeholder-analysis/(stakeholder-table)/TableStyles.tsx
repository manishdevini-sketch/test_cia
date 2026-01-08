// @mui
import { Box, Typography, useTheme } from '@mui/material';

// next
import Link from 'next/link';

// components
import { CellStyleProps, shortenToDisplayLen } from 'src/stories/components/CustomTable';

// validator
import { Stakeholder, StakeholderTableDetailStyles } from 'src/validator/stakeholder';

const cellSmallStyle = {
  width: `${100 / 10}%`,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
const cellLargeStyle = {
  width: `${100 / 3}%`,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
const textPillStyle = {
  display: 'flex',
  justifyContent: 'center',
  justifyItems: 'center',
  alignItems: 'center',
  padding: '6px 12px',
  fontFamily: 'Graphik',
  borderRadius: '32px',
  fontSize: '12px',
  fontStyle: 'normal',
  fontWeight: '600',
  lineHeight: '16px',
};

const generateTgpsStatusStyle = (theme) => ({
  'Off Track': {
    ...textPillStyle,
    background: theme.palette.cmp.deepRed,
    color: theme.palette.cmp.pastelPink,
  },
  'On Track': {
    ...textPillStyle,
    background: theme.palette.cmp.green[100],
    color: theme.palette.cmp.green[200],
  },
  'High Performance': {
    ...textPillStyle,
    background: theme.palette.cmp.green[100],
    color: theme.palette.cmp.green[200],
    width: '132px',
  },
  Unsustainable: {
    ...textPillStyle,
    background: theme.palette.cmp.lightYellow,
    color: theme.palette.cmp.brown,
  },
});

export const cellStylesStakeholder = (): CellStyleProps<Stakeholder> => ({
  id: {
    cellStyle: cellSmallStyle,
    format: (text: string | undefined) => text ?? '',
  },
  stakeholder: {
    cellStyle: cellLargeStyle,
    cellText: {
      maxWidth: '467px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: 'inline-block',
      whiteSpace: 'nowrap',
    },
    format: (text: string | undefined) => shortenToDisplayLen(text, 'stakeholder', true),
  },
  orgLevel1: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'orgLevel1');
    },
  },
  orgLevel2: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'orgLevel2');
    },
  },
  orgLevel3: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'orgLevel3');
    },
  },
  influence: {
    cellStyle: cellSmallStyle,
    format: (text: string | undefined) => text ?? '',
  },
  impact: {
    cellStyle: cellSmallStyle,
    format: (text: string | undefined) => text ?? '',
  },
  description: {
    cellStyle: cellSmallStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'description'),
  },
  motValueDrivers: {
    cellStyle: cellSmallStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'motValueDrivers'),
  },
  location1: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'location1');
    },
  },
  location2: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'location2');
    },
  },
  location3: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'location3');
    },
  },
  zoneMap: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) => {
      const theme = useTheme();
      const tgpsStatusStyle = generateTgpsStatusStyle(theme);
      return (
        <Box style={{ display: 'flex', justifyContent: 'center' }}>
          <Typography
            variant="body1"
            style={
              value && (value as string) in tgpsStatusStyle
                ? tgpsStatusStyle[value as string]
                : null
            }
          >
            {shortenToDisplayLen(value as string, 'zoneMap')}
          </Typography>
        </Box>
      );
    },
  },
  link: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) =>
      value ? (
        <Link
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            textDecoration: 'none',
          }}
        >
          <Typography
            id={`link-${value}`}
            sx={{
              color: (theme) => theme.palette.grey[450],
              fontSize: 'inherit',
              '&:hover': {
                textDecoration: 'underline',
                color: (theme) => theme.palette.cmp.blue,
              },
            }}
          >
            {value}
          </Typography>
        </Link>
      ) : (
        ''
      ),
  },
  noOfLinkedCI: {
    cellStyle: { textAlign: 'center', ...cellSmallStyle },
    format: (value: number | null) => value ?? '',
  },
  noOfLinkedComms: {
    cellStyle: { textAlign: 'center', ...cellSmallStyle },
    format: (value: number | null) => value ?? '',
  },
  noOfEmployees: {
    cellStyle: cellSmallStyle,
    format: (value: string | undefined) => value ?? '',
  },
  ciPeople: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) => value ?? '',
  },
  ciProcess: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) => value ?? '',
  },
  ciTechnology: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) => value ?? '',
  },
  workstreams: {
    cellStyle: cellSmallStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'workstreams');
    },
  },
  personas: {
    cellStyle: cellLargeStyle,
    format: (array: string[] | StakeholderTableDetailStyles[] | null) => {
      const arrayList = array?.map((item) => item.name);
      const value = shortenToDisplayLen((arrayList ?? []).join('| '), 'personas');
      return value ? (
        // Link back in when the architecture to support persona
        // <Link
        //   href={'https://tpa.accenture.fableplus.com/auth'}
        //   target="_blank"
        //   rel="noopener noreferrer"
        //   style={{
        //     textDecoration: 'none',
        //   }}
        // >
        <Typography
          id={`personaLink-${value}`}
          sx={{
            color: (theme) => theme.palette.grey[450],
            fontSize: 'inherit',
            // hover back in when the architecture to support persona
            // '&:hover': {
            //   textDecoration: 'underline',
            //   color: (theme) => theme.palette.cmp.blue,
            // },
          }}
        >
          {value}
        </Typography>
      ) : (
        // </Link>
        ''
      );
    },
  },
  teamPerformance: {
    cellStyle: cellSmallStyle,
    format: (value: string | null) =>
      value ? (
        <Link
          href={'https://tpa.accenture.fableplus.com/'}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            textDecoration: 'none',
          }}
        >
          <Typography
            id={`teamPerformanceLink-${value}`}
            sx={{
              color: (theme) => theme.palette.grey[450],
              fontSize: 'inherit',
              '&:hover': {
                textDecoration: 'underline',
                color: (theme) => theme.palette.cmp.blue,
              },
            }}
          >
            {value}
          </Typography>
        </Link>
      ) : (
        ''
      ),
  },
});

export const initialSGMinWidth = {
  // large
  orgLevel3: 450,
  orgLevel2: 450,
  orgLevel1: 450,
  location1: 450,
  location2: 450,
  location3: 450,
  stakeholder: 450,
  // medium
  ciPeople: 190,
  ciProcess: 190,
  ciTechnology: 190,
  workstreams: 190,
  persona: 190,
  projectName: 190,
  description: 190,
  motValueDrivers: 190,
  barriers: 190,
  personas: 190,
  link: 190,
  zoneMap: 190,
  teamPerformance: 190,
  // small
  noOfEmployees: 150,
  impact: 150,
  influence: 150,
  noOfLinkedComms: 220,
  noOfLinkedCI: 220,
};
