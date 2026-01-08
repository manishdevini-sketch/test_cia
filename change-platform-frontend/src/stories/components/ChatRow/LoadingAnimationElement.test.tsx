import React from 'react';
import { render, screen } from '@testing-library/react';
import LoadingAnimationElement from 'src/stories/components/ChatRow/LoadingAnimationElement';
import '@testing-library/jest-dom';
import { act } from 'react-dom/test-utils';

jest.useFakeTimers();

describe('LoadingAnimationElement', () => {
  test('renders three animated dots', () => {
    render(<LoadingAnimationElement />);
    const dots = screen.getAllByTestId('loading-dot');
    expect(dots.length).toBe(3);
  });

  test('cycles activeIndex every 400ms', () => {
    render(<LoadingAnimationElement />);
    const dots = screen.getAllByTestId('loading-dot');

    const getBgColors = () =>
      dots.map((dot) => dot).map((dot) => getComputedStyle(dot).backgroundColor);

    expect(getBgColors()).toEqual([
      'rgb(211, 204, 255)',
      'rgb(143, 102, 255)',
      'rgb(143, 102, 255)',
    ]);

    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(getBgColors()).toEqual([
      'rgb(143, 102, 255)',
      'rgb(211, 204, 255)',
      'rgb(143, 102, 255)',
    ]);

    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(getBgColors()).toEqual([
      'rgb(143, 102, 255)',
      'rgb(143, 102, 255)',
      'rgb(211, 204, 255)',
    ]);

    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(getBgColors()).toEqual([
      'rgb(211, 204, 255)',
      'rgb(143, 102, 255)',
      'rgb(143, 102, 255)',
    ]);
  });
});
