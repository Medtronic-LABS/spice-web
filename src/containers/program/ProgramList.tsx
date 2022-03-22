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

const ProgramList = (props: IMatchParams): React.ReactElement => {
  const { regionId, tenantId, accountId, OUId, siteId } = useParams<IMatchParams>();
  const history = useHistory();
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });
  const [editProgramDetailsModal, setEditProgramDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const dispatch = useDispatch();
  const programCount = useSelector(programListTotalSelector);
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
      country: regionId,
      tenant_id: tenantId,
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
      fetchProgramListRequest({
        data: {
          ...query,
          skip: (listParams.page - 1) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          search: listParams.searchTerm
        },
        failureCb: (e) => requestFailure(e, APPCONSTANTS.PROGRAM_FETCH_ERROR)
      })
    );
  }, [dispatch, accountId, OUId, regionId, tenantId, siteId, listParams]);

  useEffect(() => {
    fetchList();
  }, [dispatch, listParams, tenantId, fetchList]);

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
        tenantId: data.tenant_id,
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
      tenant_id: program.operating_unit.tenant_id,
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

  const editProgramModalRender = (form: any) => <ProgramForm tenantId={tenantId} form={form} isEdit={true} />;

  /**
   * To delete program
   */
  const handleProgramDelete = useCallback(
    ({ data: { _id, tenant_id }, pageNo }: { data: IProgramList; index: number; pageNo: number }) => {
      dispatch(
        deleteProgramRequest({
          id: _id,
          tenantId: tenant_id,
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.PROGRAM_DELETE_SUCCESS);
            setListReqParams((prevstate) => {
              const newObj = {
                ...prevstate,
                page: pageNo
              };
              return newObj;
            });
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.PROGRAM_DELETE_ERROR))
        })
      );
    },
    [dispatch]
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
                name: 'site',
                label: 'Site Name',
                width: '110px'
              },
              {
                id: 3,
                name: 'created_at',
                label: 'Created At',
                width: '140px',
                cellFormatter: (data: IProgramList) =>
                  data?.created_at ? formatDate(data.created_at, { month: 'short', format: 'YYYY-MM-DD' }) : ''
              },
              {
                id: 4,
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
