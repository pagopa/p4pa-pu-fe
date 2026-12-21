import { describe, expect, it, vi } from 'vitest';

import { fireEvent, render, screen } from '@core/__tests__/renderers';

import { Phone } from './Phone';

describe('Phone', () => {
  it('renders the preview title, description and content', () => {
    render(
      <Phone open onClose={vi.fn()}>
        Phone content
      </Phone>
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'appPreview.title' })
    ).toBeInTheDocument();
    expect(screen.getByText('appPreview.messageInfo')).toBeInTheDocument();
    expect(screen.getByTestId('phone-dialog')).toBeInTheDocument();
    expect(screen.getByText('Phone content')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();

    render(
      <Phone open onClose={onClose}>
        Phone content
      </Phone>
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'commons.closeDialog' })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not throw when closed without an onClose handler', () => {
    render(<Phone open>Phone content</Phone>);

    expect(() =>
      fireEvent.click(
        screen.getByRole('button', { name: 'commons.closeDialog' })
      )
    ).not.toThrow();
  });
});
