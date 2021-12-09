import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import arrayMutators from 'final-form-arrays';

import Loader from '../../components/loader/Loader';
import ERRORS from '../../constants/error';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import APPCONSTANTS, { ROLE_LABELS } from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import ModalForm from '../../components/modal/ModalForm';

import { ISiteUser, ISiteSummaryPayload, ISitePayload, ISiteUserPayLoad } from '../../store/site/types';
import {
  fetchSiteSummaryRequest,
  fetchSiteSummaryUsersRequest,
  updateSiteUserRequest,
  updateSiteDetailsRequest,
  createSiteUserRequest,
  deleteSiteUserRequest
} from '../../store/site/actions';
import { siteLoadingSelector, siteSelector } from '../../store/site/selectors';

import UserForm from '../../components/userForm/UserForm';
import SiteBasicDetailsForm from '../createSite/SiteBasicDetailsForm';
import { ICreateSiteFormValues, IAddUserFormValues } from '../createSite/CreateSite';
import { FormApi } from 'final-form';

interface IMatchParams {
  siteId: string;
  tenantId: string;
}

interface ISummaryUsersState {
  data?: ISiteUser[];
  total?: number;
  loading: boolean;
}

interface IModalState {
  data?: ISiteUser | ISiteSummaryPayload;
  isOpen: boolean;
}

interface IListParamsState {
  page: number;
  rowsPerPage: number;
  searchTerm: string;
}

