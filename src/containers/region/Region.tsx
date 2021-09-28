import { Link } from 'react-router-dom';
import { useRef, useState } from 'react';

import SummaryCard from '../../components/summaryCard/SummaryCard';
import Searchbar from '../../components/searchbar/Searchbar';
import { useLoadMorePagination } from '../../hooks/pagination';
import CaretDownIcon from '../../assets/images/caret-down-white.svg';
import CountryIndiaIcon from '../../assets/images/in.svg';
import CountryKenyaIcon from '../../assets/images/kenya.svg';

import styles from './Region.module.scss';

const Region = () => {
  const regionData = [
    {
      region: 'India',
      partOf: 'South Asia',
      img: CountryIndiaIcon,
      data: [
        {
          type: 'number',
          value: '02',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '04', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '05',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Kenya',
      partOf: 'East Africa',
      img: CountryKenyaIcon,
      data: [
        {
          type: 'number',
          value: '03',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '07', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '07',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Ghana',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '-',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    },
    {
      region: 'Union of Soviet Socialist Republics',
      partOf: 'West Africa',
      data: [
        {
          type: 'number',
          value: '01',
          label: 'Account/s',
          disableEllipsis: true,
          route: '#'
        },
        { type: 'number', value: '03', label: 'Operating Unit/s', route: '#' },
        {
          type: 'number',
          value: '02',
          label: 'Site/s',
          disableEllipsis: true,
          route: '#'
        }
      ]
    }
  ];

  const [regions, setRegions] = useState([...regionData]);

  const dropdownTogglerId = useRef<string>(new Date().getTime().toString());

  const { isLastPage, loadMore } = useLoadMorePagination({
    total: 30,
    itemsPerPage: 10,
    onLoadMore: () => {
      setRegions([...regions, ...regionData]);
    },
    defaultPage: 1
  });

  return (
    <div className={styles.regionContainer}>
      <div className={styles.regionsList}>
        <div className={`row mx-auto ${styles.regionListWrapper}`}>
          <div
            className={`col-12 d-flex align-items-sm-center align-items-start flex-sm-row flex-column ${styles.regionHeader}`}
          >
            <h4 className='page-title mb-sm-0 mb-dot5'>Regions</h4>
            <span className='ms-sm-auto mb-sm-0 mb-1'>
              <Searchbar placeholder='Search Region' />
            </span>
            <button
              className={`dropdown-toggle primary-btn d-flex align-items-center ms-sm-1dot5 py-dot625 ps-dot75 pe-1 ${styles.createNewButton}`}
              id={dropdownTogglerId.current}
              data-bs-toggle='dropdown'
              aria-expanded='false'
            >
              <img className='me-dot875' src={CaretDownIcon} alt='caret-down' />
              Create New
            </button>
            <ul
              className={`dropdown-menu dropdown-menu-start highlight-small-text ${styles.createNewDropdown}`}
              aria-labelledby={dropdownTogglerId.current}
            >
              <li>
                <Link
                  className='dropdown-item d-flex align-items-center'
                  to='/'
                >
                  Super Admin
                </Link>
              </li>
              <li>
                <Link
                  className={`dropdown-item d-flex align-items-center ${styles.dropdownItem}`}
                  to='/'
                >
                  Region
                </Link>
              </li>
            </ul>
          </div>
          {regions.map(({ data, ...regionInfo }, i) => (
            <div
              key={`region${i}`}
              className={`col-lg-6 col-12 mx-lg-0 mx-auto ${styles.regionWrapper}`}
            >
              <SummaryCard
                key={`region${i}`}
                data={data as any}
                regionInfo={regionInfo}
              />
            </div>
          ))}
          {!isLastPage && (
            <div className='col-12 text-center mt-3dot75'>
              <button
                className={`btn primary-btn ${styles.loadMoreBtn}`}
                onClick={loadMore}
              >
                Load More
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Region;
