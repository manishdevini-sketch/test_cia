import React from 'react';
import { render } from '@testing-library/react';
import ColorLinearProgress from '@/stories/components/ColorLinearProgress/ColorLinearProgress';
import { useTheme } from '@mui/material/styles';

// Mock MUI's useTheme
jest.mock('@mui/material/styles', () => {
  const originalModule = jest.requireActual('@mui/material/styles');
  return {
    ...originalModule,
    useTheme: jest.fn(),
  };
});

describe('ColorLinearProgress', () => {
  const mockTheme = {
    newPalette: {
      alert: { 50: '#ff0000', 90: '#cc0000' },
      warning: { yellow: { 50: '#ffff00', 90: '#cccc00' } },
      blue: { 50: '#0000ff', 90: '#0000cc' },
      success: { 50: '#00ff00', 90: '#00cc00' },
    },
  };

  beforeEach(() => {
    (useTheme as jest.Mock).mockReturnValue(mockTheme);
  });

  const renderComponent = (value: number) => render(<ColorLinearProgress value={value} />);

  it('renders correctly with value < 25 (alert color)', () => {
    const { container } = renderComponent(10);
    const bar = container.querySelector('.MuiLinearProgress-bar')!;
    const root = container.firstChild as HTMLElement;
    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(25, 118, 210)');
    expect(getComputedStyle(root).backgroundColor).toBe('rgb(204, 0, 0)');
  });

  it('renders correctly with value < 50 (warning color)', () => {
    const { container } = renderComponent(30);
    const bar = container.querySelector('.MuiLinearProgress-bar')!;
    const root = container.firstChild as HTMLElement;
    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(255, 255, 0)');
    expect(getComputedStyle(root).backgroundColor).toBe('rgb(204, 204, 0)');
  });

  it('renders correctly with value < 75 (blue color)', () => {
    const { container } = renderComponent(60);
    const bar = container.querySelector('.MuiLinearProgress-bar')!;
    const root = container.firstChild as HTMLElement;
    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(0, 0, 255)');
    expect(getComputedStyle(root).backgroundColor).toBe('rgb(0, 0, 204)');
  });

  it('renders correctly with value >= 75 (success color)', () => {
    const { container } = renderComponent(90);
    const bar = container.querySelector('.MuiLinearProgress-bar')!;
    const root = container.firstChild as HTMLElement;
    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(0, 255, 0)');
    expect(getComputedStyle(root).backgroundColor).toBe('rgb(0, 204, 0)');
  });
});
