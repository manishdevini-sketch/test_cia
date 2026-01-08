interface TypographyProperties {
  fontSize: string;
  lineHeight?: string;
  fontWeight?: number;
}

interface TypographyResponsiveSizes {
  xl: TypographyProperties;
  l: TypographyProperties;
  m: TypographyProperties;
  s: TypographyProperties;
  xs: TypographyProperties;
}

interface TitleOptions {
  h1: TypographyProperties;
  h2: TypographyProperties;
  h3: TypographyProperties;
  h4: TypographyProperties;
  h5: TypographyProperties;
}

interface BodyOptions {
  regular: Omit<TypographyResponsiveSizes, 'xl'>;
}

interface LabelOptions {
  regular: Omit<TypographyResponsiveSizes, 'xl' | 'xs'>;
  medium: Omit<TypographyResponsiveSizes, 'xs'>;
  semibold: Omit<TypographyResponsiveSizes, 'xl' | 'l' | 'xs'>;
  divider: Omit<TypographyResponsiveSizes, 'xl' | 'l' | 's' | 'xs'>;
}

interface AxisOptions {
  s: TypographyProperties;
  m: TypographyProperties;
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
    regular: TypographyProperties;
    small: TypographyProperties;
    axis: AxisOptions;
  };
  chip: {
    header: TypographyProperties;
    body: TypographyProperties;
    footer: TypographyProperties;
  };
}
interface FaqOptions {
  answer: TypographyProperties;
}
interface TypographyOptions {
  fontFamily: string;
  fontFamilySecondary: string;
  fontWeightRegular: number;
  fontWeightMedium: number;
  fontWeightBold: number;
  title: TitleOptions;
  body: BodyOptions;
  label: LabelOptions;
  caption: CaptionOptions;
  button: ButtonOptions;
  graph: GraphOptions;
  progress: ProgressOptions;
  faq: FaqOptions;
}

const FONT_PRIMARY = 'Graphik, Verdana';
const FONT_SECONDARY = 'Graphik';

const TYPOGRAPHY_VALUES = {
  fontFamily: FONT_PRIMARY,
  fontFamilySecondary: FONT_SECONDARY,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 600,
  title: {
    h1: {
      fontSize: '48px',
      lineHeight: '124%',
    },
    h2: {
      fontSize: '32px',
      lineHeight: '124%',
    },
    h3: {
      fontSize: '24px',
      lineHeight: '132%',
    },
    h4: {
      fontSize: '20px',
      lineHeight: '136%',
    },
    h5: {
      fontSize: '16px',
      lineHeight: '150%',
      fontWeight: 500,
    },
  },
  body: {
    regular: {
      l: {
        fontSize: '36px',
        lineHeight: '120%',
      },
      m: {
        fontSize: '16px',
        lineHeight: '150%',
      },
      s: {
        fontSize: '14px',
        lineHeight: '168%',
      },
      xs: {
        fontSize: '12px',
        lineHeight: '168%',
        fontWeight: 500,
      },
    },
  },
  label: {
    regular: {
      l: {
        fontSize: '16px',
        lineHeight: '150%',
      },
      m: {
        fontSize: '14px',
        lineHeight: '140%',
      },
      s: {
        fontSize: '12px',
        lineHeight: '130%',
      },
    },
    medium: {
      xl: {
        fontSize: '24px',
        lineHeight: '150%',
        fontWeight: 500,
      },
      l: {
        fontSize: '16px',
        lineHeight: '124%',
        fontWeight: 500,
      },
      m: {
        fontSize: '14px',
        lineHeight: '128%',
        fontWeight: 500,
      },
      s: {
        fontSize: '12px',
        lineHeight: '130%',
        fontWeight: 500,
      },
    },
    semibold: {
      s: {
        fontSize: '12px',
        lineHeight: 'normal',
        fontWeight: 600,
      },
      m: {
        fontSize: '14px',
        lineHeight: '140%',
        fontWeight: 600,
      },
    },
    divider: {
      m: {
        fontSize: '18px',
        lineHeight: '124%',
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
      regular: {
        fontSize: '14px',
        fontWeight: 400,
      },
      small: {
        fontSize: '10px',
        lineHeight: '120%',
      },
      axis: {
        s: {
          fontSize: '10px',
          fontWeight: 400,
          lineHeight: '100%',
        },
        m: {
          fontSize: '12px',
          fontWeight: 500,
          lineHeight: '100%',
        },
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
  faq: {
    answer: {
      fontSize: '14px',
      lineHeight: '150%',
      fontWeight: 400,
    },
  },
};

declare module '@mui/material/styles' {
  interface Theme {
    newTypography: TypographyOptions;
  }

  interface ThemeOptions {
    newTypography: TypographyOptions;
  }
}

const newTypography = {
  ...TYPOGRAPHY_VALUES,
} as const;

export default newTypography;
