import { fireEvent, render, screen } from '@testing-library/react';
import { Form } from 'react-final-form';

import { ContextRuleFields, parseWeeks, validateWeeks } from '../ContextRuleFields';

const renderRule = (rule: any, onSubmit = jest.fn(), obj: any = {}) =>
  render(
    <Form onSubmit={onSubmit} initialValues={{ field: { contextRule: rule } }}>
      {({ handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <ContextRuleFields name='field.contextRule' obj={obj} />
          <button type='submit'>go</button>
        </form>
      )}
    </Form>
  );

describe('ContextRuleFields', () => {
  it('reads weeks: blank removes the limit, digits and decimals are numbers, other text is kept to show an error', () => {
    expect(parseWeeks('')).toBeUndefined();
    expect(parseWeeks(' ')).toBeUndefined();
    expect(parseWeeks('12.5')).toBe(12.5);
    expect(parseWeeks('x')).toBe('x');
  });

  it('accepts 0 to 45 weeks and blank, and refuses the rest', () => {
    expect(validateWeeks(undefined)).toBeUndefined();
    expect(validateWeeks(0)).toBeUndefined();
    expect(validateWeeks(45)).toBeUndefined();
    expect(validateWeeks(46)).toBeDefined();
    expect(validateWeeks(-1)).toBeDefined();
    expect(validateWeeks('x')).toBeDefined();
  });

  it('shows the stored limits and edits one without touching the others', async () => {
    const onSubmit = jest.fn();
    renderRule({ context: 'gestationalWeeks', greaterThanOrEqual: 12, whenUnknown: 'hide' }, onSubmit);

    const from = screen.getByLabelText('From (weeks, included)');
    expect(from).toHaveValue('12');
    expect(screen.getByLabelText('Up to (weeks, included)')).toHaveValue('');
    expect(screen.getByLabelText('When the age is not known')).toHaveValue('hide');

    fireEvent.change(from, { target: { value: '20' } });
    fireEvent.click(screen.getByText('go'));

    expect(onSubmit.mock.calls[0][0].field.contextRule).toEqual({
      context: 'gestationalWeeks',
      greaterThanOrEqual: 20,
      whenUnknown: 'hide'
    });
  });

  it('clears a limit that is blanked out, so no empty value is saved', () => {
    const onSubmit = jest.fn();
    renderRule({ context: 'gestationalWeeks', greaterThan: 12, lessThanOrEqual: 40, whenUnknown: 'show' }, onSubmit);

    fireEvent.change(screen.getByLabelText('Up to (weeks, included)'), { target: { value: '' } });
    fireEvent.click(screen.getByText('go'));

    expect(onSubmit.mock.calls[0][0].field.contextRule).toEqual({
      context: 'gestationalWeeks',
      greaterThan: 12,
      whenUnknown: 'show'
    });
  });

  it('talks in months and allows up to 216 for an ageMonths rule', () => {
    const rule = { context: 'ageMonths', greaterThan: 11, whenUnknown: 'hide' };
    renderRule(rule, jest.fn(), { contextRule: rule });

    expect(screen.getByText('Show by age of the member')).toBeInTheDocument();
    expect(screen.getByLabelText('After (months, not included)')).toHaveValue('11');
    expect(screen.queryByLabelText('After (weeks, not included)')).not.toBeInTheDocument();
    expect(validateWeeks(216, 216, 'months')).toBeUndefined();
    expect(validateWeeks(217, 216, 'months')).toBe('Enter months from 0 to 216');
  });

  it('is disabled for a read-only field', () => {
    renderRule({ context: 'gestationalWeeks', greaterThan: 12 }, jest.fn(), { readOnly: true });
    expect(screen.getByLabelText('From (weeks, included)')).toBeDisabled();
  });
});
