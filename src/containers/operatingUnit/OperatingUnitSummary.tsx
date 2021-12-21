import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { FormApi } from 'final-form';
import arrayMutators from 'final-form-arrays';

import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import {
  createOperatingUnitAdminReq,
  deleteOperatingUnitAdminReq,
  fetchOperatingUnitDetail,
  updateOperatingUnitAdminReq,
  updateOperatingUnitReq
} from '../../store/operatingUnit/actions';
import {
  getOperatingUnitDetailSelector,
  getOuAdminsSelector,
  operatingUnitLoadingSelector
} from '../../store/operatingUnit/selectors';
import { IOperatingUnitAdmin, IOperatingUnitDetail } from '../../store/operatingUnit/types';
import OperatingUnitForm from '../../components/operatingUnitForm/OperatingUnitForm';
import UserForm from '../../components/userForm/UserForm';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import sessionStorageServices from '../../global/sessionStorageServices';
import { countryIdSelector, roleSelector } from '../../store/user/selectors';

import styles from './OperatingUnit.module.scss';

const OperatingUnitSummary = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const countryId = useSelector(countryIdSelector);
  const ouDetail = useSelector(getOperatingUnitDetailSelector);
  const ouAdmins = useSelector(getOuAdminsSelector);
  const loading = useSelector(operatingUnitLoadingSelector);
  const role = useSelector(roleSelector);
  const isReadOnly = role === APPCONSTANTS.ROLES.OPERATING_UNIT_ADMIN;

  // Edit Ou
  const [showOuEditModal, setShowOuEditModal] = useState(false);
  const openOuEditModal = useCallback(() => {
    setShowOuEditModal(true);
  }, []);
  const handleOuEdit = ({
    name,
    account,
    tenant_id,
    _id,
    email,
    contact_manager_name,
    contact_phone_number
  }: IOperatingUnitDetail) => {
    dispatch(
      updateOperatingUnitReq({
        payload: {
          name,
          email,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
          account: account?._id,
          contact_manager_name,
          contact_phone_number,
          parent_organization_id: tenant_id,
          _id,
          tenant_id
        },
        isSuccessPayloadNeeded: true,
        successCb: () => {
          setShowOuEditModal(false);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message || APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL);
          }
        }
      })
    );
  };

  // Ou Admin Form
  const [showOuAdminModal, setShowOuAdminModal] = useState(false);
  const [isOuAdminEdit, setIsOuAdminEdit] = useState(false);
  const ouAdminForEdit = useRef<{ users: IOperatingUnitAdmin[] }>({ users: [] });
  const handleEditOuAdminClick = useCallback(
    (ouAdmin: IOperatingUnitAdmin) => {
      setIsOuAdminEdit(true);
      ouAdminForEdit.current = { users: [ouAdmin] };
      setShowOuAdminModal(true);
    },
    [ouAdminForEdit]
  );
  const handleAddOuAdminClick = useCallback(() => {
    setIsOuAdminEdit(false);
    ouAdminForEdit.current = { users: [] };
    setShowOuAdminModal(true);
  }, [ouAdminForEdit]);
  const handleOuAdminEdit = ({
    users: [{ first_name, last_name, phone_number, timezone, gender, email, tenant_id, _id }]
  }: typeof ouAdminForEdit.current) => {
    dispatch(
      updateOperatingUnitAdminReq({
        payload: {
          first_name,
          last_name,
          timezone: timezone?._id,
          gender,
          email,
          username: email,
          phone_number,
          tenant_id,
          _id,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
        },
        successCb: () => {
          getOperatingUnitDetails(searchTerm);
          setShowOuAdminModal(false);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message || APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_FAIL);
          }
        }
      })
    );
  };
  const handleOuAdminCreate = ({
    users: [{ first_name, last_name, phone_number, timezone, gender, email }]
  }: typeof ouAdminForEdit.current) => {
    dispatch(
      createOperatingUnitAdminReq({
        payload: {
          first_name,
          last_name,
          timezone: timezone?._id,
          gender,
          email,
          username: email,
          phone_number,
          tenant_id: ouDetail.tenant_id,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
        },
        successCb: () => {
          setShowOuAdminModal(false);
          getOperatingUnitDetails(searchTerm);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_CREATE_SUCCESS);
        },
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message || APPCONSTANTS.OPERATING_UNIT_ADMIN_CREATE_FAIL);
          }
        }
      })
    );
  };

  const handleOuAdminDelete = ({ data: { _id, tenant_id } }: { data: IOperatingUnitAdmin }) => {
    dispatch(
      deleteOperatingUnitAdminReq({
        payload: { _id, tenant_id },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_SUCCESS);
          getOperatingUnitDetails(searchTerm);
        },
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message || APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_FAIL);
          }
        }
      })
    );
  };

  const { ouId, tenantId }: { ouId: string; tenantId: string } = useParams();

  const getOperatingUnitDetails = useCallback(
    (search: string = searchTerm) => {
      dispatch(
        fetchOperatingUnitDetail({
          tenantId,
          _id: ouId,
          searchParams: search,
          failureCb: (e) => {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_DETAIL_FETCH_ERROR);
          }
        })
      );
    },
    [dispatch, ouId, searchTerm, tenantId]
  );

  useEffect(() => {
    getOperatingUnitDetails();
  }, [getOperatingUnitDetails]);

  const handleSearch = useCallback(
    (search: string) => {
      setSearchTerm(search);
      getOperatingUnitDetails(search);
    },
    [getOperatingUnitDetails]
  );

  const data = useMemo(
    () => [
      { label: 'Operating Unit Name', value: ouDetail.name },
      { label: 'Email ID', value: ouDetail.email },
      { label: 'Account', value: ouDetail.account?.name },
      { label: 'Contact Name', value: ouDetail.contact_manager_name },
      { label: 'Contact Number', value: ouDetail.contact_phone_number }
    ],
    [ouDetail]
  );

  const formatName = (user: IOperatingUnitAdmin) => `${user.first_name} ${user.last_name}`;
  const formatPhone = (user: IOperatingUnitAdmin) => {
    return `${user?.country_code ? `+${user.country_code}` : ''} ${user.phone_number}`;
  };

  const columnsDef = [
    { id: 1, name: 'first_name', label: 'ADMIN NAME', cellFormatter: formatName },
    { id: 2, name: 'email', label: 'EMAIL ID', width: '250px' },
    { id: 3, name: 'gender', label: 'GENDER' },
    { id: 5, name: 'phone_number', label: 'CONTACT NUMBER', cellFormatter: formatPhone }
  ];

  const renderOuForm = useCallback(
    (form) => (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={ouAdminForEdit.current.users[0]}
        disableOptions={true}
        isEdit={isOuAdminEdit}
      />
    ),
    [isOuAdminEdit]
  );

  return (
    <>
      {loading && <Loader />}
      <div className='row g-dot625'>
        <div className='col-12'>
          <DetailCard
            buttonLabel={isReadOnly ? undefined : 'Edit Operating Unit'}
            isEdit={true}
            header='Operating Unit Summary'
            onButtonClick={openOuEditModal}
            className={styles.detailCard}
          >
            <div className='p-1dot25'>
              <div className='row gy-2'>
                {data.map(({ label, value }) => (
                  <div key={label} className={'col-lg-4 col-sm-6'}>
                    <div className='fs-dot875 charcoal-grey-text'>{label}</div>
                    <div className='primary-title text-ellipsis'>{value || '--'}</div>
                  </div>
                ))}
              </div>
            </div>
          </DetailCard>
        </div>
        <div className='col-12'>
          <DetailCard
            buttonLabel={isReadOnly ? undefined : 'Add Operating Unit Admin'}
            header='Operating Unit Admin'
            isSearch={true}
            onSearch={handleSearch}
            searchPlaceholder={APPCONSTANTS.SEARCH_BY_NAME_EMAIL}
            onButtonClick={handleAddOuAdminClick}
            className={styles.detailCard}
          >
            <CustomTable
              columnsDef={columnsDef}
              rowData={ouAdmins || []}
              isEdit={!isReadOnly}
              isDelete={!isReadOnly}
              onRowEdit={handleEditOuAdminClick}
              onDeleteClick={handleOuAdminDelete}
              deleteTitle={APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_TITLE}
              confirmationTitle={APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_CONFIRMATION}
            />
          </DetailCard>
        </div>
      </div>
      <ModalForm
        title='Edit Operating Unit'
        cancelText='Cancel'
        submitText='Submit'
        show={showOuEditModal}
        handleCancel={() => setShowOuEditModal(false)}
        handleFormSubmit={handleOuEdit}
        initialValues={ouDetail}
      >
        <OperatingUnitForm isEdit={true} />
      </ModalForm>
      <ModalForm
        title={`${isOuAdminEdit ? 'Edit' : 'Add'} Operating Unit Admin`}
        cancelText='Cancel'
        submitText='Submit'
        show={showOuAdminModal}
        handleCancel={() => setShowOuAdminModal(false)}
        handleFormSubmit={isOuAdminEdit ? handleOuAdminEdit : handleOuAdminCreate}
        initialValues={ouAdminForEdit.current}
        mutators={arrayMutators}
        render={renderOuForm}
      />
    </>
  );
};

export default OperatingUnitSummary;
