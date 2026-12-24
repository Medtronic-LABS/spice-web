import { fireEvent, render, screen } from '@testing-library/react';

import EligibilitySection from '../EligibilitySection';

const rmnch = () => [
  { gender: 'male', maxAge: 25, minAge: 0, subModule: 'childhoodVisit', moduleType: 'assessment' },
  { gender: 'female', maxAge: 25, minAge: 0, subModule: 'childhoodVisit', moduleType: 'assessment' },
  { gender: 'female', maxAge: 661, minAge: 168, moduleType: 'assessment' }
];

describe('EligibilitySection', () => {
  it('shows the sentence and the rules of the row, with a note that ANC shares its rule with PNC', () => {
    render(<EligibilitySection all={rmnch()} rowKey='anc' onChange={jest.fn()} />);

    expect(screen.getAllByTestId('eligibility-rule')).toHaveLength(1);
    expect(screen.getByTestId('eligibility-sentence')).toHaveTextContent('Women and girls');
    expect(screen.getByText(/shared with Postnatal care/)).toBeInTheDocument();
    expect(screen.getByText('Inclusion (1)')).toBeInTheDocument();
  });

  it('shows the child row its two rules and no shared note', () => {
    render(<EligibilitySection all={rmnch()} rowKey='child' onChange={jest.fn()} />);

    expect(screen.getAllByTestId('eligibility-rule')).toHaveLength(2);
    expect(screen.queryByText(/shared with/)).not.toBeInTheDocument();
  });

  it("puts an edit back at the rule's place in the full list and keeps the other rules and keys", () => {
    const onChange = jest.fn();
    render(<EligibilitySection all={rmnch()} rowKey='anc' onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Min age of rule 1'), { target: { value: '180' } });

    const next = onChange.mock.calls[0][0];
    expect(next).toHaveLength(3);
    expect(next[2]).toMatchObject({ minAge: 180, maxAge: 661, gender: 'female', moduleType: 'assessment' });
    expect(next[0]).toEqual(rmnch()[0]);
  });

  it('changes the gender of a rule in its SelectInput (UHIS-4043)', () => {
    const onChange = jest.fn();
    render(<EligibilitySection all={rmnch()} rowKey='anc' onChange={onChange} />);
    const rule = screen.getAllByTestId('eligibility-rule')[0];
    expect(rule).toHaveTextContent('Female');

    fireEvent.keyDown(screen.getByLabelText('Gender of rule 1'), { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: 'Both' }));
    expect(onChange.mock.calls[0][0][2]).toMatchObject({ gender: 'both', minAge: 168 });
  });

  it('adds a child rule with the child sub-module, an ANC rule without one, and removes the rule it is asked to', () => {
    const onChange = jest.fn();
    const { rerender } = render(<EligibilitySection all={rmnch()} rowKey='child' onChange={onChange} />);
    fireEvent.click(screen.getByText('Add rule'));
    expect(onChange.mock.calls[0][0][3]).toEqual({ moduleType: 'assessment', subModule: 'childhoodVisit' });

    rerender(<EligibilitySection all={rmnch()} rowKey='anc' onChange={onChange} />);
    fireEvent.click(screen.getByText('Add rule'));
    expect(onChange.mock.calls[1][0][3]).toEqual({ moduleType: 'assessment' });

    fireEvent.click(screen.getByLabelText('Remove rule 1'));
    expect(onChange.mock.calls[2][0]).toHaveLength(2);
  });

  it('says every patient when the row has no rule', () => {
    render(<EligibilitySection all={[]} rowKey='ncd' onChange={jest.fn()} />);
    expect(screen.getByTestId('eligibility-sentence')).toHaveTextContent('every patient');
  });
});
