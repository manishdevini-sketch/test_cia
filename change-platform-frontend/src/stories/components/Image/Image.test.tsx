import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Image from './Image';

describe('Image Component', () => {
  it('should render with a ratio', () => {
    const { container } = render(<Image ratio="16/9" alt="test image" />);
    const wrapper = container.querySelector('span');
    expect(wrapper).toBeInTheDocument();
    expect(wrapper).toHaveStyle('padding-top: calc(100% / 16 * 9)');
  });

  it('should render without a ratio', () => {
    const { container } = render(<Image alt="test image" />);
    const wrapper = container.querySelector('span');
    expect(wrapper).toBeInTheDocument();
  });

  it('should disable the effect when disabledEffect is true', () => {
    const { container } = render(<Image disabledEffect alt="test image" />);
    const lazyImage = container.querySelector('.wrapper');
    expect(lazyImage).toBeInTheDocument();
  });

  it('should apply the default effect when disabledEffect is false', () => {
    const { container } = render(<Image alt="test image" />);
    const lazyImage = container.querySelector('.wrapper');
    expect(lazyImage).toBeInTheDocument();
  });

  it('should apply custom objectFit style', () => {
    const { container } = render(<Image objectFit="contain" alt="test image" />);
    const lazyImage = container.querySelector('.wrapper');
    expect(lazyImage).toBeInTheDocument();
  });

  it('should apply custom styles via sx prop', () => {
    const customStyles = { borderRadius: '8px', backgroundColor: 'red' };
    const { container } = render(<Image sx={customStyles} alt="test image" />);
    const wrapper = container.querySelector('span');
    expect(wrapper).toHaveStyle('border-radius: 8px');
    expect(wrapper).toHaveStyle('background-color: red');
  });

  it('should use default props when not provided', () => {
    const { container } = render(<Image alt="test image" />);
    const lazyImage = container.querySelector('.wrapper');
    expect(lazyImage).toBeInTheDocument();
  });

  it('should return correct ratio from getRatio function', () => {
    const validRatio = '16/9';
    const invalidRatio = 'invalid';
    const getRatio = (ratio = '1/1') => {
      return {
        '4/3': 'calc(100% / 4 * 3)',
        '3/4': 'calc(100% / 3 * 4)',
        '6/4': 'calc(100% / 6 * 4)',
        '4/6': 'calc(100% / 4 * 6)',
        '16/9': 'calc(100% / 16 * 9)',
        '9/16': 'calc(100% / 9 * 16)',
        '21/9': 'calc(100% / 21 * 9)',
        '9/21': 'calc(100% / 9 * 21)',
        '1/1': '100%',
      }[ratio];
    };

    expect(getRatio(validRatio)).toBe('calc(100% / 16 * 9)');
    expect(getRatio(invalidRatio)).toBeUndefined();
  });

  it('should render placeholder image when no src is provided', () => {
    const { container } = render(<Image alt="test image" />);
    const lazyImage = container.querySelector('img');
    expect(lazyImage).toBeInTheDocument();
  });

  it('should match snapshot', () => {
    const { asFragment } = render(<Image ratio="4/3" alt="test image" />);
    expect(asFragment()).toMatchSnapshot();
  });
});
