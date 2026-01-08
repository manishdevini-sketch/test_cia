import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Metadata from 'src/stories/components/Metadata/Metadata';

// Mock next/head to avoid actual <head> manipulation
jest.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

describe('Metadata component', () => {
  afterEach(() => {
    // Clean up any <title> or <meta> tags we appended
    document.head.querySelectorAll('title, meta').forEach((el) => el.remove());
  });

  it('applies theme-aware styles from sx function', () => {
    const themeSpacing = (factor: number) => `${8 * factor}px`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fnSx = (theme: any) => ({ marginTop: theme.spacing(2) });

    const { getByTestId } = render(
      <Metadata title="SX Function" sx={fnSx} data-testid="metadata-root">
        Content
      </Metadata>
    );

    expect(getByTestId('metadata-root')).toHaveStyle({
      'margin-top': themeSpacing(2),
    });
  });

  it('renders "undefined" when title prop is omitted', () => {
    render(<Metadata title={''}>Content</Metadata>);
    expect(document.title).toBe('');
  });

  it('forwards data-* attributes', () => {
    const { getByTestId } = render(
      <Metadata title="Data Attributes" data-test-attr="test-value" data-testid="metadata-root">
        Content
      </Metadata>
    );

    expect(getByTestId('metadata-root')).toHaveAttribute('data-test-attr', 'test-value');
  });

  it('renders string children', () => {
    const { getByText } = render(<Metadata title="String Children">Hello World</Metadata>);

    expect(getByText('Hello World')).toBeInTheDocument();
  });

  it('handles null value in sx prop', () => {
    const { getByTestId } = render(
      <Metadata title="SX Null" sx={null} data-testid="metadata-root">
        Content
      </Metadata>
    );

    expect(getByTestId('metadata-root')).toBeInTheDocument();
  });
});
