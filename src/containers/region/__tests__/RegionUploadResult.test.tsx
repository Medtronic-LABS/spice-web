import React from 'react';
import { render, screen } from '@testing-library/react';
import RegionUploadResult, { getRegionUploadResult } from '../RegionUploadResult';

describe('getRegionUploadResult (UHIS-3797)', () => {
  it('returns the entity of the upload response', () => {
    const entity = { matched: 1, created: 2, rejected: 0, rejectedRows: [] };
    expect(getRegionUploadResult({ data: { entity } })).toBe(entity);
  });

  it('returns null when the response has no result', () => {
    expect(getRegionUploadResult(undefined)).toBeNull();
    expect(getRegionUploadResult({ data: {} })).toBeNull();
    expect(getRegionUploadResult({ data: { entity: 'ok' } })).toBeNull();
  });
});

describe('RegionUploadResult (UHIS-3797)', () => {
  it('shows the counts and each rejected row', () => {
    render(
      <RegionUploadResult
        result={{
          created: 3,
          matched: 1,
          rejected: 2,
          rejectedRows: [
            { rowNumber: 4, location: 'Dhaka / Savar', reason: 'District is outside your scope' },
            { rowNumber: 7 }
          ]
        }}
      />
    );
    expect(screen.getByText(/3 added, 1 already present, 2 rejected/)).toBeInTheDocument();
    expect(screen.getByText('Dhaka / Savar')).toBeInTheDocument();
    expect(screen.getByText('District is outside your scope')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getAllByText('-')).toHaveLength(2);
    expect(screen.queryByText(/Showing the first/)).not.toBeInTheDocument();
  });

  it('says when only part of the rejected rows is listed', () => {
    render(<RegionUploadResult result={{ rejected: 5, rejectedRows: [{ rowNumber: 2, reason: 'Bad' }] }} />);
    expect(screen.getByText(/0 added, 0 already present, 5 rejected/)).toBeInTheDocument();
    expect(screen.getByText('Showing the first 1 rejected rows.')).toBeInTheDocument();
  });
});
