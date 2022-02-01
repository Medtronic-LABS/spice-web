import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import { FormApi } from 'final-form';

import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import ModalForm from '../../components/modal/ModalForm';
import { formatDate } from '../../utils/validation';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';

import { deleteGroup, fetchGroupListRequest } from '../../store/group/actions';
import { groupListSelector, groupListTotalSelector, groupLoadingSelector } from '../../store/group/selectors';
import { IGroupList } from '../../store/group/types';
import GroupDetailsForm from '../createGroup/GroupDetails';

interface IModalState {
  isOpen: boolean;
}
interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

const GroupList = (props: IMatchParams): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });
  const [editGroupDetailsModal, setEditGroupDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const history = useHistory();
  const dispatch = useDispatch();
  const groupCount = useSelector(groupListTotalSelector);
  const { regionId, tenantId, accountId, OUId, siteId } = useParams<IMatchParams>();
  const groups = useSelector(groupListSelector);
  const loading = useSelector(groupLoadingSelector);

  /**
   * to load Group List data.
   * @param group List
   */
  const fetchList = useCallback(() => {
    const query = {
      country: regionId,
      account: accountId,
      operating_unit: OUId,
      site: siteId
    };
    Object.keys(query).forEach((key) => {
      if (!query[key as keyof typeof query]) {
        delete query[key as keyof typeof query];
      }
    });
    dispatch(
      fetchGroupListRequest({
        data: {
          ...query,
          skip: (listParams.page - 1) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          search: listParams.searchTerm
        },
        failureCb: (e) => requestFailure(e, APPCONSTANTS.GROUP_FETCH_ERROR)
      })
    );
  }, [dispatch, accountId, OUId, regionId, siteId, listParams]);

  useEffect(() => {
    fetchList();
  }, [listParams, tenantId, dispatch, fetchList]);

  const requestFailure = (e: Error, errorMessage: string) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, errorMessage));

  const handlePage = (pageNo: number, rowsPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: pageNo,
        rowsPerPage
      };
      return newObj;
    });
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

  const openGroupEditModal = () => {
    setEditGroupDetailsModal({
      isOpen: true
    });
  };

  const closeGroupEditModal = () => {
    setEditGroupDetailsModal({
      isOpen: false
    });
  };

  const editGroupDetailsModalRender = (form: any) => {
    const regionTenantId = '';
    return <GroupDetailsForm form={form as FormApi<any>} tenantId={regionTenantId} isEdit={true} />;
  };

  const handleGroupDetailsSubmit = () => {
    // To handle group details submit
  };

  const openCreateGroup = () => {
    const url = ((regionId && PROTECTED_ROUTES.createGroupByRegion) ||
      (accountId && PROTECTED_ROUTES.createGroupByAccount) ||
      (OUId && PROTECTED_ROUTES.createGroupByOU) ||
      (siteId && PROTECTED_ROUTES.createGroupBySite)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)|(:siteId)/, (regionId || OUId || accountId || siteId) as string)
    );
  };

  const handleGroupDelete = (values: { data: IGroupList; index: number }) => {
    dispatch(
      deleteGroup({
        data: { _id: values?.data?._id, tenant_id: values?.data?.tenant_id },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.GROUP_DELETE_SUCCESS);
          fetchList();
        },
        failureCb: (e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.GROUP_DELETE_FAIL))
      })
    );
  };

  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Group'
          header='Group'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openCreateGroup}
        >
          <CustomTable
            rowData={groups}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              {
                id: 2,
                name: 'site',
                label: 'Site Name',
                width: '110px'
              },
              {
                id: 3,
                name: 'created_at',
                label: 'Created At',
                width: '140px',
                cellFormatter: (data: IGroupList) => {
                  if (data?.created_at) {
                    return formatDate(data.created_at, { month: 'short', format: 'YYYY-MM-DD' });
                  } else {
                    return '';
                  }
                }
              },
              {
                id: 4,
                name: 'is_active',
                label: 'Status',
                width: '140px',
                cellFormatter: (data: IGroupList) => {
                  if (data?.is_active === true) {
                    return 'Active';
                  } else {
                    return 'In-Active';
                  }
                }
              }
            ]}
            isDelete={true}
            isEdit={true}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={groupCount}
            onRowEdit={openGroupEditModal}
            handlePageChange={handlePage}
            onDeleteClick={handleGroupDelete}
            confirmationTitle={APPCONSTANTS.GROUP_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.GROUP_DELETE_TITLE}
          />
        </DetailCard>
      </div>
      <ModalForm
        show={editGroupDetailsModal.isOpen}
        title='Edit Group'
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeGroupEditModal}
        handleFormSubmit={handleGroupDetailsSubmit}
        initialValues={{ group: editGroupDetailsModal }}
        render={editGroupDetailsModalRender}
        size='modal-lg'
      />
    </>
  );
};

export default GroupList;
