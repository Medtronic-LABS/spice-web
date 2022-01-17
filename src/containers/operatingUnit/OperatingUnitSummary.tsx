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
  clearOperatingUnitDetail,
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
import {
  IOpeatingUnitAdminFormvalue,
  IOperatingUnitAdmin,
  IOperatingUnitDetail
} from '../../store/operatingUnit/types';
import OperatingUnitForm from '../../components/operatingUnitForm/OperatingUnitForm';
import UserForm from '../../components/userForm/UserForm';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import sessionStorageServices from '../../global/sessionStorageServices';
import { countryIdSelector, roleSelector } from '../../store/user/selectors';

import { ITimezone } from '../../store/user/types';

export interface IAdminEditFormValues {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  username: string;
  gender: string;
  country_code: string;
  timezone: ITimezone;
  country: { country_code: string };
  tenant_id?: string;
}

const OperatingUnitSummary = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const countryId = useSelector(countryIdSelector);
  const OUDetail = useSelector(getOperatingUnitDetailSelector);
  const OUAdmins = useSelector(getOuAdminsSelector);
  const loading = useSelector(operatingUnitLoadingSelector);
  const role = useSelector(roleSelector);
  const isReadOnly = role === APPCONSTANTS.ROLES.OPERATING_UNIT_ADMIN;

  // Edit OU
  const [showOUEditModal, setShowOUEditModal] = useState(false);
  const openOUEditModal = useCallback(() => {
    setShowOUEditModal(true);
  }, []);
  const handleOUEdit = ({ name, account, tenant_id, _id }: IOperatingUnitDetail) => {
    dispatch(
      updateOperatingUnitReq({
        payload: {
          name,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
          account: account?._id,
          _id,
          tenant_id
        },
        isSuccessPayloadNeeded: true,
        successCb: () => {
          setShowOUEditModal(false);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL))
      })
    );
  };

  // OU Admin Form
  const [showOUAdminModal, setShowOUAdminModal] = useState(false);
  const [isOUAdminEdit, setIsOUAdminEdit] = useState(false);
  const OUAdminForEdit = useRef<{ users: IAdminEditFormValues[] }>({ users: [] });
  const handleEditOUAdminClick = useCallback(
    (OUAdmin: IAdminEditFormValues) => {
      OUAdmin.country = { country_code: OUAdmin.country_code };
      setIsOUAdminEdit(true);
      OUAdminForEdit.current = { users: [OUAdmin] };
      setShowOUAdminModal(true);
    },
    [OUAdminForEdit]
  );
  const handleAddOUAdminClick = useCallback(() => {
    setIsOUAdminEdit(false);
    OUAdminForEdit.current = { users: [] };
    setShowOUAdminModal(true);
  }, [OUAdminForEdit]);
  const handleOUAdminEdit = ({ users }: { users: IAdminEditFormValues[] }) => {
    const { first_name, last_name, timezone, gender, email, phone_number, tenant_id, _id, country } = users[0];
    dispatch(
      updateOperatingUnitAdminReq({
        payload: {
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          timezone: timezone?._id,
          gender,
          email,
          username: email,
          phone_number,
          tenant_id,
          _id,
          country_code: country.country_code,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
        },
        successCb: () => {
          getOperatingUnitDetails(searchTerm);
          setShowOUAdminModal(false);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_FAIL))
      })
    );
  };
  const handleOUAdminCreate = ({
    users: [{ first_name, last_name, phone_number, timezone, gender, email, _id, country }]
  }: typeof OUAdminForEdit.current) => {
    const payload: IOpeatingUnitAdminFormvalue = {
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      timezone: timezone?._id,
      gender,
      email,
      username: email,
      phone_number,
      tenant_id: OUDetail.tenant_id,
      country_code: country.country_code,
      country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
    };
    if (_id) {
      payload._id = _id;
    }
    dispatch(
      createOperatingUnitAdminReq({
        payload,
        successCb: () => {
          setShowOUAdminModal(false);
          getOperatingUnitDetails(searchTerm);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_CREATE_SUCCESS);
        },
        failureCb: (e: Error) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_ADMIN_CREATE_FAIL))
      })
    );
  };

  const handleOUAdminDelete = ({ data: { _id, tenant_id } }: { data: IOperatingUnitAdmin }) => {
    dispatch(
      deleteOperatingUnitAdminReq({
        payload: { _id, tenant_id },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_SUCCESS);
          getOperatingUnitDetails(searchTerm);
        },
        failureCb: (e: Error) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_FAIL))
      })
    );
  };

  const { OUId, tenantId }: { OUId: string; tenantId: string } = useParams();

  const getOperatingUnitDetails = useCallback(
    (search: string = searchTerm) => {
      dispatch(
        fetchOperatingUnitDetail({
          tenantId,
          _id: OUId,
          searchParams: search,
          failureCb: (e) =>
            toastCenter.error(
              ...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_DETAIL_FETCH_ERROR)
            )
        })
      );
    },
    [dispatch, OUId, searchTerm, tenantId]
  );

  useEffect(() => {
    getOperatingUnitDetails();
    return () => {
      dispatch(clearOperatingUnitDetail());
    };
  }, [dispatch, getOperatingUnitDetails]);

  const handleSearch = useCallback(
    (search: string) => {
      setSearchTerm(search);
      getOperatingUnitDetails(search);
    },
    [getOperatingUnitDetails]
  );

  const data = useMemo(
    () => [
      { label: 'Operating Unit Name', value: OUDetail.name },
      { label: 'Account', value: OUDetail.account?.name }
    ],
    [OUDetail]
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

  const renderOUAdminForm = useCallback(
    (form) => (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={OUAdminForEdit.current.users[0]}
        disableOptions={true}
        isEdit={isOUAdminEdit}
      />
    ),
    [isOUAdminEdit]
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
            onButtonClick={openOUEditModal}
          >
            <div className='row gy-2 p-1dot25'>
              {data.map(({ label, value }) => (
                <div key={label} className={'col-lg-4 col-sm-6'}>
                  <div className='fs-dot875 charcoal-grey-text'>{label}</div>
                  <div className='primary-title text-ellipsis'>{value || '--'}</div>
                </div>
              ))}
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
            onButtonClick={handleAddOUAdminClick}
          >
            <CustomTable
              columnsDef={columnsDef}
              rowData={OUAdmins || []}
              isEdit={!isReadOnly}
              isDelete={!isReadOnly}
              onRowEdit={handleEditOUAdminClick}
              onDeleteClick={handleOUAdminDelete}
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
        show={showOUEditModal}
        handleCancel={() => setShowOUEditModal(false)}
        handleFormSubmit={handleOUEdit}
        initialValues={OUDetail}
      >
        <OperatingUnitForm isEdit={true} />
      </ModalForm>
      <ModalForm
        title={`${isOUAdminEdit ? 'Edit' : 'Add'} Operating Unit Admin`}
        cancelText='Cancel'
        submitText='Submit'
        show={showOUAdminModal}
        handleCancel={() => setShowOUAdminModal(false)}
        handleFormSubmit={isOUAdminEdit ? handleOUAdminEdit : handleOUAdminCreate}
        initialValues={OUAdminForEdit.current}
        mutators={arrayMutators}
        render={renderOUAdminForm}
      />
    </>
  );
};

export default OperatingUnitSummary;
