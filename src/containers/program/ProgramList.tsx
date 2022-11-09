import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import ProgramForm from './ProgramForm';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { formatDate } from '../../utils/validation';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import { PROTECTED_ROUTES } from '../../constants/route';
import { countryIdSelector } from '../../store/user/selectors';
import { programListSelector, programListTotalSelector, programLoadingSelector } from '../../store/program/selectors';
import { IProgramDetails, IProgramList } from '../../store/program/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import {
  clearProgramList,
  deleteProgramRequest,
  fetchProgramDetailsRequest,
  fetchProgramListRequest,
  updateProgram
} from '../../store/program/actions';
import { useTablePaginationHook } from '../../hooks/tablePagination';

interface IModalState {
  data?: IProgramDetails;
  isOpen: boolean;
}

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

const ProgramList = (): React.ReactElement => {
  const { regionId, tenantId, accountId, OUId, siteId } = useParams<IMatchParams>();
  const history = useHistory();
  const { listParams, handleSearch, handlePage } = useTablePaginationHook();
  const [editProgramDetailsModal, setEditProgramDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const dispatch = useDispatch();
  const programCount = useSelector(programListTotalSelector);
  const countryId = useSelector(countryIdSelector);
  const programs = useSelector(programListSelector);
  const loading = useSelector(programLoadingSelector);

  /**
   * To remove Program List cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearProgramList());
    };
  }, [dispatch]);

  /**
   * to load Program List data.
   * @param program List
   */
  const fetchList = useCallback(() => {
    const query = {
      tenant_id: tenantId,
      country: regionId || countryId
    };
    dispatch(
      fetchProgramListRequest({
        data: {
          ...query,
          skip: (listParams.page - APPCONSTANTS.INITIAL_PAGE) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          search: listParams.searchTerm
        },
        failureCb: (e) => requestFailure(e, APPCONSTANTS.PROGRAM_FETCH_ERROR)
      })
    );
  }, [dispatch, countryId, regionId, tenantId, listParams]);

  useEffect(() => {
    fetchList();
  }, [dispatch, listParams, tenantId, fetchList]);

  const requestFailure = (e: Error, errorMessage: string) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, errorMessage));

  const openCreateProgram = () => {
    const url = ((regionId && PROTECTED_ROUTES.createProgramByRegion) ||
      (accountId && PROTECTED_ROUTES.createProgramByAccount) ||
      (OUId && PROTECTED_ROUTES.createProgramByOU) ||
      (siteId && PROTECTED_ROUTES.createProgramBySite)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)|(:siteId)/, (regionId || OUId || accountId || siteId) as string)
    );
  };

  const openEditDialogue = (data: IProgramList) => {
    dispatch(
      fetchProgramDetailsRequest({
        tenantId,
        id: data._id,
        successCb: openProgramEditModal,
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.PROGRAM_DETAILS_ERROR))
      })
    );
  };

  const openProgramEditModal = (programDetails: IProgramDetails) => {
    if (programDetails) {
      setEditProgramDetailsModal({
        isOpen: true,
        data: {
          ...programDetails
        } as IProgramDetails
      });
    } else {
      toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.PROGRAM_DETAILS_ERROR);
    }
  };

  const handleProgramEditSubmit = ({ program }: { program: IProgramDetails }) => {
    const data = {
      _id: program._id,
      tenant_id: tenantId,
      region_tenant_id: program.country.tenant_id,
      sites: program.sites.map(site => site._id),
      is_active: program.is_active
    };
    dispatch(updateProgram({ data, successCb: onUpdateSuccess, failureCb: onUpdateFail }));
  };

  const onUpdateSuccess = () => {
    fetchList();
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.PROGRAM_UPDATE_SUCCESS);
    closeProgramEditModal();
  };

  const onUpdateFail = (e: Error) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.PROGRAM_UPDATE_ERROR));

  const closeProgramEditModal = () => {
    setEditProgramDetailsModal({
      isOpen: false,
      data: {} as IProgramDetails
    });
  };

  const editProgramModalRender = (form: any) => {
    if (editProgramDetailsModal.data) {
      return <ProgramForm
        isEdit={true}
        tenantId={tenantId}
        regionTenantId={editProgramDetailsModal.data.country.tenant_id}
        form={form} />;
    } else {
      toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.REGION_TENANT_ERROR);
      return <></>;
    }
  };

  /**
   * To delete program
   */
  const handleProgramDelete = useCallback(
    ({ data: { _id, tenant_id: regionTenantId }, pageNo }: { data: IProgramList; index: number; pageNo: number }) => {
      dispatch(
        deleteProgramRequest({
          id: _id,
          tenantId,
          regionTenantId,
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.PROGRAM_DELETE_SUCCESS);
            handlePage(pageNo);
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.PROGRAM_DELETE_ERROR))
        })
      );
    },
    [dispatch, tenantId, handlePage]
  );

  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Program'
          header='Program'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openCreateProgram}
        >
          <CustomTable
            rowData={programs}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              {
                id: 2,
                name: 'created_at',
                label: 'Created At',
                width: '140px',
                cellFormatter: (data: IProgramList) =>
                  data?.created_at ? formatDate(data.created_at, { month: 'short', format: 'YYYY-MM-DD' }) : ''
              },
              {
                id: 3,
                name: 'is_active',
                label: 'Status',
                width: '140px',
                cellFormatter: (data: IProgramList) => (data?.is_active ? 'Active' : 'In-Active')
              }
            ]}
            isEdit={true}
            isDelete={true}
            count={programCount}
            onRowEdit={openEditDialogue}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            handlePageChange={handlePage}
            onDeleteClick={handleProgramDelete}
            confirmationTitle={APPCONSTANTS.PROGRAM_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.PROGRAM_DELETE_TITLE}
          />
        </DetailCard>
      </div>
      <ModalForm
        show={editProgramDetailsModal.isOpen}
        title={`Edit Program`}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeProgramEditModal}
        handleFormSubmit={handleProgramEditSubmit}
        initialValues={{ program: editProgramDetailsModal.data }}
        render={editProgramModalRender}
        size='modal-lg'
      />
    </>
  );
};

export default ProgramList;
