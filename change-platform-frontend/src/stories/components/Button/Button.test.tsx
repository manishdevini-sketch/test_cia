// component
import userEvent from '@testing-library/user-event';
import { Button } from 'src/stories/components/Button';

// utils
import { render, screen } from 'src/utils/testUtils';

describe('ButtonComponentt', () => {
  describe('Rendering', () => {
    it('should render correctly', () => {
      render(<Button label="Click Me" primary={true} />);
      const buttonElement = screen.getByText(/Click Me/i);

      expect(buttonElement).toBeInTheDocument();
    });

    it('should not show "Click me"', () => {
      render(<Button label="Do not Click" />);
      const button = screen.queryByText(/Click me/i);

      expect(button).not.toBeInTheDocument();
    });

    it('should turn background to color red', () => {
      render(<Button label="Click Me" backgroundColor="red" />);
      const button = screen.queryByText(/Click Me/i);

      expect(button).toHaveStyle('background-color: red');
    });

    it('should turn size to large', () => {
      render(<Button label="Click Me" size="large" />);
      const button = screen.queryByText(/Click Me/i);

      expect(button).toHaveClass('storybook-button--large');
    });
  });

  describe('Behavior', () => {
    const mockOnClick = jest.fn();

    it('should trigger the onClick', async () => {
      // ARRANGE
      render(<Button label="Click Me" onClick={mockOnClick} />);

      // ACT: Simulate a user interaction (e.g., click, input, etc.)
      const button = screen.getByText(/Click Me/i);
      await userEvent.click(button);

      // ASSERT
      expect(mockOnClick).toBeCalled();
    });
  });
});
