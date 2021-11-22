import { useCallback, useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { fetchOperatingUnitDetail } from '../../store/operatingUnit/actions';
import { getOperatingUnitDetailSelector, operatingUnitLoadingSelector } from '../../store/operatingUnit/selectors';
import { IOperatingUnitAdmin } from '../../store/operatingUnit/types';
import toastCenter from '../../utils/toastCenter';

import styles from './OperatingUnit.module.scss';

const OperatingUnitSummary = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const ouDetail = useSelector(getOperatingUnitDetailSelector);
  const loading = useSelector(operatingUnitLoadingSelector);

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
      { label: 'Name', value: ouDetail.name },
      { label: 'Email ID', value: ouDetail.email },
      { label: 'Account', value: ouDetail.accounts?.name },
      { label: 'Address', value: ouDetail.address, colClassName: 'col-lg-8 col-sm-6' },
      { label: 'State', value: ouDetail.county?.name },
      { label: 'Pincode', value: ouDetail.pincode },
      { label: 'Manager Name', value: ouDetail.manager_name },
      { label: 'Manager Phone Number', value: ouDetail.manager_phone_number }
    ],
    [ouDetail]
  );

  const formatName = (user: IOperatingUnitAdmin) => `${user.first_name} ${user.last_name}`;
  const formatPhone = (user: IOperatingUnitAdmin) => {
    return `+${user?.country_code ? user.country_code : ''} ${user.phone_number}`;
  };

  const columnsDef = [
    { id: 1, name: 'first_name', label: 'ADMIN NAME', cellFormatter: formatName },
    { id: 2, name: 'email', label: 'EMAIL ID', width: '250px' },
    { id: 3, name: 'gender', label: 'GENDER' },
    { id: 5, name: 'phone_number', label: 'CONTACT NUMBER', cellFormatter: formatPhone }
  ];

  return (
    <>
      {loading && <Loader />}
      <div className='row g-dot625'>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Edit Operating Unit Details'
            isEdit={true}
            header='Operating Unit Summary'
            onButtonClick={() => {
              /*button click handler*/
            }}
            className={styles.detailCard}
          >
            <div className='row gy-2 p-1dot25'>
              {data.map(({ label, value, colClassName }) => (
                <div key={label} className={colClassName || 'col-lg-4 col-sm-6'}>
                  <div className='charcoal-grey-text'>{label}</div>
                  <div className='primary-title text-ellipsis'>{value || '--'}</div>
                </div>
              ))}
            </div>
          </DetailCard>
        </div>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Operating Unit Admin'
            header='Operating Unit Admins'
            isSearch={true}
            onSearch={handleSearch}
            onButtonClick={() => {
              /*button click handler*/
            }}
            className={styles.detailCard}
          >
            <CustomTable columnsDef={columnsDef} rowData={ouDetail.users || []} isEdit={true} isDelete={true} />
          </DetailCard>
        </div>
      </div>
    </>
  );
};

export default OperatingUnitSummary;
