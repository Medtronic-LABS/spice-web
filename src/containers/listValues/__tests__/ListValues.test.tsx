import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useSelector } from 'react-redux';

import ListValues from '../ListValues';
import APPCONSTANTS from '../../../constants/appConstants';
import {
  addValue,
  editSymptom,
  editValue,
  getCategories,
  getSymptoms,
  getSymptomTypes,
  getValues
} from '../../../services/metaValuesAPI';
import toastCenter from '../../../utils/toastCenter';

jest.mock('react-redux', () => ({ ...jest.requireActual('react-redux'), useSelector: jest.fn() }));
jest.mock('../../../services/metaValuesAPI', () => ({
  addValue: jest.fn(),
  editSymptom: jest.fn(),
  editValue: jest.fn(),
  getCategories: jest.fn(),
  getSymptoms: jest.fn(),
  getSymptomTypes: jest.fn(),
  getValues: jest.fn()
}));
jest.mock('../../../hooks/useSecondLanguage', () => ({
  __esModule: true,
  NO_LANGUAGE_NAME: 'Translation',
  default: () => ({ code: 'bn', name: 'Bangla' })
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: (e: Error, name: string, message: string) => [name, e?.message || message, {}]
}));

const HIV = {
  id: 1,
  category: 'HIV_STATUS',
  name: 'Positive',
  value: 'positive',
  displayOrder: 1,
  active: true,
  displayValues: { bn: 'পজিটিভ' }
};
const NEG = { ...HIV, id: 2, name: 'Negative', value: 'negative', displayOrder: 2, active: false, displayValues: null };
const FEVER = { ...HIV, id: 9, category: 'NCD', name: 'Fever', value: 'fever', displayValues: null };

const ok = (data: object) => Promise.resolve({ data });

const show = () => render(<ListValues />);

/** Picks a list in the SelectInput, which opens its menu on ArrowDown. */
const pick = async (label: RegExp) => {
  fireEvent.keyDown(screen.getByLabelText('List'), { key: 'ArrowDown' });
  fireEvent.click(await screen.findByText(label));
};

