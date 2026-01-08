// component
import userEvent from '@testing-library/user-event';
import ChipList from 'src/stories/components/ChipList/ChipList';

// utils
import { render, screen } from 'src/utils/testUtils';

describe('ChipList', () => {
  const mockButtonClick = jest.fn();
  const mockOnDelete = jest.fn();
  const mockChipList = ['Ascending', 'Completed', 'Low'];

  it('should not render if the content is empty', () => {
    render(<ChipList content={[]} buttonText="Clear All" closeIconColor="#3280FC" />);
    const chipListElement = screen.queryAllByRole('button');

    expect(chipListElement.length).toBe(0);
  });

  it('should render a chiplist with the correct number of items', () => {
    render(
      <ChipList
        content={mockChipList}
        closeIconColor="#3280FC"
        onButtonClick={mockButtonClick}
        onDelete={mockButtonClick}
      />
    );
    const chipListElement = screen.getAllByRole('button');

    expect(chipListElement.length).toBe(3);
  });

  it('should trigger the button clear all when clicked', async () => {
    render(
      <ChipList
        content={mockChipList}
        closeIconColor="#3280FC"
        onButtonClick={mockButtonClick}
        onDelete={mockOnDelete}
        buttonText="Clear All"
      />
    );
    const clearButton = screen.getByRole('button', { name: 'Clear All' });

    await userEvent.click(clearButton);

    expect(mockButtonClick).toHaveBeenCalled();
  });
});
