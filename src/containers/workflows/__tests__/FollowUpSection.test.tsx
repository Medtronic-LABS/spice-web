import { fireEvent, render, screen } from '@testing-library/react';

import FollowUpSection from '../FollowUpSection';

const rules = () => ({
  ancRevisitDays: { normal: 15, highRisk: 1 },
  childVisitSchedule: [
    { fromMonth: 0, toMonth: 4, nextAtMonth: 5 },
    { fromMonth: 5, toMonth: 5, nextAtMonth: 9 }
  ],
  postnatalWindowDays: 42,
  overdueGraceDays: 45
});

describe('FollowUpSection', () => {
  it('shows only the rules of the row', () => {
    render(<FollowUpSection rules={rules()} keys={['postnatalWindowDays', 'overdueGraceDays']} onChange={jest.fn()} />);

    expect(screen.getByLabelText('Days after delivery a mother counts as postnatal')).toHaveValue('42');
    expect(screen.getByLabelText('Days past the due date a pregnancy stays active')).toHaveValue('45');
    expect(screen.queryByLabelText('ANC: days before the ANC menu opens again')).not.toBeInTheDocument();
    expect(screen.queryByText(/Next child visit/)).not.toBeInTheDocument();
  });

  it('edits a number and keeps every other rule of the workflow', () => {
    const onChange = jest.fn();
    render(<FollowUpSection rules={rules()} keys={['ancRevisitDays']} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('ANC: the same wait after a high-risk visit'), { target: { value: '2' } });

    expect(onChange.mock.calls[0][0].ancRevisitDays).toEqual({ normal: 15, highRisk: 2 });
    expect(onChange.mock.calls[0][0].postnatalWindowDays).toBe(42);
  });

  it('shows the child schedule with a sentence per band and adds or removes a band', () => {
    const onChange = jest.fn();
    render(<FollowUpSection rules={rules()} keys={['childVisitSchedule']} onChange={onChange} />);

    expect(screen.getByText('A child aged 0 to 4 months is next due at month 5.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Add band'));
    expect(onChange.mock.calls[0][0].childVisitSchedule).toHaveLength(3);
    fireEvent.click(screen.getAllByLabelText('Remove band')[0]);
    expect(onChange.mock.calls[1][0].childVisitSchedule).toHaveLength(1);
  });

  it("shows nothing when the workflow has none of the row's rules", () => {
    const { container } = render(<FollowUpSection rules={{}} keys={['lmpThresholdDays']} onChange={jest.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