describe('ListValues (UHIS-4043)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useSelector as unknown as jest.Mock).mockReturnValue(APPCONSTANTS.ROLES.SUPER_ADMIN);
    (getCategories as jest.Mock).mockReturnValue(ok({ entityList: [{ category: 'HIV_STATUS', total: 2, active: 1 }] }));
    (getSymptomTypes as jest.Mock).mockReturnValue(ok({ entityList: [{ category: 'NCD', total: 1, active: 1 }] }));
    (getValues as jest.Mock).mockReturnValue(ok({ entityList: [HIV, NEG] }));
    (getSymptoms as jest.Mock).mockReturnValue(ok({ entityList: [FEVER] }));
  });

  it('shows nothing to a role other than Super Admin or Super User', () => {
    (useSelector as unknown as jest.Mock).mockReturnValue(APPCONSTANTS.ROLES.REGION_ADMIN);
    const { container } = show();
    expect(container).toBeEmptyDOMElement();
  });

  it('lists the values of the chosen list in a table', async () => {
    show();
    expect(screen.getByText('List Values')).toBeInTheDocument();
    expect(screen.queryByText('Add Value')).not.toBeInTheDocument();

    await pick(/HIV_STATUS \(1\/2\)/);

    expect(getValues).toHaveBeenCalledWith('HIV_STATUS');
    expect(await screen.findByText('HIV_STATUS · 2 values')).toBeInTheDocument();
    expect(screen.getByText('পজিটিভ')).toBeInTheDocument();
    expect(screen.getByTestId('status-positive')).toHaveTextContent('Active');
    expect(screen.getByTestId('status-negative')).toHaveTextContent('Inactive');
    expect(screen.getByText(/Add Value/)).toBeInTheDocument();
  });

  it('edits a value in the modal and saves only what changed', async () => {
    (editValue as jest.Mock).mockReturnValue(ok({ entity: { ...NEG, name: 'HIV negative', active: true } }));
    show();
    await pick(/HIV_STATUS/);
    await screen.findByText('Negative');

    fireEvent.click(within(screen.getByTestId('row-2')).getByTestId('edit-icon'));
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit negative');
    const saveButton = screen.getByTestId('list-value-save');
    expect(saveButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText('list-value-name'), { target: { value: 'HIV negative' } });
    fireEvent.click(screen.getByLabelText('Active'));
    expect(saveButton).toBeEnabled();
    fireEvent.click(saveButton);

    await waitFor(() =>
      expect(editValue).toHaveBeenCalledWith(2, {
        name: 'HIV negative',
        displayOrder: 2,
        active: true,
        displayValues: {}
      })
    );
    await waitFor(() => expect(screen.queryByTestId('list-value-edit')).not.toBeInTheDocument());
    expect(screen.getByText('HIV negative')).toBeInTheDocument();
    expect(screen.getByTestId('status-negative')).toHaveTextContent('Active');
    expect(toastCenter.success).toHaveBeenCalled();
  });

  it('keeps the modal open and shows the server message when a save fails', async () => {
    (editValue as jest.Mock).mockReturnValue(Promise.reject(new Error('Order is taken')));
    show();
    await pick(/HIV_STATUS/);
    await screen.findByText('Positive');

    fireEvent.click(within(screen.getByTestId('row-1')).getByTestId('edit-icon'));
    fireEvent.change(screen.getByLabelText('list-value-order'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('list-value-save'));

    await waitFor(() => expect(toastCenter.error).toHaveBeenCalledWith(APPCONSTANTS.OOPS, 'Order is taken', {}));
    expect(screen.getByTestId('list-value-edit')).toBeInTheDocument();
  });

  it('adds a value from the Add Value modal and reads the list again', async () => {
    (addValue as jest.Mock).mockReturnValue(ok({}));
    show();
    await pick(/HIV_STATUS/);
    await screen.findByText('Positive');

    fireEvent.click(screen.getByText(/Add Value/));
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Add a value to HIV_STATUS');
    const addButton = screen.getByTestId('list-value-add');
    expect(addButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText('new-key'), { target: { value: ' unknown ' } });
    fireEvent.change(screen.getByLabelText('new-name'), { target: { value: 'Unknown' } });
    fireEvent.change(screen.getByLabelText('new-label'), { target: { value: 'অজানা' } });
    fireEvent.click(addButton);

    await waitFor(() =>
      expect(addValue).toHaveBeenCalledWith({
        category: 'HIV_STATUS',
        value: 'unknown',
        name: 'Unknown',
        displayValues: { bn: 'অজানা' }
      })
    );
    await waitFor(() => expect(getValues).toHaveBeenCalledTimes(2));
    expect(screen.queryByTestId('list-value-new')).not.toBeInTheDocument();
  });

  it('lets a symptom change only its label and order', async () => {
    (editSymptom as jest.Mock).mockReturnValue(ok({ entity: { ...FEVER, displayValues: { bn: 'জ্বর' } } }));
    show();
    await pick(/NCD \(1\)/);
    await screen.findByText('Fever');

    expect(getSymptoms).toHaveBeenCalledWith('NCD');
    expect(screen.queryByText(/Add Value/)).not.toBeInTheDocument();
    expect(screen.queryByText('Status')).not.toBeInTheDocument();

    fireEvent.click(within(screen.getByTestId('row-9')).getByTestId('edit-icon'));
    expect(screen.getByLabelText('list-value-name')).toBeDisabled();
    expect(screen.queryByLabelText('Active')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('list-value-label'), { target: { value: 'জ্বর' } });
    fireEvent.click(screen.getByTestId('list-value-save'));

    await waitFor(() => expect(editSymptom).toHaveBeenCalledWith(9, { displayOrder: 1, displayValues: { bn: 'জ্বর' } }));
    expect(await screen.findByText('জ্বর')).toBeInTheDocument();
  });
});
