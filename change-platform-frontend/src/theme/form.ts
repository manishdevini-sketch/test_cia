import { pxToRem } from 'src/utils/getFontValue';

interface FieldFormat {
  width: string;
  height: string;
}

interface formOptions {
  input: {
    textarea: FieldFormat;
    freeTextField: FieldFormat;
    customTextArea: FieldFormat;
    default: FieldFormat;
  };
}

declare module '@mui/material/styles' {
  interface Theme {
    form: formOptions;
  }

  interface ThemeOptions {
    form: formOptions;
  }
}

const INPUT_FIELD = {
  textarea: {
    width: pxToRem(780),
    height: pxToRem(111),
  },
  freeTextField: {
    width: pxToRem(300),
    height: pxToRem(132),
  },
  customTextArea: {
    width: 'auto',
    height: '100%',
  },
  default: {
    width: pxToRem(340),
    height: pxToRem(48),
  },
};

const SELECT = {
  select: {
    width: pxToRem(232),
    height: pxToRem(48),
  },
};

const form = {
  input: {
    ...INPUT_FIELD,
  },
  select: {
    ...SELECT,
  },
} as const;

export default form;
