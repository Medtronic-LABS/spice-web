import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useSelector } from 'react-redux';

import MenuSettings from '../MenuSettings';
import APPCONSTANTS from '../../../constants/appConstants';
import { getMenu, putMenu } from '../../../services/menuAPI';
import { fetchUserRoles } from '../../../services/userAPI';
import toastCenter from '../../../utils/toastCenter';

jest.mock('react-redux', () => ({ ...jest.requireActual('react-redux'), useSelector: jest.fn() }));
jest.mock('../../../hooks/useCountryId', () => ({ __esModule: true, default: () => 7 }));
jest.mock('../../../services/menuAPI', () => ({ getMenu: jest.fn(), putMenu: jest.fn() }));
jest.mock('../../../services/userAPI', () => ({ fetchUserRoles: jest.fn() }));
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
jest.mock('../../../assets/images/Info-blue.svg', () => ({
  ReactComponent: () => <svg />
}));

const ok = (data: object) => Promise.resolve({ data });

const MENU = {
  items: [
    { name: 'HOME', displayValue: 'Home' },
    { name: 'MY PATIENTS', displayValue: 'My Patients' }
  ],
  labelsByCulture: { bn: [{ name: 'HOME', displayValue: 'হোম' }] },
  allowedItems: ['HOME', 'MY PATIENTS', 'SERVICE RECIPIENT']
};

/** Picks a role in the SelectInput, which opens its menu on ArrowDown. */
const pickRole = async (name: string) => {
  fireEvent.keyDown(screen.getByLabelText('Role'), { key: 'ArrowDown' });
  fireEvent.click(await screen.findByText(name));
};

const tabNames = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent);

describe('MenuSettings (UHIS-4043)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useSelector as unknown as jest.Mock).mockReturnValue(APPCONSTANTS.ROLES.SUPER_ADMIN);
    (fetchUserRoles as jest.Mock).mockReturnValue(
      ok({
        entity: {
          community: [
            { name: 'SK', suiteAccessName: 'mob', appTypes: ['COMMUNITY'] },
            { name: 'NCD_NURSE', suiteAccessName: 'mob', appTypes: ['NON_COMMUNITY'] },
            { name: 'HO', suiteAccessName: 'web', appTypes: ['COMMUNITY'] }
          ]
        }
      })
    );
    (getMenu as jest.Mock).mockReturnValue(ok({ entity: MENU }));
    (putMenu as jest.Mock).mockReturnValue(ok({}));
  });

  it('shows nothing to a role other than Super Admin or Super User', () => {
    (useSelector as unknown as jest.Mock).mockReturnValue(APPCONSTANTS.ROLES.REGION_ADMIN);
    const { container } = render(<MenuSettings />);
    expect(container).toBeEmptyDOMElement();
  });

  it('offers only community app roles and shows the help on request', async () => {
    render(<MenuSettings />);
    expect(screen.getByText('Menu Settings')).toBeInTheDocument();
    await waitFor(() => expect(fetchUserRoles).toHaveBeenCalledWith(7));

    fireEvent.keyDown(screen.getByLabelText('Role'), { key: 'ArrowDown' });
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual(['SK']);

    expect(screen.queryByTestId('menu-help')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'About this screen' }));
    expect(screen.getByTestId('menu-help')).toBeInTheDocument();
  });

  it('lists the tabs of the chosen role, the switched-off ones last', async () => {
    render(<MenuSettings />);
    await pickRole('SK');

    await waitFor(() => expect(getMenu).toHaveBeenCalledWith('SK', 7, 'COMMUNITY'));
    expect(await screen.findByText('Menu of SK')).toBeInTheDocument();
    expect(tabNames()).toEqual(['HOME', 'MY PATIENTS', 'SERVICE RECIPIENT']);
    expect(screen.getByLabelText('label-HOME')).toHaveValue('হোম');
    expect(screen.getByLabelText('Show SERVICE RECIPIENT')).not.toBeChecked();
    expect(screen.getByLabelText('label-SERVICE RECIPIENT')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move SERVICE RECIPIENT up' })).toBeDisabled();
  });

  it('falls back to the all-country menu when the country has none', async () => {
    (getMenu as jest.Mock)
      .mockReturnValueOnce(Promise.reject(new Error('none')))
      .mockReturnValueOnce(ok({ entity: MENU }));
    render(<MenuSettings />);
    await pickRole('SK');

    await waitFor(() => expect(getMenu).toHaveBeenLastCalledWith('SK', null, 'COMMUNITY'));
    expect(await screen.findByLabelText('label-HOME')).toBeInTheDocument();
  });

  it('keeps a tab on its own row when the order changes, so the keyboard stays with it', async () => {
    render(<MenuSettings />);
    await pickRole('SK');
    await screen.findByLabelText('label-HOME');

    const rowOfTab = (name: string) =>
      screen
        .getAllByRole('row')
        .slice(1)
        .find((r) => within(r).getAllByRole('cell')[0].textContent === name) as HTMLElement;
    const myPatientsRow = rowOfTab('MY PATIENTS');
    const moveUp = screen.getByRole('button', { name: 'Move MY PATIENTS up' });
    moveUp.focus();

    fireEvent.click(moveUp);

    expect(tabNames()).toEqual(['MY PATIENTS', 'HOME', 'SERVICE RECIPIENT']);
    // the row is keyed by the tab's name, so React moves the element instead of rewriting the cells
    expect(rowOfTab('MY PATIENTS')).toBe(myPatientsRow);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move MY PATIENTS up' }));
  });

  it('saves the tabs that are on, in their new order and with their labels', async () => {
    render(<MenuSettings />);
    await pickRole('SK');
    await screen.findByLabelText('label-HOME');

    fireEvent.click(screen.getByLabelText('Show SERVICE RECIPIENT'));
    fireEvent.change(screen.getByLabelText('label-SERVICE RECIPIENT'), { target: { value: ' সেবা ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Move SERVICE RECIPIENT up' }));
    fireEvent.click(screen.getByLabelText('Show HOME'));
    expect(tabNames()).toEqual(['HOME', 'SERVICE RECIPIENT', 'MY PATIENTS']);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(putMenu).toHaveBeenCalledWith({
        roleName: 'SK',
        countryId: 7,
        appType: 'COMMUNITY',
        items: [
          { name: 'SERVICE RECIPIENT', displayValue: 'Service Recipient', labels: { bn: 'সেবা' } },
          { name: 'MY PATIENTS', displayValue: 'My Patients', labels: {} }
        ]
      })
    );
    expect(toastCenter.success).toHaveBeenCalledWith(APPCONSTANTS.SUCCESS, APPCONSTANTS.MENU_SAVE_SUCCESS);
  });

  it('does not save a menu with every tab off', async () => {
    render(<MenuSettings />);
    await pickRole('SK');
    await screen.findByLabelText('label-HOME');

    fireEvent.click(screen.getByLabelText('Show HOME'));
    fireEvent.click(screen.getByLabelText('Show MY PATIENTS'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(toastCenter.error).toHaveBeenCalledWith(APPCONSTANTS.OOPS, APPCONSTANTS.MENU_VALIDATION_ERROR);
    expect(putMenu).not.toHaveBeenCalled();
  });
});
