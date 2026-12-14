import axios from 'axios';
import { IFetchUserByIdRequest, IUpdateUserDetail } from '../store/user/types';
import APPCONSTANTS from '../constants/appConstants';

interface IUserStatusPayload {
  id: number;
  appTypes: string[];
  countryId: string;
  tenantIds?: number[];
  tenantId?: number;
}

export const login = (username: string, password: string, rememberMe = false) => {
  const data = new FormData();
  data.append('username', username);
  data.append('password', password);
  data.append('rememberMe', String(rememberMe));
  return axios({
    method: 'POST',
    url: '/auth-service/session',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

/**
 * Exchanges the HttpOnly RememberMe cookie (set by the server on a Remember me login) for a new session.
 * No body or credentials are sent; the browser attaches the cookie.
 */
export const refreshSession = () =>
  axios({
    method: 'POST',
    url: '/auth-service/refresh'
  });

export const logout = () =>
  axios({
    method: 'POST',
    url: '/auth-service/logout'
    // headers: { Authorization: token }
  });

export const fetchLoggedInUser = () =>
  axios({
    method: 'POST',
    url: '/user-service/user/profile'
  });

export const updateUser = (payload: IUpdateUserDetail) =>
  axios({
    method: 'POST',
    url: '/user-service/user/update',
    data: payload
  });
export const fetchUserByUsername = ({
  username,
  tenantId,
  parentOrganizationId,
  ignoreTenantId,
  isSiteUsers,
  appTypes
}: {
  appTypes: string[];
  username: string;
  tenantId?: number | undefined;
  parentOrganizationId?: string;
  ignoreTenantId?: string;
  isSiteUsers?: boolean;
}) =>
  axios({
    method: 'POST',
    url: '/user-service/user/validate-user',
    data: {
      email: '',
      appTypes,
      username,
      parentOrganizationId,
      ignoreTenantId,
      isSiteUsers,
      tenantId
    }
  });
export const fetchUserByEmail = ({
  email,
  tenantId,
  parentOrganizationId,
  ignoreTenantId,
  isSiteUsers,
  appTypes
}: {
  appTypes: string[];
  email: string;
  tenantId?: number | undefined;
  parentOrganizationId?: string;
  ignoreTenantId?: string;
  isSiteUsers?: boolean;
}) =>
  axios({
    method: 'POST',
    url: '/user-service/user/validate-user',
    data: {
      appTypes,
      email,
      parentOrganizationId,
      ignoreTenantId,
      isSiteUsers,
      tenantId
    }
  });

export const validatePhoneNumber = (phoneNumber: string, id: number | null) =>
  axios({
    method: 'POST',
    url: '/user-service/user/validate-phonenumber',
    data: {
      phoneNumber,
      id
    }
  });

export const fetchUserRoles = (countryId: number | null) =>
  axios({
    method: 'POST',
    url: '/user-service/user/roles-list',
    data: { countryId }
  });

export const fetchUserById = ({ id }: IFetchUserByIdRequest['payload']) =>
  axios({
    url: `user-service/user/details/${id}`,
    method: 'POST'
  });

export const changePasswordReq = (data: { userId: number; newPassword: string }) =>
  axios({
    method: 'POST',
    url: `user-service/user/change-user-password`,
    data: {
      ...data
    }
  });

export const updatePassword = (data: { userId: number; oldPassword: string; newPassword: string }) =>
  axios({
    method: 'post',
    url: `user-service/user/change-password`,
    data: {
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
      userId: data.userId
    }
  });

export const forgotPassword = (username: string) =>
  axios({
    method: 'post',
    url: `/user-service/user/forgot-password/${username}/${APPCONSTANTS.APP_TYPE}`
  });

export const resetPasswordReq = (data: { email: string; password: string }, token: string) =>
  axios({
    method: 'post',
    url: `/user-service/user/reset-password/${token}`,
    data: {
      ...data
    }
  });

export const getUsername = (token: string) =>
  axios({
    method: 'post',
    url: `/user-service/user/verify-token/${token}`
  });

export const fetchTimezoneList = () =>
  axios({
    method: 'GET',
    url: '/spice-service/timezone'
  });

export const fetchLockedUsers = (
  tenantId: number,
  skip: number,
  limit: number | null,
  search?: string,
  role?: string
) =>
  axios({
    method: 'POST',
    url: '/user-service/user/locked-users',
    data: {
      tenantId,
      skip,
      limit,
      roleType: role,
      searchTerm: search || ''
    }
  });

export const unlockUsers = (id: string) =>
  axios({
    method: 'POST',
    url: '/user-service/user/unlock',
    data: { id }
  });

export const fetchUserDeviceMapping = (userId: number) =>
  axios({
    method: 'GET',
    url: `/user-service/user/device-mapping/${userId}`
  });

export const deleteUserDeviceMapping = (userId: number) =>
  axios({
    method: 'DELETE',
    url: `/user-service/user/device-mapping/${userId}`
  });

export const fetchCommunityListRequest = (countryId: number) =>
  axios({
    method: 'POST',
    url: '/admin-service/community-units',
    data: { countryId }
  });

export const fetchDesignationListRequest = (countryId: number) =>
  axios({
    method: 'GET',
    url: `/admin-service/designation/list/${countryId}`
  });

/**
 * Active Program Organizers who share a union with the given unions. Feeds the Program Organizer
 * field on the Shasthya Kormi form.
 */
export const fetchProgramOrganizersByVillageIds = (villageIds: number[]) =>
  axios({
    method: 'POST',
    url: '/admin-service/program-organizers/by-village-ids',
    data: { villageIds }
  });

/**
 * Every active Shasthya Kormi in the given unions, linked and unlinked alike, each with its
 * current linking status. Feeds the Shasthya Kormi picker on the Program Organizer form; the
 * caller does the filtering, because only it knows which PO is being edited.
 */
export const fetchShasthyaKormiCandidates = (villageIds: number[]) =>
  axios({
    method: 'POST',
    url: '/admin-service/shasthya-kormi/link-status',
    data: { villageIds }
  });

export const fetchTermsConditionsAPI = (countryId: number) =>
  axios({
    method: 'POST',
    url: '/admin-service/terms-and-conditions/details',
    data: { countryId }
  });
export const updateTermsConditionsAPI = ({
  userId,
  isTermsAndConditionAccepted
}: {
  userId: number;
  isTermsAndConditionAccepted: boolean;
}) =>
  axios({
    method: 'POST',
    url: '/user-service/user/terms-and-conditions/update',
    data: { userId, isTermsAndConditionAccepted }
  });

export const deactivateUser = (payload: IUserStatusPayload) =>
  axios({
    method: 'POST',
    url: '/admin-service/healthfacility/user-deactivate',
    data: payload
  });

export const activateUser = (payload: IUserStatusPayload) =>
  axios({
    method: 'POST',
    url: '/admin-service/healthfacility/user-activate',
    data: payload
  });

export const assignPeerSupervisor = (payload: { limit: number; skip: number; userId: number }) =>
  axios({
    method: 'POST',
    url: '/user-service/user/peer-supervisors/chw-list',
    data: payload
  });

export const reasignCHW = (data: any) =>
  axios({
    method: 'POST',
    url: '/user-service/user/reassign-chw',
    data
  });

export const offlineSyncDetails = (data: any) =>
  axios({
    method: 'POST',
    url: '/user-service/user/offline-sync-details',
    data
  });
