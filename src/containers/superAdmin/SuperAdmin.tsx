import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import { deleteSuperAdmin, fetchSuperAdminsRequest } from '../../store/superAdmin/actions';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import { superAdminsLoadingSelector, superAdminsSelector } from '../../store/superAdmin/selectors';
import { ISuperAdminUser } from '../../store/superAdmin/types';
import { PROTECTED_ROUTES } from '../../constants/route';
import { History } from 'history';

interface IRouteProps {
  history: History;
}

const SuperAdmin = (props: IRouteProps): React.ReactElement => {
  const dispatch = useDispatch();
  const superAdmins = useSelector(superAdminsSelector);
  const loading = useSelector(superAdminsLoadingSelector);

  const getSuperAdminList = useCallback(() => {
    dispatch(
      fetchSuperAdminsRequest({
        skip: 0,
        limit: APPCONSTANTS.SUPERADMINS_PER_PAGE,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SUPERADMIN_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch]);

  useEffect(() => {
    getSuperAdminList();
  }, [dispatch, getSuperAdminList]);

  const handleAdminDeleteClick = useCallback(
    (values: { data: ISuperAdminUser; index: number }) => {
      dispatch(
        deleteSuperAdmin({
          data: { _id: values.data._id, is_deleted: true },
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SUPER_ADMIN_DELETE_SUCCESS);
            getSuperAdminList();
          },
          failureCb: () => {
            toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.SUPER_ADMIN_DELETE_FAIL);
          }
        })
      );
    },
    [dispatch, getSuperAdminList]
  );

  const openSuperAdminAddModal = () => {
    props.history.push(PROTECTED_ROUTES.createSuperAdmin);
  };

  const searchText = useRef<string>('');
  const handleSearch = useCallback(
    (search: string) => {
      searchText.current = search;
      dispatch(
        fetchSuperAdminsRequest({
          skip: 0,
          limit: APPCONSTANTS.SUPERADMINS_PER_PAGE,
          search,
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SUPERADMIN_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch]
  );

  const columnDefs = useMemo(
    () => [
      {
        id: 1,
        name: 'name',
        label: 'Name',
        cellFormatter: (user: ISuperAdminUser) => `${user.first_name} ${user.last_name}`
      },
      {
        id: 2,
        name: 'email',
        label: 'Email ID'
      },
      {
        id: 3,
        name: 'phone_number',
        label: 'Phone Number'
      }
    ],
    []
  );

  return (
    <div className='row g-dot625'>
      <div className='col-12'>
        <DetailCard
          header='Super Admin List'
          buttonLabel='Add Super Admin'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openSuperAdminAddModal}
        >
          <CustomTable
            loading={loading}
            rowData={superAdmins}
            columnsDef={columnDefs}
            isEdit={true}
            isDelete={true}
            onDeleteClick={handleAdminDeleteClick}
            confirmationTitle={APPCONSTANTS.SUPER_ADMIN_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.SUPER_ADMIN_DELETE_TITLE}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default SuperAdmin;
