import { fontWeight, lineHeight } from '@mui/system';

interface TypographyProperties {
  fontSize: string;
  lineHeight?: string;
  fontWeight?: number;
}

interface TypographyResponsiveValues {
  xl: string;
  lg: string;
  md: string;
  sm: string;
  xs: string;
}

interface TypographyResponsiveProperties {
  fontSize: Omit<TypographyResponsiveValues, 'md' | 'sm'>;
  lineHeight?: Omit<TypographyResponsiveValues, 'md' | 'sm'>;
  fontWeight?: number;
}

interface WeightOptions {
  regular?: TypographyResponsiveProperties;
  medium?: TypographyResponsiveProperties;
  xlarge?: TypographyResponsiveProperties;
}

interface TitleOptions {
  h1: WeightOptions;
  h2: WeightOptions;
  h3: WeightOptions;
  h4: WeightOptions;
}

interface BodyOptions {
  regular: TypographyResponsiveProperties;
}

interface LabelOptions {
  l: WeightOptions;
  m: WeightOptions;
  s: WeightOptions;
}

interface CaptionOptions {
  regular: TypographyProperties;
  semibold: TypographyProperties;
  medium: TypographyProperties;
}

interface ProgressOptions {
  bold: TypographyProperties;
}

interface ButtonOptions {
  l: TypographyProperties;
  m: TypographyProperties;
  s: TypographyProperties;
}

interface GraphOptions {
  label: {
    bold: TypographyProperties;
    small: TypographyProperties;
    axis: TypographyProperties;
  };
  chip: {
    header: TypographyProperties;
    body: TypographyProperties;
    footer: TypographyProperties;
  };
}
interface TypographyOptions {
  fontFamily: string;
  fontWeightRegular: number;
  fontWeightMedium: number;
  fontWeightBold: number;
  title: TitleOptions;
  bodyM: BodyOptions;
  bodyS: BodyOptions;
  label: LabelOptions;
  caption: CaptionOptions;
  button: ButtonOptions;
  graph: GraphOptions;
  progress: ProgressOptions;
  chatUserMessage: TypographyResponsiveProperties;
}

const FONT_PRIMARY = 'Graphik, Verdana';

const TYPOGRAPHY_VALUES = {
  fontFamily: FONT_PRIMARY,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 600,
  title: {
    h1: {
      regular: {
        fontSize: { xl: '48px', lg: '42px', xs: '42px' },
        lineHeight: { xl: '142%', lg: '142%', xs: '142%' },
      },
      medium: {
        fontSize: { xl: '48px', lg: '42px', xs: '42px' },
        lineHeight: { xl: '142%', lg: '142%', xs: '142%' },
        fontWeight: 500,
      },
    },
    h2: {
      regular: {
        fontSize: { xl: '28px', lg: '26px', xs: '26px' },
        lineHeight: { xl: '135%', lg: '140%', xs: '140%' },
      },
      medium: {
        fontSize: { xl: '28px', lg: '26px', xs: '26px' },
        lineHeight: { xl: '135%', lg: '140%', xs: '140%' },
        fontWeight: 500,
      },
    },
    h3: {
      regular: {
        fontSize: { xl: '20px', lg: '18px', xs: '18px' },
        lineHeight: { xl: '150%', lg: '155%', xs: '155%' },
      },
      medium: {
        fontSize: { xl: '20px', lg: '18px', xs: '18px' },
        lineHeight: { xl: '150%', lg: '155%', xs: '155%' },
        fontWeight: 500,
      },
    },
    h4: {
      regular: {
        fontSize: { xl: '18px', lg: '16px', xs: '16px' },
        lineHeight: { xl: '145%', lg: '175%', xs: '175%' },
      },
      medium: {
        fontSize: { xl: '18px', lg: '16px', xs: '16px' },
        lineHeight: { xl: '145%', lg: '175%', xs: '175%' },
        fontWeight: 500,
      },
    },
  },
  bodyM: {
    regular: {
      fontSize: { xl: '18px', lg: '16px', xs: '16px' },
      lineHeight: { xl: '165%', lg: '175%', xs: '175%' },
    },
  },
  bodyS: {
    regular: {
      fontSize: { xl: '16px', lg: '14px', xs: '14px' },
      lineHeight: { xl: '175%', lg: '185%', xs: '185%' },
    },
  },
  label: {
    l: {
      regular: {
        fontSize: { xl: '18px', lg: '16px', xs: '16px' },
        lineHeight: { xl: '145%', lg: '150%', xs: '150%' },
        fontWeight: 400,
      },
      medium: {
        fontSize: { xl: '18px', lg: '16px', xs: '16px' },
        lineHeight: { xl: '145%', lg: '150%', xs: '150%' },
        fontWeight: 500,
      },
      xlarge: {
        fontSize: { xl: '18px', lg: '18px', xs: '16px' },
        lineHeight: { xl: '145%', lg: '145%', xs: '150%' },
        fontWeight: 500,
      },
    },
    m: {
      regular: {
        fontSize: { xl: '16px', lg: '14px', xs: '14px' },
        lineHeight: { xl: '150%', lg: '140%', xs: '140%' },
      },
    },
    s: {
      regular: {
        fontSize: { xl: '14px', lg: '12px', xs: '12px' },
        lineHeight: { xl: '140%', lg: '150%', xs: '150%' },
      },
      medium: {
        fontSize: { xl: '14px', lg: '12px', xs: '12px' },
        lineHeight: { xl: '140%', lg: '150%', xs: '150%' },
        fontWeight: 500,
      },
    },
  },
  caption: {
    regular: {
      fontSize: '10px',
      lineHeight: '120%',
    },
    semibold: {
      fontSize: '10px',
      lineHeight: '120%',
      fontWeight: 600,
    },
    medium: {
      fontSize: '12px',
      lineHeight: '150%',
    },
  },
  progress: {
    bold: {
      fontSize: '12px',
      lineHeight: '150%',
      fontWeight: 600,
    },
  },
  button: {
    l: {
      fontSize: '18px',
      lineHeight: '120%',
      fontWeight: 500,
    },
    m: {
      fontSize: '16px',
      lineHeight: '124%',
      fontWeight: 500,
    },
    s: {
      fontSize: '14px',
      lineHeight: '128%',
      fontWeight: 500,
    },
  },
  graph: {
    label: {
      bold: {
        fontSize: '13px',
        fontWeight: 900,
      },
      small: {
        fontSize: '10px',
        lineHeight: '120%',
      },
      axis: {
        fontSize: '12px',
        fontWeight: 500,
      },
    },
    chip: {
      header: {
        fontSize: '12px',
        fontWeight: 600,
        lineHeight: '16px',
      },
      body: {
        fontSize: '18px',
        fontWeight: 400,
        lineHeight: '26px',
      },
      footer: {
        fontSize: '12px',
        fontWeight: 400,
        lineHeight: '18px',
      },
    },
  },
  chatUserMessage: {
    fontSize: { xl: '18px', lg: '16px', xs: '16px' },
    lineHeight: { xl: '30px', lg: '30px', xs: '30px' },
  },
};

declare module '@mui/material/styles' {
  interface Theme {
    vaTypography: TypographyOptions;
  }

  interface ThemeOptions {
    vaTypography: TypographyOptions;
  }
}

const vaTypography = {
  ...TYPOGRAPHY_VALUES,
} as const;

export default vaTypography;
