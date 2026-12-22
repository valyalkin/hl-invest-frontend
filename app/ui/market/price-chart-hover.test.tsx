import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PriceChartHover from '@/app/ui/market/price-chart-hover';
import { priceSeries } from '@/mocks/fixtures';

const points = priceSeries().points;

describe('PriceChartHover', () => {
  it('starts on the last point and moves with the arrow keys, Home and End', () => {
    render(<PriceChartHover points={points} currency="USD" />);
    const slider = screen.getByRole('slider', { name: 'Price at date' });
    expect(slider).toHaveAttribute('aria-valuenow', '4');
    expect(slider).toHaveAttribute(
      'aria-valuetext',
      '31 Dec 2020: 132.69 USD, −2.9% from the 52-week high',
    );

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(slider).toHaveAttribute('aria-valuenow', '3');
    expect(slider).toHaveAttribute(
      'aria-valuetext',
      '28 Dec 2020: 136.69 USD, 0.0% from the 52-week high',
    );
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(slider).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(slider).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(slider, { key: 'End' });
    expect(slider).toHaveAttribute('aria-valuenow', '4');
    fireEvent.keyDown(slider, { key: 'a' });
    expect(slider).toHaveAttribute('aria-valuenow', '4');
  });

  it('shows the read-out while focused and hides it on blur', () => {
    render(<PriceChartHover points={points} currency="USD" />);
    const slider = screen.getByRole('slider');
    expect(screen.queryByText(/from the 52-week high/)).toBeNull();
    fireEvent.focus(slider);
    expect(screen.getByText(/31 Dec 2020: 132.69 USD/)).toBeVisible();
    fireEvent.blur(slider);
    expect(screen.queryByText(/from the 52-week high/)).toBeNull();
  });

  it('follows the pointer across the plot area', () => {
    render(<PriceChartHover points={points} currency="USD" />);
    const slider = screen.getByRole('slider');
    slider.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 800,
        top: 0,
        height: 260,
        right: 800,
        bottom: 260,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    fireEvent.pointerMove(slider, { clientX: 64 });
    expect(slider).toHaveAttribute('aria-valuenow', '0');
    fireEvent.pointerMove(slider, { clientX: 2000 });
    expect(slider).toHaveAttribute('aria-valuenow', '4');
    fireEvent.pointerLeave(slider);
    expect(screen.queryByText(/from the 52-week high/)).toBeNull();
  });

  it('renders nothing without points', () => {
    const { container } = render(
      <PriceChartHover points={[]} currency="USD" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
