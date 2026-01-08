// component
import '@testing-library/jest-dom';
import CustomMenuItem from 'src/stories/components/CustomMenu/CustomMenuItem';

// utils
import { fireEvent, render, screen } from 'src/utils/testUtils';

describe('CustomMenuItem', () => {
  const mockHandleOption = jest.fn();
  const optionMock = {
    id: '1',
    name: 'Not started',
    value: 'Not started',
    backgroundColor: '#DCDCDB',
    color: '#3B3944',
  };

  it('should render correctly', () => {
    render(
      <CustomMenuItem
        key={'1'}
        option={optionMock}
        isCheckbox={true}
        handleOption={mockHandleOption}
        selectedValue=""
      />
    );

    expect(screen.getByText(/Not started/i)).toBeInTheDocument();
  });

  it('checkbox should be disabled', async () => {
    render(
      <CustomMenuItem
        key={'1'}
        option={optionMock}
        isCheckbox={true}
        handleOption={mockHandleOption}
        selectedValue=""
        isDisabled={true}
      />
    );

    const checkbox = screen.getByRole('checkbox', { name: /Not started/i });
    expect(checkbox).toBeDisabled();
  });

  it('should have checked property if selected is true', () => {
    render(
      <CustomMenuItem
        key={'1'}
        option={optionMock}
        isCheckbox={true}
        handleOption={mockHandleOption}
        selected={true}
        selectedValue=""
        isDisabled={false}
      />
    );

    const checkbox = screen.getByRole('checkbox', { name: /Not started/i });

    expect(checkbox).toHaveProperty('checked', true);
  });

  it('should call the mockHandleOption when the item clicked', () => {
    render(
      <CustomMenuItem
        key={'1'}
        option={optionMock}
        isCheckbox={true}
        handleOption={mockHandleOption}
        selected={true}
        selectedValue=""
        isDisabled={true}
      />
    );

    const checkbox = screen.getByRole('checkbox', { name: optionMock.name });
    fireEvent.click(checkbox);
    expect(mockHandleOption).toBeCalled();
  });

  it('Should display radio button when isCheckbox is false', () => {
    render(
      <CustomMenuItem
        key={'1'}
        option={optionMock}
        isCheckbox={false}
        handleOption={mockHandleOption}
        selected={true}
        selectedValue=""
        isDisabled={true}
      />
    );
    const radioButton = screen.getByRole('radio', { name: optionMock.name });

    expect(radioButton).toBeInTheDocument();
  });
});
