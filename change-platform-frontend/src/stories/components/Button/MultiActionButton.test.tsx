import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material/styles';
import { MultiActionButton } from './MultiActionButton';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import { useRouter } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('next/router', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  })),
}));
jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));
(useSettings as jest.Mock).mockReturnValue(initialState);
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
const mockTheme = getTheme();

describe('MultiActionButton Component', () => {
  const mockHandleSave = jest.fn();
  const mockHandleCancel = jest.fn();
  const mockHandleDelete = jest.fn();

  const defaultProps = {
    isAddMode: false,
    isEditMode: false,
    handleSave: mockHandleSave,
    handleCancel: mockHandleCancel,
    handleDelete: mockHandleDelete,
    buttonTitle: 'Save',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} />
      </ThemeProvider>
    );

    expect(getByText('Save')).toBeInTheDocument();
    expect(getByText('Cancel')).toBeInTheDocument();
  });

  it('should call handleSave when the save button is clicked', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} isAddMode={true} />
      </ThemeProvider>
    );

    fireEvent.click(getByText('Save'));
    expect(mockHandleSave).toHaveBeenCalled();
  });

  it('should call handleCancel when the cancel button is clicked', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} isEditMode={true} />
      </ThemeProvider>
    );

    fireEvent.click(getByText('Cancel'));
    expect(mockHandleCancel).toHaveBeenCalled();
  });

  it('should call handleDelete when the delete button is clicked', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} isEditMode={true} hideDelete={false} />
      </ThemeProvider>
    );

    fireEvent.click(getByText('Delete'));
    expect(mockHandleDelete).toHaveBeenCalled();
  });

  it('should disable the delete button when hideDelete is true', () => {
    const { queryByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} hideDelete={true} />
      </ThemeProvider>
    );

    expect(queryByText('Delete')).not.toBeInTheDocument();
  });

  it('should render Save for later button when showSaveForLater and isCreateMode are true', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} showSaveForLater={true} isCreateMode={true} />
      </ThemeProvider>
    );

    expect(getByText('Save for later')).toBeInTheDocument();
  });

  it('should disable Save for later button when isShowSaveForLaterEnabled is false', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton
          {...defaultProps}
          showSaveForLater={true}
          isCreateMode={true}
          isShowSaveForLaterEnabled={false}
        />
      </ThemeProvider>
    );

    expect(getByText('Save for later')).toBeDisabled();
  });

  it('should disable the save button when isSubmitEnabled is false', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} isSubmitEnabled={false} />
      </ThemeProvider>
    );

    expect(getByText('Save')).toBeDisabled();
  });

  it('should apply custom styles from sx prop', () => {
    const { container } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton {...defaultProps} sx={{ backgroundColor: 'red' }} />
      </ThemeProvider>
    );

    expect(container.firstChild).toHaveStyle('background-color: red');
  });

  it('should render divider with custom color when hideDelete is false and not in add or create mode', () => {
    const { container } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton
          {...defaultProps}
          hideDelete={false}
          isAddMode={false}
          isCreateMode={false}
        />
      </ThemeProvider>
    );

    const divider = container.querySelector('.MuiDivider-root');
    expect(divider).toHaveStyle(`background-color: ${mockTheme.newPalette.neutrals[90]}`);
  });

  it('should call handleSave with true when "Save for later" button is clicked', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <MultiActionButton
          {...defaultProps}
          showSaveForLater
          isCreateMode
          isAddMode={true}
          isEditMode={true}
          isShowSaveForLaterEnabled={true}
        />
      </ThemeProvider>
    );

    fireEvent.click(getByText('Save for later'));
    expect(mockHandleSave).toHaveBeenCalledWith(expect.anything(), true);
  });
});
