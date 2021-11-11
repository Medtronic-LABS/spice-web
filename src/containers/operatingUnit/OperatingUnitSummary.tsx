import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';

import styles from './OperatingUnit.module.scss';

const data = [
  { label: 'Name', value: 'punjab' },
  { label: 'Email ID', value: 'punjab_support@apollo.com' },
  { label: 'Address', value: 'Chappar Chiri, Sector 93, Sahibzada Ajit Singh Nagar', colClassName: 'col-6' }
];

const columnsDef = [
  { id: 1, name: 'name', label: 'ADMIN NAME', align: 'left' as any },
  { id: 2, name: 'email', label: 'EMAIL ID', align: 'left' as any, width: '250px' },
  { id: 3, name: 'country', label: 'COUNTRY', align: 'left' as any },
  { id: 4, name: 'state', label: 'STATE', align: 'left' as any },
  { id: 5, name: 'contactNumber', label: 'CONTACT NUMBER', align: 'left' as any }
];

const rowData = [
  {
    name: 'Albert Flores',
    email: 'alma.lawson@example.com',
    country: 'India',
    state: 'Maharashtra',
    contactNumber: '+91 9840123456'
  },
  {
    name: 'Albert Flores',
    email: 'alma.lawson@example.com',
    country: 'India',
    state: 'Maharashtra',
    contactNumber: '+91 9840123456'
  },
  {
    name: 'Albert Flores',
    email: 'alma.lawson@example.com',
    country: 'India',
    state: 'Maharashtra',
    contactNumber: '+91 9840123456'
  },
  {
    name: 'Albert Flores',
    email: 'alma.lawson@example.com',
    country: 'India',
    state: 'Maharashtra',
    contactNumber: '+91 9840123456'
  },
  {
    name: 'Albert Flores',
    email: 'alma.lawson@example.com',
    country: 'India',
    state: 'Maharashtra',
    contactNumber: '+91 9840123456'
  }
];

const OperatingUnitSummary = () => {
  return (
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
                <div className='primary-title text-ellipsis'>{value}</div>
              </div>
            ))}
          </div>
        </DetailCard>
      </div>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Operating Unit Admin'
          header='Operating Unit Admins'
          onButtonClick={() => {
            /*button click handler*/
          }}
          className={styles.detailCard}
        >
          <CustomTable columnsDef={columnsDef} rowData={rowData} isEdit={true} isDelete={true} />
        </DetailCard>
      </div>
    </div>
  );
};

export default OperatingUnitSummary;
