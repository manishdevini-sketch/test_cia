// src/stories/components/HeatMap/HeatMapTable/TRow.test.tsx

import { render, screen } from '@testing-library/react';
import TRow from './TRow';
import { ThemeProvider } from '@mui/material/styles';
import { SettingsProvider } from 'src/contexts/SettingsContext';
import { getTheme } from 'src/theme';

// -----------------------------
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const theme = getTheme();
  return (
    <SettingsProvider>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </SettingsProvider>
  );
};

const customRender = (ui: React.ReactElement) => render(ui, { wrapper: AllTheProviders });

const mockProps = {
  label: 'Row Label',
  values: [10, 20, 30],
  colors: ['red', 'green', 'blue'],
  formatTooltip: (val: number) => `Value: ${val}`,
};

describe('TRow Component', () => {
  it('renders correctly', () => {
    customRender(
      <table>
        <tbody>
          <TRow {...mockProps} />
        </tbody>
      </table>
    );

    expect(screen.getByText('Row Label')).toBeInTheDocument();
  });
});
