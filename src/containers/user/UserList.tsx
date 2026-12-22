import { FormApi } from 'final-form';
import arrayMutators from 'final-form-arrays';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { generatePath, useLocation, useParams } from 'react-router-dom';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import { PROTECTED_ROUTES } from '../../constants/route';
import { useAppDispatch } from '../../store/hooks';

import { ReactComponent as PasswordChangeIcon } from '../../assets/images/reset-password.svg';
import { ReactComponent as MobileDeviceIcon } from '../../assets/images/mobile-device.svg';
import { ReactComponent as SyncHealthIcon } from '../../assets/images/sync-health.svg';
import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import ModalViewer from '../../components/modal/ModalViewer';
import UserForm, { ModuleNames } from '../../components/userForm/UserForm';
import ViewSKUserDetails from '../../components/userForm/ViewSKUserDetails';
import ViewDeviceDetails, { IUserDeviceDetails } from '../../components/userForm/ViewDeviceDetails';
import { appEnv } from '../../config/env';
import APPCONSTANTS from '../../constants/appConstants';
import {
  chcpRole,
  foRole,
  mobileDeviceRoles,
  multiDistrictAdminRole,
  onlyCHWRoles,
  poRole,
  shastiyaKormiRole
} from '../../constants/roleConstants';
import useAppTypeConfigs from '../../hooks/appTypeBasedConfigs';
import useCountryId from '../../hooks/useCountryId';
import { useRoleOptions } from '../../hooks/roleOptionsHook';
import { useTablePaginationHook } from '../../hooks/tablePagination';
import {
  AM_DM_HO,
  AREA_MANAGER,
  CHIEFDOM_ADMIN,
  DIVISIONAL_MANAGER,
  HEALTH_FACILITY_ADMIN,
  SU_SA,
  SU_SA_AM_DM_HO
} from '../../routes';
import ApiError from '../../global/ApiError';
import {
  clearHFList,
  clearSupervisorList,
  clearVillageHFList,
  createHFUserRequest,
  deleteHFUserRequest,
  fetchHFListRequest,
  fetchHFUserListRequest,
  fetchPeerSupervisorListRequest,
  fetchSSPrefixRequest,
  fetchShasthyaShebikaByKormiIdRequest,
  fetchShasthyaShebikaByKormiIdSuccess,
  fetchUserDetailRequest,
  updateHFUserRequest
} from '../../store/healthFacility/actions';
import {
  healthFacilityListUsersTotalSelector,
  healthFacilityLoadingSelector,
  healthFacilityUserListSelector,
  peerSupervisorListSelector,
  userDetailLoadingSelector,
  healthFacilityUsersLoadingSelector,
  peerSupervisorLoadingSelector
} from '../../store/healthFacility/selectors';
import { IHealthFacility, IHFUserGet, IHFUserPost, IPeerSupervisor, IUserRole } from '../../store/healthFacility/types';
import {
  changePassword,
  fetchCHWListRequest,
  fetchUserRolesAction,
  forgotPasswordRequest,
  updateUserStatus,
  reassignCHWRequest,
  offlineSyncRequest
} from '../../store/user/actions';
import { emailSelector, roleSelector, userRolesSelector, chwListSelector } from '../../store/user/selectors';
import { usePermissions } from '../../hooks/usePermissions';
import { PERMISSION_KEYS } from '../../constants/permissionKeys';
import { IRoles } from '../../store/user/types';
import { getUserPayload, getSSUsersPayload, hasShastiyaKormiRole } from '../../utils/formatObjectUtils';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { withProgramOrganizerLabels } from '../../utils/personNameUtils';
import ResetPasswordFields, { generatePassword } from '../authentication/ResetPasswordFields';
import { chwColumnDef, columnDef } from './userListMeta';
import { formatUserToastMsg } from '../../utils/commonUtils';
import Radio from '../../components/formFields/Radio';
import { Field } from 'react-final-form';
import './UserList.scss';
import ConfirmationModalPopup from '../../components/customTable/ConfirmationModalPopup';
import { clearBranchesByUnion } from '../../store/branch/actions';
import { fetchSubVillagesRequest, fetchSubVillagesSuccess } from '../../store/region/actions';
import { fetchTaggedDistricts } from '../../services/districtAPI';
import { deleteUserDeviceMapping, fetchUserDeviceMapping } from '../../services/userAPI';

// GET /user-service/user/tagged-districts: entityList is the populated-list shape used across the
// app's list endpoints; entity is kept as a fallback for the (unused by this endpoint) single-entity
// shape, matching how the district saga (store/district/sagas.ts) reads the same response.
interface ITaggedDistrictsResponse {
  entityList?: Array<{ id: number; name: string }>;
  entity?: Array<{ id: number; name: string }>;
}

export interface IMatchParams {
  tenantId: string;
  regionId: string;
  districtId: string;
  chiefdomId: string;
  healthFacilityId: string;
}
export interface IUserModalState {
  isOpen: boolean;
  isEdit: boolean;
  isSupervisor?: boolean;
  isActivating?: boolean;
}

// Separate states for each modal
interface IPeerSupervisorModal {
  isOpen: boolean;
  isEdit: boolean;
}

interface ICHWListModal {
  isOpen: boolean;
  userData?: any;
}

interface IDeviceMappingModal {
  userId: number;
  device: IUserDeviceDetails;
}

// Roles that sync from the app (the Sync health API answers 400 for anyone else)
const SYNC_HEALTH_ROLES = new Set([shastiyaKormiRole, poRole, foRole, chcpRole]);

// The device-mapping APIs are restricted to these roles on the backend (DeviceBindingAdminService)
const DEVICE_MAPPING_MANAGER_ROLES = new Set([...SU_SA, AREA_MANAGER, DIVISIONAL_MANAGER]);

// Roles with a geo_scope_level on the backend. Their user list hides inactive users unless includesDisabled is
// sent, so without it a user they deactivate drops off the list and can't be activated again from here. Only
// these roles send it: on the unscoped COMMUNITY path (SU/SA and other admins) inactive users are already
// listed, and includesDisabled there narrows an unfiltered list down to deactivated facility users only.
const GEO_SCOPED_ROLES = new Set([...AM_DM_HO, multiDistrictAdminRole]);

/**
 * Component for User List
 * @returns {React.ReactElement}
 */
