import React, { useEffect } from 'react';
import { Link, RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Region.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import { fetchRegionDetailReq } from '../../store/region/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { getRegionsLoadingSelector, getRegionDetailSelector } from '../../store/region/selectors';
import Loader from '../../components/loader/Loader';
import { IRegionAdmin } from '../../store/region/types';

interface IMatchParams {
  id: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Shows the region detail
 * Provides search feature in admin
 * Provides edit feature for admin and region basic detail
 * @returns {React.ReactElement}
 */
const RegionDetail = (props: IMatchProps): React.ReactElement => {
  const dispatch = useDispatch();
  const loading = useSelector(getRegionsLoadingSelector);
  const regionDetail = useSelector(getRegionDetailSelector);

  useEffect(() => {
    dispatch(
      fetchRegionDetailReq({
        tenantId: props.match.params.id,
        failureCb: (e) => {
            toastCenter.error(
              APPCONSTANTS.OOPS,
              APPCONSTANTS.REGION_DETAIL_FETCH_ERROR
            );
          }
      })
    );
  }, [dispatch, props.match.params.id]);

  const handleSearch = (search: string) => {
    dispatch(
    fetchRegionDetailReq({
      tenantId: props.match.params.id,
      searchParams: search,
      failureCb: (e) => {
          toastCenter.error(
            APPCONSTANTS.OOPS,
            APPCONSTANTS.SEARCH_USER_ERROR
          );
        }
    })
    );
  };

  const formatName = (user: IRegionAdmin) => {
    return `${user.first_name} ${user.last_name}`;
  };

  const formatPhone = (user: IRegionAdmin) => {
    return `${user.country_code} ${user.phone_number}`;
  };

  const formatCountry = () => {
    return regionDetail.name;
  };

  return (
    <div className={`${styles.regionContainer} container-fluid`}>
      {loading && <Loader />}
      <div className={`${styles.regionDetailWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
      <div className='page-title d-flex align-items-center'>
        <Link
          className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
          to={PROTECTED_ROUTES.region}
        >
          <img className='d-inline-block' src={HomeIcon} alt='Home' />
        </Link>
        Region Details
      </div>
      <div className='row'>
        <div className='col-lg-2'>Sidemenu</div>
        <div className='col-lg-10'>
          <DetailCard buttonLabel='Edit Region Details' isEdit={true} header='Region Summary'>
            <div className='row gy-1 p-1dot25'>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Name</div>
                <div className={styles.value}>{regionDetail.name}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Phone Number</div>
                <div className={styles.value}>{regionDetail.country_code} {regionDetail.phone_number}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Region Email ID</div>
                <div className={styles.value}>{regionDetail.email}</div>
              </div>
            </div>
          </DetailCard>
          <div className='mt-1'>
            <DetailCard buttonLabel='Add Region Admin' header='Region Admins' isSearch={true}
              onSearch={handleSearch}>
              <CustomTable
                rowData={regionDetail.users}
                columnsDef={[
                  { id: 1, name: 'first_name', label: 'Name', width: '125px', cellFormatter: formatName },
                  { id: 2, name: 'email', label: 'Email ID', width: '220px' },
                  { id: 3, name: 'country', label: 'Country', width: '110px', cellFormatter: formatCountry },
                  { id: 5, name: 'phone_number', label: 'Contact Number', width: '140px', cellFormatter: formatPhone }
                ]}
                isEdit={true}
                isDelete={true}
              />
            </DetailCard>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default RegionDetail;

