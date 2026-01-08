// FabButtonAnimate.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import FabButtonAnimate from './FabButtonAnimate';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';

jest.mock('src/hooks/useSettings', () => {
  return {
    __esModule: true,
    default: jest.fn(),
  };
});

beforeEach(() => {
  (useSettings as jest.Mock).mockReturnValue({
    themeMode: 'light',
    themeDirection: 'ltr',
  });
});

describe('FabButtonAnimate Component', () => {
  it('should render the FabButtonAnimate with primary color', () => {
    render(
      <FabButtonAnimate color="primary">
        <div>Button Content</div>
      </FabButtonAnimate>
    );

    expect(screen.getByText('Button Content')).toBeInTheDocument();
  });

  it('should render the FabButtonAnimate with custom color', () => {
    render(
      <ThemeProvider theme={getTheme()}>
        <FabButtonAnimate color="info">
          <div>Button Content</div>
        </FabButtonAnimate>
      </ThemeProvider>
    );

    expect(screen.getByText('Button Content')).toBeInTheDocument();
  });

  it('should call onClick when the button is clicked', async () => {
    const onClickMock = jest.fn();
    render(
      <FabButtonAnimate onClick={onClickMock}>
        <div>Button Content</div>
      </FabButtonAnimate>
    );

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(onClickMock).toHaveBeenCalledTimes(1);
  });
});
