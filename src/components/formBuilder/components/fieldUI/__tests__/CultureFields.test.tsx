import { fireEvent, render, screen } from '@testing-library/react';
import { Form } from 'react-final-form';
import { CultureTextField, OptionCultureInputs } from '../CultureFields';
import { rememberOriginalTexts } from '../../../utils/CultureFields';

// The server's second language from its culture table; a test may switch it to another country's language.
let mockLanguage: { code: string; name: string } | undefined = { code: 'bn', name: 'Bangla' };
jest.mock('../../../../../hooks/useSecondLanguage', () => ({
  __esModule: true,
  NO_LANGUAGE_NAME: 'Translation',
  default: () => mockLanguage
}));

const field = { id: 'weight', title: 'Weight', titleCulture: 'ওজন' };

const renderInForm = (ui: (values: any) => React.ReactElement, initial: any, onValues: (v: any) => void) =>
  render(
    <Form onSubmit={() => undefined} initialValues={initial}>
      {({ values }) => {
        onValues(values);
        return ui(values);
      }}
    </Form>
  );

describe('CultureTextField', () => {
  beforeEach(() => {
    mockLanguage = { code: 'bn', name: 'Bangla' };
    rememberOriginalTexts([field]);
  });

  it("names the server's second language in the warning and marks the box with its code", () => {
    mockLanguage = { code: 'sw', name: 'Kiswahili' };
    render(
      <Form onSubmit={() => undefined}>
        {() => (
          <CultureTextField
            name='f.weight'
            fieldName='titleCulture'
            obj={{ ...field, title: 'Body weight' }}
            inputProps={{ label: 'Display Name (Kiswahili)' }}
          />
        )}
      </Form>
    );
    expect(screen.getByTestId('culture-stale-warning')).toHaveTextContent('Please update the Kiswahili text too.');
    expect(screen.getByLabelText(/Display Name \(Kiswahili\)/)).toHaveAttribute('lang', 'sw');
  });

  it('shows the stored Bangla text and writes edits back', () => {
    let values: any;
    renderInForm(
      () => (
        <CultureTextField
          name='f.weight'
          fieldName='titleCulture'
          obj={field}
          inputProps={{ label: 'Display Name (Bangla)' }}
        />
      ),
      { f: { weight: field } },
      (v) => (values = v)
    );
    const input = screen.getByLabelText(/Display Name \(Bangla\)/) as HTMLInputElement;
    expect(input.value).toBe('ওজন');
    fireEvent.change(input, { target: { value: 'শরীরের ওজন' } });
    expect(values.f.weight.titleCulture).toBe('শরীরের ওজন');
  });

  it('removes the key when the text is cleared instead of saving an empty string', () => {
    let values: any;
    renderInForm(
      () => (
        <CultureTextField
          name='f.weight'
          fieldName='titleCulture'
          obj={field}
          inputProps={{ label: 'Display Name (Bangla)' }}
        />
      ),
      { f: { weight: field } },
      (v) => (values = v)
    );
    fireEvent.change(screen.getByLabelText(/Display Name \(Bangla\)/), { target: { value: '' } });
    expect(values.f.weight.titleCulture).toBeUndefined();
  });

  it('warns only when the English text changed and the Bangla text did not', () => {
    const { rerender } = render(
      <Form onSubmit={() => undefined}>
        {() => (
          <CultureTextField name='f.weight' fieldName='titleCulture' obj={field} inputProps={{ label: 'Bangla' }} />
        )}
      </Form>
    );
    expect(screen.queryByTestId('culture-stale-warning')).toBeNull();
    rerender(
      <Form onSubmit={() => undefined}>
        {() => (
          <CultureTextField
            name='f.weight'
            fieldName='titleCulture'
            obj={{ ...field, title: 'Body weight' }}
            inputProps={{ label: 'Bangla' }}
          />
        )}
      </Form>
    );
    expect(screen.getByTestId('culture-stale-warning')).toBeTruthy();
  });
});

describe('OptionCultureInputs', () => {
  const obj = {
    id: 'camp',
    optionsList: [
      { id: 'combined', name: 'Combined', cultureValue: 'কম্বাইন্ড' },
      { id: 'single', name: 'Single' }
    ]
  };

  beforeEach(() => {
    mockLanguage = { code: 'bn', name: 'Bangla' };
  });

  it("labels each option with the server's second language", () => {
    mockLanguage = { code: 'sw', name: 'Kiswahili' };
    renderInForm(
      () => <OptionCultureInputs name='f.camp.optionsList' obj={obj} field='optionsList' />,
      { f: { camp: obj } },
      () => undefined
    );
    expect(screen.getByLabelText('Option "Single" (Kiswahili)')).toHaveAttribute('lang', 'sw');
  });

  it('edits only cultureValue and leaves id and name alone', () => {
    let values: any;
    renderInForm(
      () => <OptionCultureInputs name='f.camp.optionsList' obj={obj} field='optionsList' />,
      { f: { camp: obj } },
      (v) => (values = v)
    );
    const second = screen.getByLabelText(/Single/) as HTMLInputElement;
    expect(second.value).toBe('');
    fireEvent.change(second, { target: { value: 'সিঙ্গেল' } });
    expect(values.f.camp.optionsList[1]).toEqual({ id: 'single', name: 'Single', cultureValue: 'সিঙ্গেল' });
    expect(values.f.camp.optionsList[0]).toEqual(obj.optionsList[0]);
  });

  it('renders nothing for plain string options or an empty list', () => {
    const { container, rerender } = render(
      <Form onSubmit={() => undefined}>
        {() => <OptionCultureInputs name='f.x.optionsList' obj={{ optionsList: ['a', 'b'] }} field='optionsList' />}
      </Form>
    );
    expect(container.querySelector('[data-testid=option-culture-inputs]')).toBeNull();
    rerender(
      <Form onSubmit={() => undefined}>
        {() => <OptionCultureInputs name='f.x.optionsList' obj={{ optionsList: [] }} field='optionsList' />}
      </Form>
    );
    expect(container.querySelector('[data-testid=option-culture-inputs]')).toBeNull();
  });
});
