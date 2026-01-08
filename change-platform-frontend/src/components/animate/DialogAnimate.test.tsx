// DialogAnimate.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DialogAnimate from './DialogAnimate';

describe('DialogAnimate Component', () => {
  it('should render the dialog when open is true', () => {
    render(
      <DialogAnimate open={true} onClose={jest.fn()}>
        <div>Dialog Content</div>
      </DialogAnimate>
    );

    expect(screen.getByText('Dialog Content')).toBeInTheDocument();
  });

  it('should not render the dialog when open is false', () => {
    render(
      <DialogAnimate open={false} onClose={jest.fn()}>
        <div>Dialog Content</div>
      </DialogAnimate>
    );

    expect(screen.queryByText('Dialog Content')).not.toBeInTheDocument();
  });

  it('should call onClose when the dialog is closed', async () => {
    const onCloseMock = jest.fn();
    render(
      <DialogAnimate open={true} onClose={onCloseMock}>
        <div>Dialog Content</div>
      </DialogAnimate>
    );

    const overlay = screen.getByTestId('dialog-overlay');
    await userEvent.click(overlay);

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
