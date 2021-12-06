import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RouteComponentProps } from 'react-router-dom';

import ERRORS from '../../constants/error';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import toastCenter from '../../utils/toastCenter';
import Loader from '../../components/loader/Loader';
import { IEditUserFormValues, ISiteUserList } from '../../store/site/types';
import { deleteSiteUserRequest, fetchSiteUserListRequest } from '../../store/site/actions';
import { siteListTotalSelector, siteUserListSelector } from '../../store/site/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import ModalForm from '../../components/modal/ModalForm';
import SiteUserForm from '../createSite/SiteUserForm';
import { ISiteEditUser, ISiteUserPayLoad } from '../../store/site/types';
import { updateSiteUserRequest } from '../../store/site/actions';
import { siteLoadingSelector } from '../../store/site/selectors';
import { fetchUserByIdReq } from '../../store/user/actions';
import { IUserDetail } from '../../store/user/types';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

const UserList = (props: IMatchProps): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });
  const [isOpenUserModal, setIsOpenUserModal] = useState(false);
  const [userInitialValues, setUserInitialValues] = useState({ user: {} as ISiteEditUser });

  const dispatch = useDispatch();

  const siteUsers = useSelector(siteUserListSelector);
  const loading = useSelector(siteLoadingSelector);
  const userCount = useSelector(siteListTotalSelector);

  const { tenantId } = props.match.params;

  useEffect(() => {
    dispatch(
      fetchSiteUserListRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        search: listParams.searchTerm,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SITE_USERS_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch, listParams, tenantId]);

  const handleSearch = (searchString: string) => {
    setListReqParams((prevstate) => ({
      ...prevstate,
      page: 1,
      searchTerm: searchString
    }));
  };

  const handlePageChange = (pageNo: number, rowsPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => ({
      ...prevstate,
      page: pageNo,
      rowsPerPage
    }));
  };

  const handleSiteUserDelete = useCallback(
    ({ data }: { data: ISiteUserList }) => {
      dispatch(
        deleteSiteUserRequest({
          data: {
            _id: data.model_org_id,
            user: {
              _id: data._id,
              first_name: data.first_name,
              last_name: data.last_name,
              username: data.username,
              is_removed: true
            }
          },
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_USER_DELETE_SUCCESS);
            setListReqParams((prevstate) => ({
              ...prevstate,
              page: listParams.page,
              searchTerm: listParams.searchTerm
            }));
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SITE_USER_DELETE_FAIL);
            }
          }
        })
      );
    },
    [dispatch, listParams]
  );

  const fetchSiteUserDetail = useCallback(
    (value: ISiteUserList) => {
      dispatch(
        fetchUserByIdReq({
          payload: { _id: value._id, tenant_id: value.tenant_id, is_role_required: true },
          successCb: (user: IUserDetail) => {
            const [roleObj] = APPCONSTANTS.SITE_ROLES.filter((role) => user.role_name === role.value);
            const editData = { user: { ...user, role_name: roleObj, site_id: value.model_org_id } };
            setUserInitialValues(editData);
            setIsOpenUserModal(true);
          },
          failureCb: () => {
            toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.SITE_USER_FETCH_FAIL);
          }
        })
      );
    },
    [dispatch]
  );

  /**
   * Handler to open site user edit modal
   * @param value
   */
  const openEditModal = (value: ISiteUserList) => {
    fetchSiteUserDetail(value);
  };

  /**
   * Handler for modal cancel
   */
  const handleCancelClick = () => {
    setIsOpenUserModal(false);
    setUserInitialValues({ user: {} as ISiteEditUser });
  };

  /**
   * Handler for edit site user form submit.
   */
  const handleEditSubmit = useCallback(
    ({ user }: { user: IEditUserFormValues }) => {
      const userObj = formatSiteUserData(user);
      userObj.is_updated = true;
      const data: ISiteUserPayLoad = { _id: user.site_id, user: userObj } as any;

      dispatch(
        updateSiteUserRequest({
          data,
          successCb: () => {
            handleCancelClick();
            setListReqParams((prevstate) => ({
              ...prevstate,
              page: 1,
              searchTerm: listParams.searchTerm
            }));
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_USER_UPDATE_SUCCESS);
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.ERROR, e.message || APPCONSTANTS.SITE_USER_UPDATE_FAIL);
            }
          }
        })
      );
    },
    [dispatch, listParams]
  );

  const formatSiteUserData = (user: IEditUserFormValues): IUserDetail => {
    return {
      ...user,
      username: user.email,
      timezone: user.timezone._id,
      role_name: user.role_name.value,
      is_updated: true,
      company_name: ''
    };
  };

  const formatName = (userList: ISiteUserList) => `${userList.first_name} ${userList.last_name}`;

  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard header='Users' isSearch={true} onSearch={handleSearch}>
          <CustomTable
            rowData={siteUsers}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '150px',
                cellFormatter: formatName
              },
              {
                id: 2,
                name: 'email',
                label: 'EMAIL',
                width: '200px'
              },
              {
                id: 3,
                name: 'model_org_Name',
                label: 'SITE',
                width: '140px'
              }
            ]}
            isDelete={true}
            isEdit={true}
            onRowEdit={openEditModal}
            onDeleteClick={handleSiteUserDelete}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            handlePageChange={handlePageChange}
            count={userCount}
            confirmationTitle={APPCONSTANTS.SITE_USER_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.SITE_USER_DELETE_TITLE}
          />
        </DetailCard>
        <ModalForm
          show={isOpenUserModal}
          title='Edit Site User Details'
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCancelClick}
          handleFormSubmit={handleEditSubmit}
          initialValues={userInitialValues}
        >
          <SiteUserForm isFirstChild={true} isEdit={true} name='user' />
        </ModalForm>
      </div>
    </>
  );
};

export default UserList;
