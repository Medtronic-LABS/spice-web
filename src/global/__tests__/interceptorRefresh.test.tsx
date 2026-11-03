import axios from 'axios';
import { setupInterceptors } from '../interceptors';
import { refreshSession } from '../../services/userAPI';
import { sessionTimedout } from '../../store/user/actions';
import ApiError from '../ApiError';
import APPCONSTANTS from '../../constants/appConstants';
import sessionStorageServices from '../sessionStorageServices';

jest.mock('axios');
jest.mock('../../services/userAPI', () => ({ refreshSession: jest.fn() }));

const refreshMock = refreshSession as jest.Mock;
const response = (status: number, url: string, extra: any = {}) => ({
  status,
  data: { message: 'x' },
  headers: {},
  config: { url, headers: {} },
  ...extra
});

describe('silent refresh on 401 (UHIS-2851)', () => {
  let store: any;
  let onResponse: (r: any) => Promise<any>;
  // the handler throws synchronously for plain errors and returns a promise when it refreshes
  const wrap = (handler: (r: any) => any) => async (r: any) => handler(r);

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    store = { getState: jest.fn().mockReturnValue({ user: { userTenantId: 1 } }), dispatch: jest.fn() };
    (axios as any).defaults = { headers: { post: {} } };
    (axios as any).interceptors = { request: { use: jest.fn() }, response: { use: jest.fn() } };
    (axios as any).request = jest.fn().mockResolvedValue({ status: 200, data: 'retried' });
    setupInterceptors(store);
    onResponse = wrap((axios.interceptors.response.use as jest.Mock).mock.calls[0][0]);
    store.dispatch.mockClear();
  });

  afterEach(() => jest.clearAllMocks());

  it('refreshes and retries the original request once when Remember me is set', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock.mockResolvedValue(response(200, '/auth-service/refresh', { headers: { tenantid: '42' } }));

    const result = await onResponse(response(401, '/user-service/user/profile'));

    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(axios.request).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/user-service/user/profile', retriedAfterRefresh: true })
    );
    expect(result).toEqual({ status: 200, data: 'retried' });
    expect(sessionStorageServices.getItem(APPCONSTANTS.USER_TENANTID)).toBe('42');
    expect(store.dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: sessionTimedout('x').type }));
  });

  it('shares a single refresh across concurrent 401s', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock.mockResolvedValue(response(200, '/auth-service/refresh'));

    await Promise.all([
      onResponse(response(401, '/a')),
      onResponse(response(401, '/b')),
      onResponse(response(401, '/c'))
    ]);

    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(axios.request).toHaveBeenCalledTimes(3);
  });

  it('on 409 (cookie rotated by another request) waits and refreshes again with the new cookie before retrying', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock
      .mockResolvedValueOnce(response(409, '/auth-service/refresh'))
      .mockResolvedValueOnce(response(200, '/auth-service/refresh'));

    await onResponse(response(401, '/a'));

    expect(refreshMock).toHaveBeenCalledTimes(2);
    expect(axios.request).toHaveBeenCalledTimes(1);
  });

  it('gives up with the session-timeout flow if /refresh keeps answering 409', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock.mockResolvedValue(response(409, '/auth-service/refresh'));

    await expect(onResponse(response(401, '/a'))).rejects.toBeInstanceOf(ApiError);

    expect(refreshMock).toHaveBeenCalledTimes(3);
    expect(axios.request).not.toHaveBeenCalled();
  });

  it('falls back to the session-timeout flow and drops the hint when refresh is rejected', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock.mockResolvedValue(response(401, '/auth-service/refresh'));

    await expect(onResponse(response(401, '/a'))).rejects.toBeInstanceOf(ApiError);

    expect(localStorage.getItem(APPCONSTANTS.REMEMBER_ME)).toBeNull();
    expect(store.dispatch).toHaveBeenCalledWith(sessionTimedout('x'));
    expect(axios.request).not.toHaveBeenCalled();
  });

  it('treats a network failure of the refresh call as rejected', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    refreshMock.mockRejectedValue(new Error('offline'));

    await expect(onResponse(response(401, '/a'))).rejects.toBeInstanceOf(ApiError);
  });

  it('does not attempt a refresh without the Remember me hint', async () => {
    await expect(onResponse(response(401, '/a'))).rejects.toBeInstanceOf(ApiError);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it.each(['/auth-service/session', '/auth-service/logout'])('never refreshes for %s', async (url) => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');

    await expect(onResponse(response(401, url))).rejects.toBeInstanceOf(ApiError);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('does not loop: a retried request that 401s again fails', async () => {
    localStorage.setItem(APPCONSTANTS.REMEMBER_ME, 'true');
    const retried = response(401, '/a');
    (retried.config as any).retriedAfterRefresh = true;

    await expect(onResponse(retried)).rejects.toBeInstanceOf(ApiError);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('returns the raw /refresh response so a failed refresh cannot raise a session timeout itself', async () => {
    const refresh401 = response(401, '/auth-service/refresh');

    await expect(onResponse(refresh401)).resolves.toBe(refresh401);
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('purges the legacy encrypted password key on startup', () => {
    localStorage.setItem(APPCONSTANTS.LEGACY_PASSWORD, 'ciphertext');

    setupInterceptors(store);

    expect(localStorage.getItem(APPCONSTANTS.LEGACY_PASSWORD)).toBeNull();
  });
});
