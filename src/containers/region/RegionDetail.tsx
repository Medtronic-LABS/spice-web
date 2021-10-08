import React from 'react';
import { Link } from 'react-router-dom';

import styles from './Region.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';

// To remove on API integration
const regionUsers = [
  { name: 'Albert Flores', email: 'alma.lawson@example.com', state: 'Maharashtra', phone: '+91 9840123456', country: 'India' },
  { name: 'Albert Flores', email: 'alma.lawson@example.com', state: 'Maharashtra', phone: '+91 9840123456', country: 'India' },
  { name: 'Albert Flores', email: 'alma.lawson@example.com', state: 'Maharashtra', phone: '+91 9840123456', country: 'India' },
  { name: 'Albert Flores', email: 'alma.lawson@example.com', state: 'Maharashtra', phone: '+91 9840123456', country: 'India' }
];

/**
 * Shows the region detail
 * Provides search feature in admin
 * Provides edit feature for admin and region basic detail
 * @returns {React.ReactElement}
 */
const RegionDetail = (): React.ReactElement => {
  const handleSearch = (search: string) => {
    // TO-DO: Implement search functionality
  };

  return (
    <div className={`${styles.regionContainer} container-fluid`}>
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
                <div className={styles.value}>India</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Mobile Code</div>
                <div className={styles.value}>+91</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Algorithms</div>
                <div className={styles.value}>South Asia</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Geographic Fields</div>
                <div className={styles.value}>States and Districts</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Unit Measurements</div>
                <div className={styles.value}>Metric System</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Region Email ID</div>
                <div className={styles.value}>india_support@mdtlabs.com</div>
              </div>
            </div>
          </DetailCard>
          <div className='mt-1'>
            <DetailCard buttonLabel='Add Region Admin' header='Region Admins' isSearch={true}
              onSearch={handleSearch}>
              <CustomTable
                rowData={regionUsers}
                columnsDef={[
                  { id: 1, name: 'name', label: 'Name', width: '125px' },
                  { id: 2, name: 'email', label: 'Email ID', width: '220px' },
                  { id: 3, name: 'country', label: 'Country', width: '110px' },
                  { id: 4, name: 'state', label: 'state', width: '120px' },
                  { id: 5, name: 'phone', label: 'Contact Number', width: '140px' }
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