const SiteSummary = (): React.ReactElement => {
  const dispatch = useDispatch();
  const { siteId, tenantId } = useParams<IMatchParams>();

  const summaryDetails = useSelector(siteSelector);
  const loading = useSelector(siteLoadingSelector);

  const [editSiteDetailsModal, setEditSiteDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const [summaryUsers, setSummaryUsers] = useState<ISummaryUsersState>({
    loading: true
  });
  const [listParams, setListReqParams] = useState<IListParamsState>({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });
  const [showSiteUserModal, setSiteUserModal] = useState(false);
  const [isSiteUserEdit, setIsSiteUserEdit] = useState(false);
  const siteUserForEdit = useRef<{ users: ISiteUser[] }>({ users: [] });

  const lableData = useMemo(
    () => [
      { label: 'Site Name', value: summaryDetails?.name },
      { label: 'Email ID', value: summaryDetails?.email },
      { label: 'Type', value: summaryDetails?.site_type },
      { label: 'Account', value: summaryDetails?.accounts?.name },
      { label: 'Operating Unit', value: summaryDetails?.operatingunit?.name },
      { label: 'County', value: summaryDetails?.county?.name },
      { label: 'Operating city', value: summaryDetails?.city },
      { label: 'Pin code', value: summaryDetails?.postal_code }
      // { label: 'Location', value: summaryDetails?.location }
    ],
    [summaryDetails]
  );

  /*
   * To Handle initial data loading, pagination and search
   * requests for users table
   */
  useEffect(() => {
    dispatch(
      fetchSiteSummaryUsersRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        searchParams: listParams.searchTerm,
        successCb: turnOffUsersTableLoading,
        failureCb: (e) => {
          turnOffUsersTableLoading();
          fetchFailure(e, APPCONSTANTS.SITE_USERS_FETCH_ERROR);
        }
      })
    );
  }, [listParams, tenantId, dispatch]);

  /*
   * Load initial site summary details
   */
  useEffect(() => {
    dispatch(
      fetchSiteSummaryRequest({
        tenantId,
        id: siteId,
        failureCb: (e) => {
          fetchFailure(e, APPCONSTANTS.SITE_SUMMARY_FETCH_ERROR);
        }
      })
    );
  }, [tenantId, siteId, dispatch]);

  const fetchFailure = (e: Error, errorMessage: string) => {
    if (e.message === ERRORS.NETWORK_ERROR.message) {
      toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
    } else {
      toastCenter.error(APPCONSTANTS.OOPS, errorMessage);
    }
  };

  const handleSearch = (searchString: string) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: 1,
        searchTerm: searchString
      };
      return newObj;
    });
  };

  const handlePage = (pageNo: number, rowsPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: pageNo,
        rowsPerPage
      };
      return newObj;
    });
  };

  const refreshPage = () => {
    dispatch(
      fetchSiteSummaryUsersRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        searchParams: listParams.searchTerm,
        successCb: turnOffUsersTableLoading,
        failureCb: (e) => {
          turnOffUsersTableLoading();
          fetchFailure(e, APPCONSTANTS.SITE_USERS_FETCH_ERROR);
        }
      })
    );
  };

  const turnOffUsersTableLoading = (data: ISiteUser[] | any[] = [], total = 0) => {
    setSummaryUsers((prevState) => {
      const newObj = {
        ...prevState,
        data,
        total,
        loading: false
      };
      return newObj;
    });
  };

  const openSiteEditModal = () => {
    if (summaryDetails) {
      const [typeObj] = APPCONSTANTS.SITE_TYPE.filter((data) => summaryDetails.site_type === data.value);
      setEditSiteDetailsModal({
        isOpen: true,
        data: { ...summaryDetails, site_type: typeObj }
      });
    } else {
      toastCenter.info(APPCONSTANTS.SITE_SUMMARY_FETCH_ERROR);
    }
  };

  const closeSiteEditModal = () => {
    setEditSiteDetailsModal({
      isOpen: false
    });
  };

  const editSiteDetailsModalRender = (form: any) => {
    const regionTenantId = summaryDetails ? summaryDetails.tenant_id : '';
    return <SiteBasicDetailsForm form={form} tenantId={regionTenantId} isEdit={true} />;
  };

  const handleSiteDetailsSubmit = ({ site }: ICreateSiteFormValues) => {
    const data: ISitePayload = {
      ...site,
      site_type: site.site_type.value,
      accounts: site.accounts._id,
      operatingunit: site.operatingunit._id,
      parent_organization_id: site.operatingunit.tenant_id,
      tenant_id: tenantId,
      county: site.county._id,
      postal_code: Number(site.postal_code),
      culture: site.culture._id,
      users: []
    };
    dispatch(
      updateSiteDetailsRequest({
        data,
        successCb: siteUpdateSuccess,
        failureCb: (e) => {
          closeSiteEditModal();
          fetchFailure(e, APPCONSTANTS.SITE_DETAILS_UPDATE_ERROR);
        }
      })
    );
  };

  const siteUpdateSuccess = () => {
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_DETAILS_UPDATE_SUCCESS);
    dispatch(
      fetchSiteSummaryRequest({
        tenantId,
        id: siteId,
        failureCb: (e) => {
          fetchFailure(e, APPCONSTANTS.SITE_SUMMARY_FETCH_ERROR);
        }
      })
    );
    closeSiteEditModal();
  };

  const handleEditSiteUserClick = useCallback(
    (user: ISiteUser) => {
      setIsSiteUserEdit(true);
      const [roleObj] = APPCONSTANTS.SITE_ROLES.filter((data) => user.role_name === data.value);
      siteUserForEdit.current = { users: [{ ...user, role_name: roleObj }] };
      setSiteUserModal(true);
    },
    [siteUserForEdit]
  );

  const handleEditUserSubmit = ({ users }: { users: IAddUserFormValues[] }) => {
    const userObj = formatSiteUserData(users[0]);
    userObj.is_updated = true;
    const data: ISiteUserPayLoad = { _id: siteId, user: userObj, tenant_id: tenantId };
    dispatch(
      updateSiteUserRequest({
        data,
        successCb: siteUserSuccess,
        failureCb: (e) => {
          setSiteUserModal(false);
          fetchFailure(e, APPCONSTANTS.SITE_USER_UPDATE_ERROR);
        }
      })
    );
  };

  const handleAddSiteUserClick = useCallback(() => {
    setIsSiteUserEdit(false);
    siteUserForEdit.current = { users: [] };
    setSiteUserModal(true);
  }, [siteUserForEdit]);

  const handleAddSiteUserSubmit = ({ users }: { users: IAddUserFormValues[] }) => {
    const userObj = formatSiteUserData(users[0]);
    userObj.is_added = true;
    const data: ISiteUserPayLoad = { _id: siteId, user: userObj, tenant_id: tenantId };
    dispatch(
      createSiteUserRequest({
        data,
        successCb: siteUserSuccess,
        failureCb: (e) => {
          setSiteUserModal(false);
          fetchFailure(e, APPCONSTANTS.SITE_USER_CREATE_ERROR);
        }
      })
    );
  };

  const handleSiteUserDelete = ({ data: user }: { data: any; index: number; pageNo: number }) => {
    dispatch(
      deleteSiteUserRequest({
        data: {
          _id: siteId,
          user: {
            _id: user._id ? user._id : '',
            first_name: user.first_name,
            last_name: user.last_name,
            username: user.email,
            is_removed: true
          }
        },
        successCb: () => {
          refreshPage();
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_USER_DELETE_SUCCESS);
        },
        failureCb: (e) => {
          fetchFailure(e, APPCONSTANTS.SITE_USER_DELETE_FAIL);
        }
      })
    );
  };

  const siteUserSuccess = () => {
    const successMessage = isSiteUserEdit
      ? APPCONSTANTS.SITE_USER_UPDATE_SUCCESS
      : APPCONSTANTS.SITE_USER_CREATE_SUCCESS;
    toastCenter.success(APPCONSTANTS.SUCCESS, successMessage);
    isSiteUserEdit ? refreshPage() : handleSearch('');
    setSiteUserModal(false);
  };

  const formatSiteUserData = (user: IAddUserFormValues): ISiteUser => {
    return {
      ...user,
      username: user.email,
      timezone: user.timezone._id,
      role_name: user.role_name.value,
      company_name: ''
    };
  };

  const formatName = (user: ISiteUser) => {
    return `${user.first_name} ${user.last_name}`;
  };

  const formatRole = (user: ISiteUser) => {
    if (user.role_name) {
      const role = user.role_name as keyof typeof ROLE_LABELS;
      return ROLE_LABELS[role] || user.role_name;
    }
  };

  const siteUserFormRederer = (form?: FormApi<any>) => {
    return (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={siteUserForEdit.current.users[0]}
        disableOptions={true}
        isEdit={isSiteUserEdit}
        isShowRole={true}
      />
    );
  };

  return (
    <div className='row g-dot625'>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Edit Site Details'
          isEdit={true}
          header='Site Summary'
          onButtonClick={openSiteEditModal}
        >
          <div className='row gy-1 p-1dot25'>
            {loading && <Loader />}
            {lableData.map(({ label, value }) => (
              <div key={label} className={'col-lg-4 col-sm-6'}>
                <div className='charcoal-grey-text'>{label}</div>
                <div className='primary-title text-ellipsis'>{value || '--'}</div>
              </div>
            ))}
          </div>
        </DetailCard>
      </div>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add User'
          header='Site Users'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={handleAddSiteUserClick}
        >
          <CustomTable
            rowData={summaryUsers.data || []}
            loading={summaryUsers.loading}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px',
                cellFormatter: formatName
              },
              { id: 2, name: 'role_name', label: 'ROLE', width: '130px', cellFormatter: formatRole },
              { id: 3, name: 'email', label: 'Email ID', width: '220px' },
              {
                id: 4,
                name: 'phone_number',
                label: 'Contact Number',
                width: '140px'
              }
            ]}
            isEdit={true}
            isDelete={true}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={summaryUsers.total}
            onRowEdit={handleEditSiteUserClick}
            onDeleteClick={handleSiteUserDelete}
            handlePageChange={handlePage}
            confirmationTitle={APPCONSTANTS.SITE_USER_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.SITE_USER_DELETE_TITLE}
          />
        </DetailCard>
      </div>
      <ModalForm
        show={editSiteDetailsModal.isOpen}
        title='Edit Site Details'
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeSiteEditModal}
        handleFormSubmit={handleSiteDetailsSubmit}
        initialValues={{ site: editSiteDetailsModal.data }}
        render={editSiteDetailsModalRender}
      />
      <ModalForm
        show={showSiteUserModal}
        title={`${isSiteUserEdit ? 'Edit' : 'Add'} User`}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={() => setSiteUserModal(false)}
        handleFormSubmit={isSiteUserEdit ? handleEditUserSubmit : handleAddSiteUserSubmit}
        initialValues={siteUserForEdit.current}
        render={siteUserFormRederer}
        mutators={{ ...arrayMutators }}
      />
    </div>
  );
};

export default SiteSummary;
