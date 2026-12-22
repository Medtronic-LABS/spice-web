import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { getClinicalForm, saveClinicalForm } from '../../../services/clinicalFormsAPI';
import Translations from '../Translations';

jest.mock('../../../services/clinicalFormsAPI');
jest.mock('../../../hooks/useSecondLanguage', () => ({
  __esModule: true,
  NO_LANGUAGE_NAME: 'Translation',
  default: () => ({ code: 'bn', name: 'Bangla' })
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: jest.fn()
}));

const form = (layout: any[]) => ({ data: { entity: { formInput: JSON.stringify({ formLayout: layout }) } } });
const layout = [
  { id: 'q1', family: 'f', orderId: 1, viewType: 'EditText', title: 'Weight', titleCulture: 'ওজন' },
  { id: 'q2', family: 'f', orderId: 2, viewType: 'EditText', title: 'Height' }
];

describe('Translations', () => {
  beforeEach(() => {
    (getClinicalForm as jest.Mock).mockResolvedValue(form(layout));
    (saveClinicalForm as jest.Mock).mockResolvedValue({});
  });

  it('shows coverage and filters', async () => {
    render(<Translations formTypes={['anc']} />);
    expect(await screen.findByTestId('coverage-summary')).toHaveTextContent('Bangla 50%, 1 done, 1 missing');
    fireEvent.click(screen.getByRole('button', { name: 'Missing' }));
    expect(screen.getAllByTestId('translation-row')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText('ওজন')).toBeInTheDocument();
  });

  it('saves an edit through the form API and removes the key when cleared', async () => {
    render(<Translations formTypes={['anc']} />);
    fireEvent.click(await screen.findByLabelText('Edit Bangla for Height'));
    fireEvent.change(screen.getByLabelText('Bangla for Height'), { target: { value: 'উচ্চতা' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(saveClinicalForm).toHaveBeenCalledTimes(1));
    expect(JSON.parse((saveClinicalForm as jest.Mock).mock.calls[0][1]).formLayout[1].titleCulture).toBe('উচ্চতা');

    fireEvent.click(await screen.findByLabelText('Edit Bangla for Weight'));
    fireEvent.change(screen.getByLabelText('Bangla for Weight'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(saveClinicalForm).toHaveBeenCalledTimes(2));
    expect('titleCulture' in JSON.parse((saveClinicalForm as jest.Mock).mock.calls[1][1]).formLayout[0]).toBe(false);
  });
});
