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
import { formatGroup } from '../../utils/commonUtils';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import sessionStorageServices from '../../global/sessionStorageServices';

import {
  clearGroupList,
  deleteGroup,
  fetchGroupDetailRequest,
  fetchGroupListRequest,
  updateGroupDetailRequest
} from '../../store/group/actions';
import { groupListSelector, groupListTotalSelector, groupLoadingSelector } from '../../store/group/selectors';
import {
  IUpdateGroupFormValues,
  IGroupList,
  IUpdateGroupRequestPayload,
  IUpdateGroupValues
} from '../../store/group/types';
import GroupDetailsForm from '../createGroup/GroupDetails';
import { countryIdSelector } from '../../store/user/selectors';
import GroupSummary from './GroupSummary';

interface IModalState {
  data?: IUpdateGroupValues;
  isOpen: boolean;
  isSummary?: boolean;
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
  const [groupDetailsModal, setGroupDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const history = useHistory();
  const dispatch = useDispatch();
  const groupCount = useSelector(groupListTotalSelector);
  const { regionId, tenantId, accountId, OUId, siteId } = useParams<IMatchParams>();
  const groups = useSelector(groupListSelector);
  const loading = useSelector(groupLoadingSelector);
  const countryId = useSelector(countryIdSelector);

  /**
   * To remove Group List cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearGroupList());
    };
  }, [dispatch]);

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

  const openGroupDetailsDialogue = (groupData: IGroupList, isSummary = false) => {
    dispatch(
      fetchGroupDetailRequest({
        data: { _id: groupData._id, tenant_id: groupData.tenant_id },
        successCb: (data) =>
          isSummary
            ? setGroupDetailsModal({
                isOpen: true,
                isSummary
              })
            : openGroupEditModal(data),
        failureCb: (e) => {
          requestFailure(e, APPCONSTANTS.GROUP_DETAILS_FETCH_ERROR);
        }
      })
    );
  };

  const openGroupEditModal = (groupDetails: IUpdateGroupRequestPayload) => {
    if (groupDetails) {
      const [type] = APPCONSTANTS.GROUP_TYPE.filter((data) => groupDetails.type === data.value);
      const [primaryDiseaseManaged] = APPCONSTANTS.PRIMARY_DISEASE_MANAGED.filter(
        (data) => groupDetails.primary_disease === data.value
      );
      setGroupDetailsModal({
        isOpen: true,
        data: {
          ...groupDetails,
          operating_unit: groupDetails.operating_unit,
          primary_disease: primaryDiseaseManaged,
          primary_language: groupDetails.primary_language,
          type,
          is_active: groupDetails.is_active
        } as unknown as IUpdateGroupValues
      });
    } else {
      toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.GROUP_DETAILS_FETCH_ERROR);
    }
  };

  const closeGroupDetailsModal = () => {
    setGroupDetailsModal({
      isOpen: false,
      isSummary: false
    });
  };

  const editGroupDetailsModalRender = (form: any) => {
    const regionTenantId = groupDetailsModal.data?.tenant_id || '';
    return <GroupDetailsForm form={form as FormApi<any>} tenantId={regionTenantId} isEdit={true} />;
  };

  const handleGroupDetailsSubmit = ({ group }: IUpdateGroupFormValues) => {
    if (groupDetailsModal.isSummary) {
      closeGroupDetailsModal();
    } else {
      const data: IUpdateGroupRequestPayload = {
        ...group,
        ...formatGroup(group),
        is_active: group.is_active,
        tenant_id: (group as any).tenant_id,
        country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
      };
      dispatch(
        updateGroupDetailRequest({
          data,
          successCb: groupUpdateSuccess,
          failureCb: (e) => {
            closeGroupDetailsModal();
            requestFailure(e, APPCONSTANTS.GROUP_DETAILS_UPDATE_ERROR);
          }
        })
      );
    }
  };

  const groupUpdateSuccess = () => {
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.GROUP_UPDATE_SUCCESS);
    handleSearch('');
    closeGroupDetailsModal();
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
            onRowEdit={openGroupDetailsDialogue}
            handlePageChange={handlePage}
            handleRowClick={(groupData: IGroupList) => openGroupDetailsDialogue(groupData, true)}
            onDeleteClick={handleGroupDelete}
            confirmationTitle={APPCONSTANTS.GROUP_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.GROUP_DELETE_TITLE}
          />
        </DetailCard>
      </div>
      <ModalForm
        show={groupDetailsModal.isOpen}
        title={groupDetailsModal.isSummary ? 'Group Summary' : 'Edit Group'}
        cancelText={groupDetailsModal.isSummary ? '' : 'Cancel'}
        submitText={groupDetailsModal.isSummary ? 'Ok' : 'Submit'}
        handleCancel={closeGroupDetailsModal}
        handleFormSubmit={handleGroupDetailsSubmit}
        initialValues={groupDetailsModal.isSummary ? {} : { group: groupDetailsModal.data }}
        render={groupDetailsModal.isSummary ? () => <GroupSummary /> : editGroupDetailsModalRender}
        size='modal-lg'
      />
    </>
  );
};

export default GroupList;
