import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import { fetchSuperAdminsRequest } from '../../store/superAdmin/actions';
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

  useEffect(() => {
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
        name: 'view_reports',
        label: 'View Reports',
        cellFormatter: (user: ISuperAdminUser) => (user.is_report_admin ? 'Yes' : 'No')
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
          <CustomTable loading={loading} rowData={superAdmins} columnsDef={columnDefs} isEdit={true} isDelete={true} />
        </DetailCard>
      </div>
    </div>
  );
};

export default SuperAdmin;
