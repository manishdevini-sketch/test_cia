import newPalette from 'src/theme/newPalette';

interface FocusVisible {
  outline: string;
  outlineOffset?: string;
  borderRadius?: string | number;
}

declare module '@mui/material/styles' {
  interface Theme {
    accessibility: {
      focusVisible: (
        outline?: string,
        outlineOffset?: string,
        borderRadius?: string | number
      ) => FocusVisible;
    };
  }

  interface ThemeOptions {
    accessibility: {
      focusVisible: (
        outline?: string,
        outlineOffset?: string,
        borderRadius?: string | number
      ) => FocusVisible;
    };
  }
}

const accessibility = {
  focusVisible: (
    outline = `2px solid ${newPalette.light.action.focus}`,
    outlineOffset,
    borderRadius
  ) => {
    return {
      outline,
      ...(outlineOffset && { outlineOffset }),
      ...(borderRadius && { borderRadius }),
    };
  },
};

export default accessibility;
