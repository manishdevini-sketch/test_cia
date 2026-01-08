import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import CheckboxItem from 'src/stories/components/CheckboxItem/CheckboxItem';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Mocks
jest.mock('src/icons/checkboxCheckedIcon', () => ({
  CheckboxCheckedIconDropDown: () => <div data-testid="checked-icon" />,
}));
jest.mock('src/icons/checkboxIcon', () => ({
  CheckboxIconDropDown: () => <div data-testid="unchecked-icon" />,
}));

const mockTheme = createTheme({
  palette: {
    grey: { 2050: '#ccc' },
  },
  newPalette: {
    alert: { 50: '#f00', 40: '#c00' },
    blue: { 50: '#00f', 20: '#00c' },
    neutrals: { 20: '#222', 60: '#666' },
  },
  typography: {
    fontFamily: 'Arial',
    bodyRegularSmall: { fontSize: '12px' },
    bodyRegularSmallCard: { fontSize: '14px' },
  },
  spacing: (factor: number) => `${factor * 8}px`,
});

const renderComponent = (propsOverride = {}) => {
  const defaultProps = {
    activeColumnId: 'name',
    label: 'Test Label',
    initialChecked: false,
    handleCheckboxClick: jest.fn(),
    ...propsOverride,
  };

  return render(
    <ThemeProvider theme={mockTheme}>
      <CheckboxItem {...defaultProps} />
    </ThemeProvider>
  );
};

afterEach(cleanup);

describe('CheckboxItem', () => {
  it('renders with unchecked checkbox and label', () => {
    renderComponent();
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByTestId('unchecked-icon')).toBeInTheDocument();
  });

  it('displays shortened label for long text', () => {
    renderComponent({ label: 'A'.repeat(30) });
    expect(screen.getByText(/A{24}\.\.\./)).toBeInTheDocument();
  });

  it('checkbox is checked when activeColumnId is "title"', () => {
    renderComponent({ activeColumnId: 'title', initialChecked: true });
    expect(screen.getByTestId('checked-icon')).toBeInTheDocument();
  });

  it('calls handleCheckboxClick on click if not title', () => {
    const handleClick = jest.fn();
    renderComponent({ handleCheckboxClick: handleClick });
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(checkbox);
    expect(handleClick).toHaveBeenCalled();
  });

  it('does not call handleCheckboxClick if activeColumnId is "title"', () => {
    const handleClick = jest.fn();
    renderComponent({ activeColumnId: 'title', handleCheckboxClick: handleClick });
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(checkbox);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('disables checkbox if in disabledItem list', () => {
    renderComponent({ disabledItem: ['name'] });
    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes.forEach((checkbox) => {
      expect(checkbox).toBeDisabled();
    });
  });

  it('disables checkbox if isDisabled is true', () => {
    renderComponent({ isDisabled: true });
    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes.forEach((checkbox) => {
      expect(checkbox).toBeDisabled();
    });
  });

  it('updates checked state when initialChecked changes', () => {
    const { rerender } = renderComponent({ initialChecked: false });
    rerender(
      <ThemeProvider theme={mockTheme}>
        <CheckboxItem
          activeColumnId="name"
          label="Test Label"
          initialChecked={true}
          handleCheckboxClick={jest.fn()}
        />
      </ThemeProvider>
    );
    expect(screen.getByTestId('checked-icon')).toBeInTheDocument();
  });

  it('resets checked when deselect is true', () => {
    const { rerender } = renderComponent({ initialChecked: true, deselect: false });
    rerender(
      <ThemeProvider theme={mockTheme}>
        <CheckboxItem
          activeColumnId="name"
          label="Test Label"
          initialChecked={false}
          deselect={true}
          disabledItem={['other']}
          handleCheckboxClick={jest.fn()}
        />
      </ThemeProvider>
    );
    expect(screen.getByTestId('unchecked-icon')).toBeInTheDocument();
  });

  it('handles onKeyDown event and toggles checkbox', () => {
    renderComponent();
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.keyDown(checkbox, { key: 'Enter', code: 'Enter', charCode: 13 });
    fireEvent.click(checkbox);

    expect(screen.getByTestId('checked-icon')).toBeInTheDocument();
  });
});
