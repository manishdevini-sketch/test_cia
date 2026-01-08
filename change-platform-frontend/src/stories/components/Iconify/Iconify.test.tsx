import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Iconify from './Iconify';

// Mock the @iconify/react library
jest.mock('@iconify/react', () => ({
  Icon: (props: any) => <div data-testid="mock-icon" {...props} />,
}));

describe('Iconify Component', () => {
  it('should render the Iconify component with the correct props', () => {
    const mockIcon = 'sample-icon';
    const mockSx = { color: 'red', fontSize: '24px' };

    const { getByTestId } = render(
      <Iconify icon={mockIcon} sx={mockSx} data-testid="iconify-component" />
    );

    const iconElement = getByTestId('iconify-component');
    expect(iconElement).toBeInTheDocument();
    expect(iconElement).toHaveAttribute('icon', mockIcon);
    expect(iconElement).toHaveStyle('color: red');
    expect(iconElement).toHaveStyle('font-size: 24px');
  });

  it('should render the Iconify component without additional styles', () => {
    const mockIcon = 'sample-icon';

    const { getByTestId } = render(<Iconify icon={mockIcon} data-testid="iconify-component" />);

    const iconElement = getByTestId('iconify-component');
    expect(iconElement).toBeInTheDocument();
    expect(iconElement).toHaveAttribute('icon', mockIcon);
  });

  it('should handle missing icon prop gracefully', () => {
    const { getByTestId } = render(<Iconify icon="" data-testid="iconify-component" />);

    const iconElement = getByTestId('iconify-component');
    expect(iconElement).toBeInTheDocument();
    expect(iconElement).toHaveAttribute('icon', '');
  });

  it('should pass additional props to the Box component', () => {
    const mockIcon = 'sample-icon';
    const mockProps = { 'aria-label': 'icon-label', role: 'img' };

    const { getByTestId } = render(
      <Iconify icon={mockIcon} {...mockProps} data-testid="iconify-component" />
    );

    const iconElement = getByTestId('iconify-component');
    expect(iconElement).toHaveAttribute('aria-label', 'icon-label');
    expect(iconElement).toHaveAttribute('role', 'img');
  });

  it('should match the snapshot', () => {
    const mockIcon = 'sample-icon';
    const mockSx = { color: 'blue', fontSize: '16px' };

    const { asFragment } = render(
      <Iconify icon={mockIcon} sx={mockSx} data-testid="iconify-component" />
    );

    expect(asFragment()).toMatchSnapshot();
  });

  it('should handle invalid sx prop gracefully', () => {
    const { getByTestId } = render(
      <Iconify icon="sample-icon" sx={null as any} data-testid="iconify-component" />
    );

    const iconElement = getByTestId('iconify-component');
    expect(iconElement).toBeInTheDocument();
  });
});
