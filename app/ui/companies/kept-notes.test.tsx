import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import KeptNotes from '@/app/ui/companies/kept-notes';

const active = {
  status: 'ACTIVE' as const,
  sizeBuffer: false,
  liquidityBuffer: false,
  belowSince: null,
};

describe('KeptNotes', () => {
  it('says nothing for a company above both thresholds', () => {
    const { container } = render(<KeptNotes company={active} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('names the size and liquidity notes with the first date below either', () => {
    render(
      <KeptNotes
        company={{
          ...active,
          sizeBuffer: true,
          liquidityBuffer: true,
          belowSince: '2026-10-05',
        }}
      />,
    );
    expect(screen.getByText('Below size threshold (kept)')).toBeInTheDocument();
    expect(
      screen.getByText('Below liquidity threshold (kept)'),
    ).toBeInTheDocument();
    expect(screen.getByText('since 5 Oct 2026')).toBeInTheDocument();
  });

  it('is silent for an inactive company, whatever the flags say', () => {
    const { container } = render(
      <KeptNotes
        company={{ ...active, status: 'INACTIVE', liquidityBuffer: true }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