const UserList = (): React.ReactElement => {
  const dispatch = useAppDispatch();
  const history = useHistory();
  const { tenantId, regionId, healthFacilityId, districtId, chiefdomId } = useParams<IMatchParams>();
  const countryIdValue = useCountryId({ regionId });
  const healthFacilityUserListLoading = useSelector(healthFacilityUsersLoadingSelector);
  const { SEND_EMAIL, CHANGE_PASSWORD } = APPCONSTANTS.PASSWORD_VALUES;
  const { listParams, handleSearch, handlePage } = useTablePaginationHook();
  const [isOpenUserModal, setIsOpenUserModal] = useState<IUserModalState>({
    isOpen: false,
    isEdit: false,
    isSupervisor: false
  });
  const [isOpenPeerSupervisorModal, setIsOpenPeerSupervisorModal] = useState<IPeerSupervisorModal>({
    isOpen: false,
    isEdit: false
  });
  const [isOpenCHWListModal, setIsOpenCHWListModal] = useState<ICHWListModal>({
    isOpen: false
  });
  const [selectedOption, setSelectedOption] = useState('');
  /**
   * The Shastiya Kormis a union change is about to unmap, held between pressing Save and
   * confirming. Kept apart from openConfirmationModal, which carries peer-supervisor
   * reassignment semantics that do not apply here.
   */
  const [unmapConfirmation, setUnmapConfirmation] = useState<{
    isOpen: boolean;
    names: string[];
    proceed?: () => void;
  }>({ isOpen: false, names: [] });
  const role = useSelector(roleSelector);
  const email = useSelector(emailSelector);
  const rolesGrouped = useSelector(userRolesSelector);
  const hfUserList = useSelector(healthFacilityUserListSelector);
  const hfOperationsLoading = useSelector(healthFacilityLoadingSelector);
  const hfUserCount = useSelector(healthFacilityListUsersTotalSelector);
  const hfUserDetailLoading = useSelector(userDetailLoadingSelector);
  const chwList = useSelector(chwListSelector);
  const peerSupervisorLoading = useSelector(peerSupervisorLoadingSelector);
  const isSuperUser = [APPCONSTANTS.ROLES.SUPER_ADMIN, APPCONSTANTS.ROLES.SUPER_USER].includes(role);
  const { can } = usePermissions();
  const userForEdit = useRef<{ users: any[] }>({ users: [] });
  const [selectedFacility, setSelectedFacility] = useState<string[]>();
  const [selectedRole, setSelectedRole] = useState<string[]>();
  const [selectedDistrictIds, setSelectedDistrictIds] = useState<number[]>([]);
  // Options for the facility filter are kept in this component rather than read back from the redux
  // list: the fetch runs on `takeEvery`, so a slow response for a previously selected district can
  // still land after a newer one and overwrite the store. Only the response for the latest request
  // (see `facilityRequestIdRef`) is allowed to reach this state, so the dropdown can never show
  // facilities belonging to districts that are no longer selected.
  const [facilityOptions, setFacilityOptions] = useState<IHealthFacility[]>([]);
  // Incremented for every facility-list request; a response whose id no longer matches is stale and
  // is dropped (both its options and the selection prune it would otherwise run).
  const facilityRequestIdRef = useRef(0);
  const [districtList, setDistrictList] = useState<Array<{ id: number; name: string }>>([]);
  // Bumped to force a re-fetch of the tagged districts (e.g. after a 403 from a stale selection)
  const [districtsReloadKey, setDistrictsReloadKey] = useState(0);
  const [changePasswordLoading, setChangePasswordLoading] = useState<boolean>(false);
  const [peerSupervisors, setPeerSupervisors] = useState<IPeerSupervisor[]>([]);
  const [isOpenCHWUserModal, setIsOpenCHWUserModal] = useState<IUserModalState>({
    isOpen: false,
    isEdit: false,
    isSupervisor: false,
    isActivating: false
  });
  const [viewSKUser, setViewSKUser] = useState<IHFUserGet | null>(null);
  const [deviceMapping, setDeviceMapping] = useState<IDeviceMappingModal | null>(null);
  const [deviceMappingLoading, setDeviceMappingLoading] = useState<boolean>(false);

  const { pathname } = useLocation();
  const currentModule: ModuleNames = pathname.split('/')[1];

  const [allRoles, setAllRoles] = useState([] as IRoles[]);

  // State management for user activation/deactivation
  const [openConfirmationModal, setOpenConfirmationModal] = useState<{
    isOpen: boolean;
    isActivating: boolean;
    userData: any;
    roleId?: number;
    title?: string;
    message?: string;
    cancelText?: string;
    submitText?: string;
    customButtonLabel?: string;
    handleCustomButton?: () => void;
    onConfirm?: () => void;
    onCancel?: () => void;
    WarningMessage?: string;
    syncDate?: string | null;
  }>({ isOpen: false, isActivating: false, userData: {} });
  const {
    appTypes,
    userList: {
      filters: { available: showFilters },
      activeToogle: { available: activeToggleAvailable },
      passwordPreference: { available: showPasswordPreference }
    },
    healthFacility: { s: healthFacilitySname, p: healthFacilityPname },
    district: { s: districtSName },
    isCommunity
  } = useAppTypeConfigs();

  // Pages already scoped to a district, chiefdom or facility don't need it; the story only defines
  // district-filter behaviour for these roles - showing it to e.g. CHIEFDOM_ADMIN would both offer a
  // meaningless "every district in the country" dropdown and, once a district is selected, drop that
  // admin's tenant scoping on the backend (non-community path).
  // UHIS-3797: users on permission keys see the district filter with USER_VIEW (options come from the scoped
  // tagged-districts API).
  const showDistrictFilter =
    !districtId && !chiefdomId && !healthFacilityId && can(PERMISSION_KEYS.USER_VIEW, SU_SA_AM_DM_HO.includes(role));
  // UHIS-3797: adding, editing, changing passwords and (de)activating users need USER_EDIT for users on
  // permission keys; others keep today's behaviour.
  const canEditUsers = can(PERMISSION_KEYS.USER_EDIT, true);
  const showActiveToggle = activeToggleAvailable && canEditUsers;

  /**
   * useCallback hook to refresh the user list.
   */
  const refreshHFUserList = useCallback(() => {
    return dispatch(
      fetchHFUserListRequest({
        countryId: String(countryIdValue),
        skip: (listParams.page - APPCONSTANTS.INITIAL_PAGE) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        searchTerm: listParams.searchTerm,
        roleNames: selectedRole || [],
        isSiteUsers: true,
        isFacilityUsersOnly: healthFacilityId || districtId || chiefdomId ? true : false,
        ...(GEO_SCOPED_ROLES.has(role) ? { includesDisabled: true } : {}),
        tenantBased: role === HEALTH_FACILITY_ADMIN,
        tenantId,
        tenantIds: role === HEALTH_FACILITY_ADMIN || role === CHIEFDOM_ADMIN ? [tenantId] : selectedFacility || [],
        districtIds: selectedDistrictIds,
        failureCb: (e: Error) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USERS_LIST_FETCH_ERROR));
          // A 403 here means the current filter scope is no longer the caller's to query (e.g. their
          // assignment changed mid-session) - clear the stale selections and reload the eligible
          // districts instead of leaving invalid chips the user can't recover from without a page
          // refresh. The facility selection goes too: it was only ever picked from a list scoped to
          // those districts, so keeping it applied would silently filter the reloaded list by a
          // facility the caller can no longer reach. Both setters keep the identity of an already
          // empty selection, and the two updates batch into a single refetch.
          const hasFilterSelection = Boolean(selectedDistrictIds.length || selectedFacility?.length);
          if (e instanceof ApiError && e.statusCode === 403 && hasFilterSelection) {
            setSelectedDistrictIds((prev) => (prev.length ? [] : prev));
            setSelectedFacility((prev) => (prev?.length ? [] : prev));
            setDistrictsReloadKey((key) => key + 1);
          }
        }
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dispatch,
    countryIdValue,
    listParams.page,
    listParams.rowsPerPage,
    listParams.searchTerm,
    selectedRole,
    tenantId,
    selectedFacility,
    selectedDistrictIds
  ]);

  /**
   * useEffect for refrech the list whenever filter gets changed
   */
  useEffect(() => {
    refreshHFUserList();
    return () => {
      dispatch(clearSupervisorList());
      dispatch(clearVillageHFList());
    };
  }, [dispatch, refreshHFUserList, selectedFacility, selectedRole]);

  /**
   * useEffect for fetch roles whenever countryId or rolesGrouped gets changed
   */
  useEffect(() => {
    if (!rolesGrouped?.hasOwnProperty('SPICE') && showFilters) {
      dispatch(
        fetchUserRolesAction({
          countryId: countryIdValue,
          failureCb: (_) => toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.USER_ROLES_FETCH_ERROR)
        })
      );
    }
  }, [countryIdValue, dispatch, rolesGrouped, showFilters]);

  useEffect(() => {
    dispatch(fetchSSPrefixRequest());
  }, [dispatch]);

  /**
   * Loads the districts tagged to the logged-in user for the district filter.
   * Clears any existing selection whenever the eligible set (re)loads or the filter hides, so a
   * stale chip can't linger with no visible way to clear it (e.g. after showFilters toggles, or a
   * forced reload from a 403).
   */
  useEffect(() => {
    // Keep the identity stable when nothing is selected - a fresh [] would invalidate the user-list
    // and facility-list callbacks and trigger a redundant round of fetches.
    setSelectedDistrictIds((prev) => (prev.length ? [] : prev));
    if (!showFilters || !showDistrictFilter) {
      return;
    }
    let ignore = false;
    fetchTaggedDistricts()
      .then(({ data }: { data: ITaggedDistrictsResponse }) => {
        if (!ignore) {
          setDistrictList(data?.entityList ?? data?.entity ?? []);
        }
      })
      .catch((e) => {
        if (!ignore) {
          toastCenter.error(
            ...getErrorToastArgs(
              e,
              APPCONSTANTS.OOPS,
              formatUserToastMsg(APPCONSTANTS.DISTRICT_FETCH_ERROR, districtSName)
            )
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, [showFilters, showDistrictFilter, districtSName, districtsReloadKey]);

  /**
   * Deletes a user from the health facility
   * @param {number} id - User id to delete
   * @param {any[]} organizations - User organizations
   */
  const deleteUser = useCallback(
    (id: number, organizations: any[]) => {
      dispatch(
        deleteHFUserRequest({
          data: {
            id,
            appTypes,
            countryId: countryIdValue,
            tenantIds: organizations.map((s) => Number(s.id))
          },
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.USER_DELETE_SUCCESS);
            refreshHFUserList();
          },
          failureCb: (e) => {
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DELETE_FAIL));
          }
        })
      );
    },
    [appTypes, countryIdValue, dispatch, refreshHFUserList]
  );

  /**
   * Handler function for user delete
   *
   * Shasthya Shebikas assigned to a SHASTIYA_KORMI are cascade-deleted by the backend as part of
   * this same request (admin-service /healthfacility/user-remove -> user-service
   * deleteOrganizationUser -> admin-service /shasthya-shebika/remove-by-shasthya-kormi-id), so the
   * SS are not deleted separately here: a client-side two-step delete leaves the SS gone but the
   * user intact whenever the second call fails.
   *
   * @param {object} data
   * @param {number} data.id - User id for user to delete
   * @param {any[]} data.organizations - user organization for user to delete
   */
  const handleUserDelete = useCallback(
    ({ data: { id, organizations = [] } }: { data: { id: number; organizations: any[] } }) => {
      deleteUser(id, organizations);
    },
    [deleteUser]
  );

  /**
   * Handler to open user edit modal
   * @param value
   */
  const openEditModal = (value: any) => {
    const userId = value?.id == null ? null : String(value.id);
    const { roles = [] }: { roles: any[] } = value;
    const hasShastiyaKormiRole = roles.some((userRole) => userRole.name?.toUpperCase() === shastiyaKormiRole);
    dispatch(
      fetchUserDetailRequest({
        id: Number(value?.id),
        successCb: (user: any) => {
          // Labels the SK's current Program Organizer and the PO's current team for the selects.
          // The team arrives already scoped to open mappings, so an SK whose mapping was closed
          // does not reappear pre-selected on the next edit.
          const postData = withProgramOrganizerLabels(user);
          userForEdit.current = { users: [{ ...postData }] };
          if (hasShastiyaKormiRole && userId) {
            // fetchUserDetailRequest already returns this user's (active-only) Shasthya
            // Shebikas, so seed the store from it directly instead of firing a second request.
            dispatch(fetchShasthyaShebikaByKormiIdSuccess({ [userId]: user?.shasthyaShebikas || [] }));
          }
          setIsOpenUserModal({ isOpen: true, isEdit: true });
        },
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DETAIL_FETCH_FAIL));
        }
      })
    );
  };

  /**
   * Handler to open the read-only view modal for an SK user.
   * Fetches the full user detail (villages, branches, supervisor) and the
   * SS users assigned to the SK before opening the modal.
   * @param value
   */
  const openViewModal = (value: any) => {
    const userId = value?.id == null ? null : String(value.id);
    dispatch(
      fetchUserDetailRequest({
        id: Number(value?.id),
        successCb: (user: any) => {
          if (userId) {
            dispatch(
              fetchShasthyaShebikaByKormiIdRequest({
                shasthyaKormiIds: [userId],
                includeDeleted: true,
                failureCb: (e) => {
                  toastCenter.error(
                    ...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.SHASTIYA_SHEBIKA_FETCH_FAIL)
                  );
                }
              })
            );
          }
          // Load the full sub-village list of the SK's unions for the coverage section
          const villageIds = (user?.villages || [])
            .map((village: any) => Number(village?.id ?? village))
            .filter((id: number) => !Number.isNaN(id));
          dispatch(fetchSubVillagesSuccess([]));
          if (villageIds.length) {
            dispatch(
              fetchSubVillagesRequest({
                villageIds,
                failureCb: (e) => {
                  toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.SUBVILLAGES_FETCH_FAIL));
                }
              })
            );
          }
          setViewSKUser(user);
        },
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DETAIL_FETCH_FAIL));
        }
      })
    );
  };

  /**
   * Handler for view modal close.
   * Clears shared sub-villages so the next edit form does not briefly reuse
   * the previous SK's coverage list.
   */
  const handleViewModalClose = () => {
    setViewSKUser(null);
    dispatch(fetchSubVillagesSuccess([]));
  };

  /**
   * Handler for mobile device icon click.
   * Fetches the device the user is registered on and opens the device modal; a 404 means
   * the user has no active device.
   * @param value - row data of the user
   */
  const openDeviceMappingModal = (value: any) => {
    const userId = Number(value?.id);
    setDeviceMappingLoading(true);
    fetchUserDeviceMapping(userId)
      .then(({ data }: { data: { entity?: IUserDeviceDetails } }) => {
        if (data?.entity) {
          setDeviceMapping({ userId, device: data.entity });
        } else {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_DETAILS_NOT_FOUND);
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.statusCode === 404) {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_DETAILS_NOT_FOUND);
        } else {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_DETAILS_FETCH_FAIL));
        }
      })
      .finally(() => setDeviceMappingLoading(false));
  };

  /**
   * Handler for the delete device mapping button in the device modal
   */
  const handleDeleteDeviceMapping = () => {
    if (!deviceMapping) {
      return;
    }
    setDeviceMappingLoading(true);
    deleteUserDeviceMapping(deviceMapping.userId)
      .then(() => {
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.DEVICE_MAPPING_DELETE_SUCCESS);
        setDeviceMapping(null);
      })
      .catch((e) => {
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_MAPPING_DELETE_FAIL));
      })
      .finally(() => setDeviceMappingLoading(false));
  };

  /**
   * Handler for add user button click
   */
  const handleAddUserClick = () => {
    userForEdit.current = { users: [] as IHFUserGet[] };
    setIsOpenUserModal({ isOpen: true, isEdit: false });
    dispatch(clearBranchesByUnion());
  };

  /**
   * Handler for modal cancel
   */
  const handleCancelClick = () => {
    setIsOpenUserModal({ isOpen: false, isEdit: true });
    setIsOpenCHWUserModal({ isOpen: false, isEdit: false, isActivating: false });
    userForEdit.current = { users: [] as IHFUserGet[] };
    fetchList(); // get list of HF for filter dropdown, while closing the modal
  };

  const confirmationUserId = openConfirmationModal.userData.id;

  const handlePeerSupervisorModalCancel = useCallback(() => {
    setIsOpenPeerSupervisorModal({ isOpen: false, isEdit: false });
  }, []);

  /**
   * Handler function for success callback for add user and edit user.
   * On create, response.entity contains the created user (including id).
   */
  const siteUserSuccess = useCallback(
    (_response?: { entity?: { id: number }; message?: string; status?: boolean }) => {
      const successMessage = isOpenUserModal.isEdit
        ? APPCONSTANTS.USER_DETAILS_UPDATE_SUCCESS
        : APPCONSTANTS.USER_DETAILS_CREATE_SUCCESS;

      if (!confirmationUserId) {
        toastCenter.success(APPCONSTANTS.SUCCESS, successMessage);
      }
      refreshHFUserList();
      setIsOpenUserModal({ isOpen: false, isEdit: isOpenUserModal.isEdit });
      setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
      setIsOpenPeerSupervisorModal({ isOpen: false, isEdit: false });
      setIsOpenCHWListModal({ isOpen: false });
      handlePeerSupervisorModalCancel();
    },
    [confirmationUserId, dispatch, handlePeerSupervisorModalCancel, isOpenUserModal.isEdit, refreshHFUserList]
  );

  /**
   * Handler function for success callback for add user and edit user
   */
  const siteActivateUserSuccess = useCallback(() => {
    const successMessage = 'User Reassigned Successfully';

    if (!confirmationUserId) {
      toastCenter.success(APPCONSTANTS.SUCCESS, successMessage);
    }
    refreshHFUserList();
    setIsOpenUserModal({ isOpen: false, isEdit: isOpenUserModal.isEdit });
    setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
    setIsOpenPeerSupervisorModal({ isOpen: false, isEdit: false });
    setIsOpenCHWListModal({ isOpen: false });
    handlePeerSupervisorModalCancel();
  }, [confirmationUserId, handlePeerSupervisorModalCancel, isOpenUserModal.isEdit, refreshHFUserList]);

  /**
   * Common submit handler for user add and edit
   * @param {IHFUserPost} data - API Payload data
   * @param {any} actionFn - redux action function
   * @param {any} successCB - callback for api success
   * @param {any} failureCB - callback for api failure
   */
  const onSubmitHandler = useCallback(
    (data: IHFUserPost, actionFn: any, successCB: (data: any) => void, failureCB: (error: any) => void) => {
      dispatch(actionFn({ data, successCb: successCB, failureCb: failureCB }));
    },
    [dispatch]
  );

  const peerSupervisorList = useSelector(peerSupervisorListSelector);

  const fetchSupervisorList = useCallback(
    (tenantIds: number[], index: number) => {
      const uniqueTenantIds = tenantIds.reduce(
        (unique: number[], id) => (unique.includes(id) ? unique : [...unique, id]),
        []
      );
      dispatch(
        fetchPeerSupervisorListRequest({
          tenantIds: uniqueTenantIds,
          appTypes: appTypes || [''],
          successCb: ({ list }: { list: IPeerSupervisor[] }) => {
            setPeerSupervisors(list);
          }
        })
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [appTypes, dispatch, peerSupervisors]
  );

  const handleSync = (user: any) => {
    const payload = {
      data: {
        userId: user.id
      },
      successCb: (syncData: { lastSyncDate: string }) => {
        handleActivateClick(user, [], syncData?.lastSyncDate);
      },
      failureCb: (error: Error) => {
        toastCenter.error(...getErrorToastArgs(error, APPCONSTANTS.ERROR, 'Failed to sync data'));
      }
    };

    dispatch(offlineSyncRequest(payload as any));
  };

  /**
   * Submits the user form. Reached directly, or through handleEditSubmit's confirmation when a
   * union change is about to unmap Shastiya Kormis.
   */
  const submitUserForm = useCallback(
    ({ users, ssUsers }: { users: IHFUserGet[]; ssUsers?: any[] }) => {
      const userObj = getUserPayload({
        userFormData: users,
        countryId: countryIdValue,
        tenantId: tenantId && healthFacilityId ? tenantId : undefined,
        spiceRolesGroup: rolesGrouped?.SPICE,
        appTypes
      });
      const ssUsersPayload = getSSUsersPayload(ssUsers ?? [], users[0]?.role);
      const data: IHFUserPost = {
        ...userObj[0],
        ...(hasShastiyaKormiRole(users[0]?.role) ? { shasthyaShebikas: ssUsersPayload } : {})
      };

      // If we're assigning a peer supervisor
      if (openConfirmationModal.userData.id && openConfirmationModal.roleId) {
        const payload: any = {
          ...data,
          deactivateUserId: openConfirmationModal.userData.id,
          roleIds: [getPeerSupervisorRoleId(openConfirmationModal.userData) || 0],
          tenantId: openConfirmationModal.userData.tenantId
        };
        onSubmitHandler(payload, reassignCHWRequest, siteActivateUserSuccess, (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.HEALTH_FACILITY_USER_UPDATE_ERROR));
        });
      } else {
        // Regular user update/create
        onSubmitHandler(
          { ...data },
          isOpenUserModal.isEdit || data.id ? updateHFUserRequest : createHFUserRequest,
          siteUserSuccess,
          (e) => {
            toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                isOpenUserModal.isEdit || data.id
                  ? APPCONSTANTS.HEALTH_FACILITY_USER_UPDATE_ERROR
                  : APPCONSTANTS.HEALTH_FACILITY_USER_CREATE_ERROR
              )
            );
          }
        );
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      countryIdValue,
      tenantId,
      healthFacilityId,
      rolesGrouped?.SPICE,
      appTypes,
      openConfirmationModal.userData,
      openConfirmationModal.roleId,
      onSubmitHandler,
      isOpenUserModal.isEdit,
      siteUserSuccess
    ]
  );

  /**
   * Form submit handler.
   *
   * Narrowing a Program Organizer's unions unmaps any Shastiya Kormi left with no union in
   * common, and nothing reopens a closed mapping afterwards - reactivation deliberately does
   * not - so an unnoticed unmap cannot be undone from the UI. This confirmation is what stands
   * between that rule and silent data loss.
   *
   * The names come from the hidden field the picker's prune fills in, not from a diff computed
   * here: by the time Save is pressed the pruning has already run and the dropped entries are
   * no longer in the selection to be diffed against anything.
   *
   * Only SKs removed as a side effect of a union change appear here. One the admin deselected
   * by hand is a deliberate act and needs no confirmation.
   */
  const handleEditSubmit = useCallback(
    (values: { users: IHFUserGet[]; ssUsers?: any[] }) => {
      const unmapped: Array<{ id: number; name?: string; firstName?: string; lastName?: string }> =
        (values?.users as any)?.[0]?.unmappedShasthyaKormis || [];
      if (!unmapped.length) {
        submitUserForm(values);
        return;
      }
      setUnmapConfirmation({
        isOpen: true,
        names: unmapped.map((sk) => sk.name || `${sk.firstName || ''} ${sk.lastName || ''}`.trim()),
        proceed: () => {
          setUnmapConfirmation({ isOpen: false, names: [] });
          submitUserForm(values);
        }
      });
    },
    [submitUserForm]
  );

  /**
   * Renders the UserForm inside an edit modal
   * @param {any} form - The form API instance used to manage the form's state and submissions.
   */
  const userFormRenderer = (form?: FormApi<any>) => {
    /*
     * Find if the user is report super admin to
     * disable reports role to prevent further edit
     * This is temporary solution, until reports and insights have dedicated screen
     */
    const isReportSuperAdmin = userForEdit.current.users[0]?.roles.some(
      (r: { name: string; suiteAccessName: string }) =>
        r.name === APPCONSTANTS.ALL_ROLES.REPORT_SUPER_ADMIN && r.suiteAccessName === APPCONSTANTS.SUITE_ACCESS.CFR
    );
    return (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={userForEdit.current.users[0] ?? openConfirmationModal.userData}
        disableOptions={true}
        isEdit={isOpenUserModal.isEdit || isOpenCHWUserModal.isEdit}
        countryId={countryIdValue}
        enableAutoPopulate={true}
        hfTenantId={Number(tenantId)}
        isSiteUser={true}
        appTypes={appTypes}
        userFormParams={{
          isReportSuperAdmin
        }}
        isActivating={openConfirmationModal.isActivating || isOpenCHWUserModal.isActivating}
      />
    );
  };

  const CHWListFormRenderer = () => {
    const filteredPeerSupervisorList =
      peerSupervisorList.list?.filter((supervisor) => supervisor.id !== openConfirmationModal.userData.id) || [];
    return (
      <CustomTable
        columnsDef={chwColumnDef}
        rowData={chwList}
        isEdit={false}
        isDelete={false}
        isAssignSupervisor={true}
        peerSupervisorList={filteredPeerSupervisorList || []}
      />
    );
  };
  // State management for change password
  const [openModal, setOpenModal] = useState({ isOpen: false, userData: {} as IHFUserGet });
  const [submitEnabled, setSubmitEnabled] = useState(false);

  /**
   * Handler function for close modal
   */
  const onModalCancel = () => {
    setOpenModal({ isOpen: false, userData: {} as IHFUserGet });
    setSelectedOption('');
    setSubmitEnabled(false);
  };

  /**
   * Handler function for change password button click
   * @param {IHFUserGet} userData - user data values
   */
  const handleChangePassword = (userData: IHFUserGet) => {
    setOpenModal({ isOpen: true, userData });
  };

  /**
   * Password change form UI Component
   */
  const userPasswordChangeUI = () => {
    return (
      <>
        {showPasswordPreference && (
          <div className='col-12'>
            <Field
              name='userPreference.passwordChange'
              render={(props) => (
                <Radio
                  {...props}
                  isRadioSquare={true}
                  fieldLabel='Select Action'
                  errorLabel='option'
                  options={APPCONSTANTS.PASSWORD_OPTIONS}
                  onChange={(value: string) => {
                    props.input.onChange(value);
                    setSelectedOption(value);
                    if (value === SEND_EMAIL) {
                      setSubmitEnabled(true);
                    }
                  }}
                />
              )}
            />
          </div>
        )}
        <div
          className={`password-fields-wrapper ${
            selectedOption === CHANGE_PASSWORD || !showPasswordPreference ? 'show' : ''
          }`}
        >
          <ResetPasswordFields
            email={openModal.userData.username}
            setSubmitEnabled={setSubmitEnabled}
            adminPasswordChange={false}
          />
        </div>
        <div className={`email-message ${selectedOption === SEND_EMAIL ? 'show' : ''}`}>
          A password reset link will be sent to this email:{' '}
          <span className='email-address'>{openModal.userData.username}</span>
        </div>
      </>
    );
  };

  /**
   * Handles the submission of password reset/change form
   * This function manages two scenarios:
   * 1. Change Password: Directly changes the user's password
   * 2. Send Email: Sends a password reset link to user's email
   *
   * @param {Object} formValues - The values from the form submission
   * @param {Object} formValues.userPreference - User preferences object
   * @param {string} formValues.userPreference.passwordChange - Selected option ('Change Password' or 'Send Email')
   * @param {string} [formValues.newPassword] - New password (required only for Change Password option)
   *
   */
  const handleResetPasswordSubmit = (formValues: {
    userPreference: { passwordChange: string };
    newPassword?: string;
  }) => {
    setChangePasswordLoading(true);

    if (formValues?.userPreference?.passwordChange === CHANGE_PASSWORD || !showPasswordPreference) {
      if (!formValues.newPassword) {
        setChangePasswordLoading(false);
        return;
      }
      const password = generatePassword(formValues.newPassword);
      dispatch(
        changePassword({
          userId: Number(openModal.userData?.id),
          password,
          successCB: () => {
            setChangePasswordLoading(false);
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.PASSWORD_CHANGE_SUCCESS);
            onModalCancel();
          },
          failureCb: (e) => {
            setChangePasswordLoading(false);
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.PASSWORD_CHANGE_FAILED));
          }
        })
      );
    } else if (formValues?.userPreference?.passwordChange === SEND_EMAIL) {
      dispatch(
        forgotPasswordRequest({
          email: openModal.userData.username,
          successCB: () => {
            setChangePasswordLoading(false);
            onModalCancel();
          }
        })
      );
    }
  };

  /**
   * Function to fetch list
   */
  const fetchList = useCallback(() => {
    if (showFilters) {
      // Claim this request as the newest one. Responses are matched against it below so an earlier,
      // slower response can't clobber the options (or prune the selection) for the current districts.
      facilityRequestIdRef.current += 1;
      const requestId = facilityRequestIdRef.current;
      dispatch(
        fetchHFListRequest({
          countryId: countryIdValue,
          skip: (listParams.page - APPCONSTANTS.INITIAL_PAGE) * listParams.rowsPerPage,
          limit: null,
          userBased: !isSuperUser,
          tenantIds: [],
          // An empty list means "no district filter", so the dropdown falls back to every facility
          // the caller can see.
          districtIds: selectedDistrictIds,
          successCb: ({ healthFacilityList: facilities }: { healthFacilityList: IHealthFacility[] }) => {
            // A response for a superseded request describes districts the user has already moved on
            // from - showing its facilities (or pruning the selection against them) would silently
            // drop valid picks, so it is ignored entirely.
            if (requestId !== facilityRequestIdRef.current) {
              return;
            }
            const options = facilities || [];
            setFacilityOptions(options);
            // The facility list has just been re-scoped (e.g. to a newly selected district), so
            // validate the current selection against it: facilities that are still offered stay
            // selected, and only the ones that dropped out of the list are removed. Keeping the
            // valid ones saves the user from re-picking them after every district change.
            // In the common case the district handler has already pruned the selection from the
            // options it had, so this is a no-op safety net (e.g. for a list that changed without a
            // district change, or options that carried no district to judge by).
            const availableTenantIds = new Set(options.map((hf) => String(hf.tenantId)));
            setSelectedFacility((prev) => {
              if (!prev?.length) {
                return prev;
              }
              const stillValid = prev.filter((hfTenantId) => availableTenantIds.has(String(hfTenantId)));
              // Keep the identity stable when nothing was dropped, so the user list isn't re-fetched
              // for an unchanged filter.
              return stillValid.length === prev.length ? prev : stillValid;
            });
          },
          failureCb: (e: Error) => {
            toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.ERROR,
                formatUserToastMsg(APPCONSTANTS.HEALTH_FACILITY_LIST_FETCH_ERROR, healthFacilityPname)
              )
            );
          }
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, isSuperUser, countryIdValue, showFilters, selectedDistrictIds]);

  /**
   * useEffect to invoke fetchList on mount and whenever the district selection changes, so the
   * facility dropdown only ever offers facilities inside the selected district(s).
   */
  useEffect(() => {
    fetchList();
  }, [fetchList]);

  /**
   * Drops the cached facility list on unmount only - clearing it between district re-fetches would
   * blank the dropdown mid-flight.
   */
  useEffect(
    () => () => {
      dispatch(clearHFList());
    },
    [dispatch]
  );

  /**
   * Drops the facilities that the newly selected district(s) can no longer contain, using the
   * facility options already in hand. Doing this in the same update as the district change keeps a
   * district change to a single admin-users request: without it the selection would only be trimmed
   * once the re-fetched facility list arrived, firing a second request with a stale facility filter
   * in between (and leaving the order of the two responses to decide which page is shown).
   *
   * Only selections that can be *proven* invalid are removed. A facility that isn't among the known
   * options, or whose option carries no district, is left untouched for the re-fetch's successCb to
   * judge against the authoritative list.
   *
   * @param {number[]} districtIds - The district ids that are now selected ([] means "no filter").
   * @returns {void}
   */
  const pruneFacilitiesForDistricts = (districtIds: number[]) => {
    setSelectedFacility((prev) => {
      // No selection to trim, or no district filter at all - every facility stays valid.
      if (!prev?.length || !districtIds.length || !facilityOptions.length) {
        return prev;
      }
      const districtIdsInScope = new Set(districtIds.map(String));
      const optionsByTenantId = new Map(facilityOptions.map((hf) => [String(hf.tenantId), hf]));
      const stillValid = prev.filter((hfTenantId) => {
        const option = optionsByTenantId.get(String(hfTenantId));
        const facilityDistrictId = option?.district?.id;
        if (facilityDistrictId === undefined || facilityDistrictId === null) {
          return true;
        }
        return districtIdsInScope.has(String(facilityDistrictId));
      });
      // Keep the identity stable when nothing was dropped, so the user list isn't re-fetched for an
      // unchanged filter.
      return stillValid.length === prev.length ? prev : stillValid;
    });
  };

  /**
   * Icon Handler for edit, password reset and delete
   * Don't show icons if user has admin roles in it
   * Don't show icon for logged in user
   */
  const handleIconHandler = ({ username, active }: { username: string; active: boolean }) =>
    username === email || (isCommunity && !active);

  /**
   * Calls Hook to get SPICE, REPORTS and INSIGHTS user roles based on certain conditions for filter dropdown
   */
  const { getRoleOptions } = useRoleOptions({
    isHF: false,
    isHFCreate: false,
    isEdit: false,
    isSiteUser: true,
    forFilter: true,
    appTypes,
    allRoles: rolesGrouped,
    currentModule,
    roleOptionsFn: ({ spiceRoleOptions, reportRoleOptions: newReportRoles, insightRoleOptions }) => {
      const allNewRoles = [...spiceRoleOptions, ...newReportRoles, ...insightRoleOptions].sort((a: any, b: any) =>
        a.displayName > b.displayName ? 1 : -1
      );
      setAllRoles(allNewRoles);
    }
  });

  useEffect(() => {
    if (!allRoles.length) {
      getRoleOptions();
    }
  }, [getRoleOptions, allRoles]);

  const getParentOrganizationId = (user: { tenantId: number; organizations: any[] }): number => {
    const matchedOrganization = user.organizations.find((org: any) => org.id === user.tenantId);
    return matchedOrganization?.parentOrganizationId;
  };

  const PEER_SUPERVISOR_ROLE_NAME = 'PEER_SUPERVISOR';

  const getPeerSupervisorRoleId = (userData: any): number | undefined => {
    const peerSupervisorRole = userData.roles?.find(
      (userDataRole: { name: string }) => userDataRole.name === PEER_SUPERVISOR_ROLE_NAME
    );
    return peerSupervisorRole?.id;
  };

  const getCHWList = useCallback(
    (userData: any) => {
      dispatch(
        fetchCHWListRequest({
          limit: 10,
          skip: 0,
          userId: userData.id,
          successCb: (CHWData: any) => {
            handleActivateClick(userData, CHWData.entityList, null);
          }
        })
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dispatch]
  );

  const handleActivateToggle = (data: any) => {
    const isCHW = data?.roles?.some((ischwRole: { name: string }) => ischwRole.name === 'CHW');
    const isPeerSupervisor = getPeerSupervisorRoleId(data);
    const isDeactivatingPeerSupervisor = data.active && isPeerSupervisor;
    const isChwActivate = isCHW && !data.active;
    if (isCHW && data.active) {
      handleSync(data);
    } else if (isChwActivate || isDeactivatingPeerSupervisor) {
      getCHWList(data);
    } else {
      handleActivateClick(data, [], null);
    }
  };

  const activeCHWList = (data: any) => {
    dispatch(
      updateUserStatus({
        ...data.users[0],
        id: data.users[0].id,
        tenantId: data.users[0].tenantId,
        isActive: true,
        countryId: countryIdValue,
        villageIds: data?.users[0]?.villages?.map((village: any) => village.id),
        peerSupervisorId: data?.users[0]?.supervisor?.id,
        appTypes,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.USER_ACTIVATED);
          setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
          handleCancelClick();
          refreshHFUserList();
        },
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.USER_STATUS_UPDATE_FAILED));
        }
      })
    );
  };
  /**
   * Handles user activation/deactivation with special handling for Peer Supervisors
   *
   * @param {Object} data - User data with activation status and role information
   * @param {number} data.id - User ID
   * @param {boolean} data.isActive - Current activation status (true for active)
   * @param {number} data.tenantId - Tenant ID
   * @param {Array<{name: string}>} data.roles - Array of user roles
   *
   * Special behavior:
   * - For Peer Supervisors being deactivated: Shows reassignment warning
   * - For regular users: Shows standard activation/deactivation confirmation
   */
  const handleActivateClick = useCallback(
    (
      data: {
        id: number;
        active: boolean;
        tenantId: number;
        roles: [{ name: string; id: number }];
        organizations: any[];
      },
      CHWData: any,
      lastSyncDate: string | null
    ) => {
      const isCHW = data.roles.some((ischwRole: { name: string }) => ischwRole.name === 'CHW');
      const isChwActivate = isCHW && !data.active;
      const peerSupervisorRoleId = getPeerSupervisorRoleId(data);
      const isPeerSupervisor = Boolean(peerSupervisorRoleId); // will be true if role ID is found

      const isDeactivatingPeerSupervisor = data.active && isPeerSupervisor && CHWData.length;
      const isDeactivatingProgramOrganizer =
        data.active && data.roles.some((role: { name: string }) => role.name === poRole);
      const MESSAGES = {
        PEER_SUPERVISOR_DEACTIVATION: APPCONSTANTS.PEER_SUPERVISOR_DEACTIVATION,
        STANDARD_CONFIRMATION: (willActivate: boolean) =>
          `Are you sure you want to ${willActivate ? 'deactivate' : 'activate'} this user?`,
        OFFLINE_SYNC_MESSAGE: `Are you sure you want to deactivate this user?`
      };

      const BUTTON_TEXT = {
        PEER_SUPERVISOR: {
          cancel: '',
          submit: 'Reassign',
          customButtonLabel: 'Add Peer Supervisor',
          handleCustomButton: () => {
            setIsOpenPeerSupervisorModal({ isOpen: true, isEdit: false });
          }
        },
        STANDARD: {
          cancel: 'Cancel',
          submit: 'Yes'
        }
      };
      const deactivationMessage =
        isCHW && data.active
          ? MESSAGES.OFFLINE_SYNC_MESSAGE
          : isDeactivatingPeerSupervisor
            ? MESSAGES.PEER_SUPERVISOR_DEACTIVATION
            : MESSAGES.STANDARD_CONFIRMATION(data.active);

      const { cancel: cancelText, submit: submitText } = isDeactivatingPeerSupervisor
        ? BUTTON_TEXT.PEER_SUPERVISOR
        : BUTTON_TEXT.STANDARD;
      // Deactivating a Program Organizer closes every mapping it holds, and reactivating it
      // later brings back an empty team rather than the old one. The admin is told how many
      // people that affects before they confirm, because afterwards there is no way back.
      if (isDeactivatingProgramOrganizer && !isDeactivatingPeerSupervisor) {
        dispatch(
          fetchUserDetailRequest({
            id: Number(data.id),
            successCb: (poUser: any) => {
              const teamSize = (poUser?.shasthyaKormis || []).length;
              setOpenConfirmationModal({
                isOpen: true,
                isActivating: false,
                userData: data,
                title: 'Deactivate User',
                cancelText: BUTTON_TEXT.STANDARD.cancel,
                submitText: BUTTON_TEXT.STANDARD.submit,
                message: teamSize
                  ? `Deactivating this Program Organizer will unassign ${teamSize} Shastiya Kormi${
                      teamSize === 1 ? '' : 's'
                    }. They will not be reassigned if this user is activated again. Are you sure you want to continue?`
                  : MESSAGES.STANDARD_CONFIRMATION(true),
                onConfirm: () => {
                  dispatch(
                    updateUserStatus({
                      id: data.id,
                      isActive: false,
                      tenantId: data.tenantId,
                      countryId: countryIdValue,
                      appTypes,
                      successCb: () => {
                        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.USER_DEACTIVATED);
                        userForEdit.current = { users: [] };
                        setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
                        refreshHFUserList();
                      },
                      failureCb: (e: Error) => {
                        toastCenter.error(
                          ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.USER_STATUS_UPDATE_FAILED)
                        );
                      }
                    })
                  );
                }
              });
            },
            failureCb: (e: Error) => {
              toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DETAIL_FETCH_FAIL));
            }
          })
        );
        return;
      }
      setOpenConfirmationModal({
        isOpen: true,
        isActivating: !data.active,
        userData: data,
        roleId: getPeerSupervisorRoleId(data),
        title: `${data.active ? 'Deactivate' : 'Activate'} User`,
        cancelText,
        submitText,
        customButtonLabel: isDeactivatingPeerSupervisor ? BUTTON_TEXT.PEER_SUPERVISOR.customButtonLabel : '',
        handleCustomButton: BUTTON_TEXT.PEER_SUPERVISOR.handleCustomButton,
        message: deactivationMessage,
        WarningMessage: isCHW && data.active ? deactivationMessage : '',
        syncDate: lastSyncDate,
        onConfirm: () => {
          if (isDeactivatingPeerSupervisor) {
            handleReassignClick(data);
            if (!peerSupervisorList.list.length) {
              const parentOrganizationId: number = getParentOrganizationId(data);
              fetchSupervisorList([parentOrganizationId], 0);
            }
            // setOpenConfirmationModal({ isOpen: false, userData: data });
          } else if (isChwActivate) {
            dispatch(
              fetchUserDetailRequest({
                id: Number(data.id),
                successCb: (user: any) => {
                  setOpenConfirmationModal({
                    isOpen: false,
                    isActivating: false,
                    userData: { ...data, villages: user?.villages }
                  });
                  setIsOpenCHWUserModal({ isOpen: true, isEdit: true, isActivating: true });
                },
                failureCb: (e) => {
                  toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DETAIL_FETCH_FAIL));
                }
              })
            );
          } else {
            dispatch(
              updateUserStatus({
                id: data.id,
                isActive: !data.active,
                tenantId: data.tenantId,
                countryId: countryIdValue,
                appTypes,
                successCb: () => {
                  toastCenter.success(
                    APPCONSTANTS.SUCCESS,
                    !data.active ? APPCONSTANTS.USER_ACTIVATED : APPCONSTANTS.USER_DEACTIVATED
                  );
                  userForEdit.current = { users: [] };
                  setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
                  refreshHFUserList();
                },
                failureCb: (e) => {
                  toastCenter.error(
                    ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.USER_STATUS_UPDATE_FAILED)
                  );
                }
              })
            );
          }
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dispatch, refreshHFUserList, getCHWList]
  );

  // Add peer supervisor form renderer
  const peerSupervisorFormRenderer = (form?: FormApi<any>) => {
    return (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={openConfirmationModal.userData}
        disableOptions={true}
        defaultSelectedRole={APPCONSTANTS.ROLES.PEER_SUPERVISOR}
        isEdit={isOpenPeerSupervisorModal.isEdit}
        countryId={countryIdValue}
        enableAutoPopulate={true}
        hfTenantId={Number(tenantId)}
        isSiteUser={true}
        appTypes={appTypes}
        isPeerSupervisor={true} // Add this prop to UserForm to handle peer supervisor specific fields
      />
    );
  };

  // Handler for reassign button click
  const handleReassignClick = (userData: any) => {
    setIsOpenCHWListModal({
      isOpen: true,
      userData
    });
  };

  // Handler for CHW list modal cancel
  const handleCHWListModalCancel = () => {
    setIsOpenCHWListModal({
      isOpen: false
    });
  };

  const handleReassignSubmit = (formData: any) => {
    /**
     * Transforms form data into the required API payload format
     * @param formData - Object containing peer supervisor assignments
     * @returns Formatted payload for the API
     */
    const constructReassignPayload = () => {
      // Extract assignments from form data
      const reassignUserList = Object.keys(formData)
        .filter((key) => key.startsWith('peersupervisor-'))
        .map((key) => {
          const chwId = key.split('peersupervisor-')[1]; // Extract CHW ID from field name
          const peerSupervisor = formData[key]; // Get selected peer supervisor data

          return {
            chwId: Number(chwId),
            peerSupervisorId: peerSupervisor.id
          };
        });

      return {
        reassignUserList,
        deactivateUserId: openConfirmationModal.userData.id
      };
    };
    // Construct and validate payload
    const payload = constructReassignPayload();
    // Validate if we have any assignments
    if (!payload.reassignUserList.length || chwList.length !== payload.reassignUserList.length) {
      toastCenter.error(APPCONSTANTS.ERROR, 'Please select peer supervisors for All CHWs');
      return;
    }
    // Dispatch reassign action
    dispatch(
      reassignCHWRequest(
        payload,
        () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, 'CHWs Reassigned successfully');
          setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
          setIsOpenCHWListModal({ isOpen: false });
          handlePeerSupervisorModalCancel();
          setIsOpenPeerSupervisorModal({ isOpen: false, isEdit: false });
          refreshHFUserList();
        },
        (error) => {
          toastCenter.error(...getErrorToastArgs(error, APPCONSTANTS.ERROR, 'Failed to reassign CHWs'));
        }
      )
    );
  };

  return (
    <>
      {(hfUserDetailLoading ||
        hfOperationsLoading ||
        changePasswordLoading ||
        deviceMappingLoading ||
        healthFacilityUserListLoading ||
        peerSupervisorLoading) && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel={canEditUsers ? 'Add User' : undefined}
          header='Users'
          isSearch={true}
          onSearch={handleSearch}
          searchPlaceholder={APPCONSTANTS.SEARCH_BY_NAME_EMAIL_PHONE}
          onButtonClick={canEditUsers ? handleAddUserClick : undefined}
          setSelectedRole={(filterRole: any) => {
            setSelectedRole(filterRole);
            handlePage(1);
          }}
          setSelectedFacility={(filterHf: any) => {
            setSelectedFacility(filterHf);
            handlePage(1);
          }}
          isFilter={showFilters}
          onChange={(ids: number[], key: string) => {
            if (key === 'districtIds') {
              // Select all (or manually checking every option, which the Filter component promotes to
              // the same state) is sent as the full id list; treat it as "no filter" instead, which
              // matches full-scope semantics on the backend (includes users with no geo link) and
              // avoids sending every district id as a bind parameter.
              const isEveryDistrictSelected = ids.length > 0 && ids.length === districtList.length;
              const nextDistrictIds = isEveryDistrictSelected ? [] : ids;
              setSelectedDistrictIds(nextDistrictIds);
              // Trim the facility selection in the same update, from the options already loaded:
              // facilities still inside the new district(s) are kept and only the ones that can no
              // longer be reached are dropped. Both state updates are batched into one render, so
              // the district change costs exactly one admin-users request - with the correct
              // facility filter already applied. The facility list is still re-fetched below, but
              // purely to refresh the dropdown's options.
              pruneFacilitiesForDistricts(nextDistrictIds);
              handlePage(1);
            }
          }}
          onFilterData={[
            // Ordered to match how the filters narrow each other: district scopes the facility list,
            // and role applies on top of both.
            {
              id: 1,
              name: districtSName,
              key: 'districtIds',
              placeholder: `Search ${districtSName}`,
              isFacility: false,
              isGeneric: true,
              isSearchable: true,
              data: districtList,
              isShow: showDistrictFilter,
              filterCount: selectedDistrictIds.length,
              // The filter keeps its own copy of what is ticked, so clearing selectedDistrictIds here
              // (the 403 recovery) would leave the old tick and count badge showing. Remounting it
              // whenever the districts are force-reloaded resets that copy to match.
              resetKey: String(districtsReloadKey)
            },
            {
              id: 2,
              name: isCommunity ? 'Facility' : healthFacilitySname,
              placeholder: `Search ${isCommunity ? 'Facility' : healthFacilitySname}`,
              isFacility: true,
              isSearchable: true,
              // Sorted on a copy - the options array is state, and sort() mutates in place.
              data: [...facilityOptions].sort((a: any, b: any) => a.name.localeCompare(b.name)),
              isShow: role !== HEALTH_FACILITY_ADMIN,
              filterCount: selectedFacility?.length,
              // This state is what the request is built from, so handing it to the filter makes it
              // the one source of truth for which facilities read as checked.
              selectedTenantIds: selectedFacility || []
            },
            {
              id: 3,
              name: 'Role',
              isFacility: false,
              isSearchable: false,
              data: [...(allRoles || [])],
              isShow: true,
              filterCount: selectedRole?.length
            }
          ]}
        >
          <CustomTable
            rowData={hfUserList}
            columnsDef={columnDef({ healthFacilityModuleName: healthFacilitySname, isCommunity }).filter(
              (column) => !column.isHideColumn
            )}
            isDelete={isSuperUser}
            isEdit={canEditUsers}
            isView={true}
            onRowView={openViewModal}
            onRowEdit={canEditUsers ? openEditModal : undefined}
            onDeleteClick={handleUserDelete}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            handlePageChange={handlePage}
            count={hfUserCount}
            confirmationTitle={APPCONSTANTS.USER_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.USER_DELETE_TITLE}
            onCustomConfirmed={handleChangePassword}
            CustomIcon={PasswordChangeIcon}
            customTitle='Change Password'
            isCustom={canEditUsers}
            fixedIconPositions={true} // each action keeps its own column, so rows with fewer actions line up
            customIconStyle={{ width: 18 }}
            showActivateHeader={showActiveToggle}
            showActiveToggle={(rowData) => {
              const isCHW = (rowData.roles || []).some((newRole: IRoles) => newRole.name === onlyCHWRoles[0]);
              return showActiveToggle && !isCHW;
            }} // show activate/deactivate toggle only for community
            actionFormatter={{
              hideEditIcon: (rowData: any) => handleIconHandler(rowData),
              hideDeleteIcon: (rowData: any) => handleIconHandler(rowData),
              hideCustomIcon: (rowData: any) => handleIconHandler(rowData),
              hideActiveToggle: (rowData: any) => rowData.username === email,
              hideViewIcon: (rowData: any) =>
                !(rowData.roles || []).some((userRole: IUserRole) => userRole.name?.toUpperCase() === shastiyaKormiRole)
            }}
            onActivateClick={(rowData: any) => handleActivateToggle(rowData)}
            handleCustomIconClicked={handleReassignSubmit}
            extraActionIcons={[
              // Device binding feature flag (UHIS-3443) gates the action for every role.
              ...(appEnv.deviceBindingEnabled && DEVICE_MAPPING_MANAGER_ROLES.has(role)
                ? [
                    {
                      key: 'mobile-device',
                      title: 'Mobile Device',
                      Icon: MobileDeviceIcon,
                      iconStyle: { width: 18 },
                      onClick: openDeviceMappingModal,
                      hideIcon: (rowData: any) =>
                        !(rowData.roles || []).some((userRole: IUserRole) =>
                          mobileDeviceRoles.includes(userRole.name?.toUpperCase())
                        )
                    }
                  ]
                : []),
              // Admin-only, and only where the route has a region to hang off (the user list by region).
              ...(SU_SA.includes(role) && regionId && tenantId
                ? [
                    {
                      key: 'sync-health',
                      title: 'Sync Health',
                      Icon: SyncHealthIcon,
                      iconStyle: { width: 18 },
                      onClick: (rowData: any) =>
                        history.push(
                          generatePath(PROTECTED_ROUTES.syncHealth, { regionId, tenantId, userId: String(rowData.id) })
                        ),
                      hideIcon: (rowData: any) =>
                        !(rowData.roles || []).some((userRole: IUserRole) =>
                          SYNC_HEALTH_ROLES.has(userRole.name?.toUpperCase())
                        )
                    }
                  ]
                : [])
            ]}
          />
        </DetailCard>
        <ModalViewer show={!!viewSKUser} title='View SK User' handleCancel={handleViewModalClose} size='modal-lg'>
          <ViewSKUserDetails user={viewSKUser as IHFUserGet} />
        </ModalViewer>
        <ModalViewer show={!!deviceMapping} title='Mobile Device' handleCancel={() => setDeviceMapping(null)}>
          <ViewDeviceDetails
            device={deviceMapping?.device as IUserDeviceDetails}
            deleteDisabled={deviceMappingLoading}
            onCancel={() => setDeviceMapping(null)}
            onDelete={handleDeleteDeviceMapping}
          />
        </ModalViewer>
        <ModalForm
          show={isOpenUserModal.isOpen}
          title={`${isOpenUserModal.isEdit ? 'Edit' : 'Add'} User`}
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCancelClick}
          handleFormSubmit={handleEditSubmit}
          initialValues={{ users: userForEdit.current }}
          render={userFormRenderer}
          mutators={{ ...arrayMutators }}
        />
        <ModalForm
          show={isOpenCHWUserModal.isOpen}
          title={`CHW Activate`}
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCancelClick}
          handleFormSubmit={activeCHWList}
          render={userFormRenderer}
          mutators={{ ...arrayMutators }}
        />
        <ModalForm
          show={openModal.isOpen}
          title={CHANGE_PASSWORD}
          cancelText={'Cancel'}
          submitText={selectedOption === SEND_EMAIL ? SEND_EMAIL : 'Submit'}
          handleCancel={onModalCancel}
          handleFormSubmit={handleResetPasswordSubmit}
          size={'modal-md'}
          submitDisabled={selectedOption === CHANGE_PASSWORD && !submitEnabled}
          handleForceSubmit={selectedOption === SEND_EMAIL}
        >
          {userPasswordChangeUI()}
        </ModalForm>
        <ConfirmationModalPopup
          isOpen={unmapConfirmation.isOpen}
          popupTitle='Unassign Shastiya Kormis'
          popupSize='modal-md'
          confirmationMessage={`The following Shastiya Kormi${
            unmapConfirmation.names.length === 1 ? '' : 's'
          } no longer share a union with this Program Organizer and will be unassigned: ${unmapConfirmation.names.join(
            ', '
          )}. They will not be reassigned automatically. Do you want to continue?`}
          cancelText='Cancel'
          submitText='Continue'
          handleCancel={() => setUnmapConfirmation({ isOpen: false, names: [] })}
          handleSubmit={() => unmapConfirmation.proceed?.()}
        />
        <ConfirmationModalPopup
          isOpen={openConfirmationModal.isOpen}
          WarningMessage={openConfirmationModal?.WarningMessage || ''}
          syncDate={openConfirmationModal?.syncDate || ''}
          popupTitle={openConfirmationModal.title || ''}
          cancelText={openConfirmationModal.cancelText || ''}
          submitText={openConfirmationModal.submitText || ''}
          handleCancel={() => {
            setOpenConfirmationModal({ isOpen: false, isActivating: false, userData: {} });
            dispatch(clearSupervisorList());
          }}
          handleSubmit={() => {
            openConfirmationModal.onConfirm?.();
          }}
          customButtonLabel={openConfirmationModal.customButtonLabel || ''}
          handleCustomButton={
            openConfirmationModal.handleCustomButton ||
            (() => {
              //
            })
          }
          popupSize='modal-md'
          confirmationMessage={openConfirmationModal.message || ''}
        />
        <ModalForm
          show={isOpenPeerSupervisorModal.isOpen}
          title={`${isOpenPeerSupervisorModal.isEdit ? 'Edit' : 'Add'} Peer Supervisor`}
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handlePeerSupervisorModalCancel}
          handleFormSubmit={handleEditSubmit}
          initialValues={openConfirmationModal.userData.organizations}
          render={peerSupervisorFormRenderer}
          mutators={{ ...arrayMutators }}
        />
        <ModalForm
          show={isOpenCHWListModal.isOpen}
          title='CHW List'
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCHWListModalCancel}
          handleFormSubmit={handleReassignSubmit}
          initialValues={{}}
          render={CHWListFormRenderer}
          mutators={{ ...arrayMutators }}
        />
      </div>
    </>
  );
};

export default UserList;
