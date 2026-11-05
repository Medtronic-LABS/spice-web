import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import DeviceWhitelist, { validateDeviceId } from '../DeviceWhitelist';
import {
  CREATE_DEVICE_WHITELIST_REQUEST,
  FETCH_DEVICE_WHITELIST_REQUEST,
  UPDATE_DEVICE_WHITELIST_STATUS_REQUEST
} from '../../../store/deviceWhitelist/actionTypes';
import APPCONSTANTS from '../../../constants/appConstants';

const mockStore = configureStore([]);

const mockChildComponent = jest.fn();
jest.mock('../../../components/customTable/CustomTable', () => (props: any) => {
  mockChildComponent(props);
  return <div>child component</div>;
});

describe('DeviceWhitelist', () => {
  const mockDevice = {
    id: 7,
    deviceId: 'qa-device-01',
    description: 'QA tablet',
    active: true,
    createdBy: 'super.admin',
    createdAt: '2026-11-01T10:00:00+05:30',
    updatedAt: '2026-11-01T10:00:00+05:30'
  };

  const store = mockStore({
    deviceWhitelist: {
      deviceWhitelist: [mockDevice],
      totalCount: 1,
      loading: false,
      error: null
    },
    user: {
      user: { country: { id: 1 }, appTypes: [] }
    },
    common: {
      labelName: null
    }
  });

  const renderPage = () =>
    render(
      <Provider store={store}>
        <Router>
          <DeviceWhitelist />
        </Router>
      </Provider>
    );

  afterEach(() => {
    jest.clearAllMocks();
    store.clearActions();
  });

  it('should render the Device Whitelist header and Add Device button', () => {
    renderPage();
    expect(screen.getByText('Device Whitelist')).toBeInTheDocument();
    expect(screen.getByText('Add Device')).toBeInTheDocument();
  });

  it('should dispatch fetchDeviceWhitelistRequest on mount with a zero-based page', () => {
    renderPage();
    const fetchAction = store.getActions().find((action) => action.type === FETCH_DEVICE_WHITELIST_REQUEST);
    expect(fetchAction).toBeDefined();
    expect(fetchAction.payload).toEqual(expect.objectContaining({ active: null, page: 0, size: 10 }));
    expect(() => fetchAction.failureCb(new Error('boom'))).not.toThrow();
  });

  it('should format empty description and createdBy with a dash, and active as a status label', () => {
    renderPage();
    const props: any = mockChildComponent.mock.calls[0][0];
    const column = (name: string) => props.columnsDef.find((col: any) => col.name === name);
    expect(column('description').cellFormatter({ description: null })).toBe('-');
    expect(column('createdBy').cellFormatter({ createdBy: null })).toBe('-');
    expect(column('active').cellFormatter({ active: true })).toBe('Active');
    expect(column('active').cellFormatter({ active: false })).toBe('Inactive');
  });

  it('should show an activate/deactivate toggle on every row', () => {
    renderPage();
    const props: any = mockChildComponent.mock.calls[0][0];
    expect(props.showActivateHeader).toBe(true);
    expect(props.showActiveToggle(mockDevice)).toBe(true);
  });

  it('should deactivate an active device once the confirmation is accepted', () => {
    renderPage();
    const props: any = mockChildComponent.mock.calls[0][0];
    act(() => props.onActivateClick({ ...mockDevice, isActive: false }));
    expect(screen.getByText(`Are you sure you want to deactivate the device ${mockDevice.deviceId}?`)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Yes'));
    const updateAction = store.getActions().find((action) => action.type === UPDATE_DEVICE_WHITELIST_STATUS_REQUEST);
    expect(updateAction.payload).toEqual({ id: mockDevice.id, active: false });
  });

  it('should not update the status when the confirmation is cancelled', () => {
    renderPage();
    const props: any = mockChildComponent.mock.calls[0][0];
    act(() => props.onActivateClick({ ...mockDevice, active: false, isActive: true }));
    expect(screen.getByText(`Are you sure you want to activate the device ${mockDevice.deviceId}?`)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    expect(store.getActions().some((action) => action.type === UPDATE_DEVICE_WHITELIST_STATUS_REQUEST)).toBe(false);
  });

  it('should create a device with the trimmed device id and description from the Add Device modal', async () => {
    renderPage();
    fireEvent.click(screen.getByText('Add Device'));
    fireEvent.change(screen.getByLabelText('deviceWhitelist.deviceId'), { target: { value: '  new-device_1  ' } });
    fireEvent.change(screen.getByLabelText('deviceWhitelist.description'), { target: { value: ' Field admin ' } });
    fireEvent.click(screen.getByText('Submit'));
    await waitFor(() => {
      const createAction = store.getActions().find((action) => action.type === CREATE_DEVICE_WHITELIST_REQUEST);
      expect(createAction.payload).toEqual({ deviceId: 'new-device_1', description: 'Field admin' });
    });
  });

  it('should not create a device when the device id is invalid', async () => {
    renderPage();
    fireEvent.click(screen.getByText('Add Device'));
    fireEvent.change(screen.getByLabelText('deviceWhitelist.deviceId'), { target: { value: 'bad id!' } });
    fireEvent.click(screen.getByText('Submit'));
    await waitFor(() => {
      expect(screen.getByText(APPCONSTANTS.DEVICE_WHITELIST_INVALID_DEVICE_ID)).toBeInTheDocument();
    });
    expect(store.getActions().some((action) => action.type === CREATE_DEVICE_WHITELIST_REQUEST)).toBe(false);
  });
});

describe('validateDeviceId', () => {
  it('requires a device id', () => {
    expect(validateDeviceId('')).toBe(APPCONSTANTS.DEVICE_WHITELIST_DEVICE_ID_REQUIRED);
    expect(validateDeviceId('   ')).toBe(APPCONSTANTS.DEVICE_WHITELIST_DEVICE_ID_REQUIRED);
  });

  it('accepts letters, numbers, dots, hyphens and underscores', () => {
    expect(validateDeviceId(' abc.DEF-123_x ')).toBeUndefined();
  });

  it('rejects other characters and ids longer than 128 characters', () => {
    expect(validateDeviceId('abc def')).toBe(APPCONSTANTS.DEVICE_WHITELIST_INVALID_DEVICE_ID);
    expect(validateDeviceId('a'.repeat(129))).toBe(APPCONSTANTS.DEVICE_WHITELIST_INVALID_DEVICE_ID);
  });
});
