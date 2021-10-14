import { useMemo } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';
import HomeIcon from '../../assets/images/home.svg';
import { PROTECTED_ROUTES } from '../../constants/route';
import SideMenu from '../sideMenu/SideMenu';
import styles from './AppLayout.module.scss';

interface IAppLayout {
  children: string | React.ReactElement | React.ReactElement[];
}

const routesWithSideMenu = [
  PROTECTED_ROUTES.accountByRegion,

  PROTECTED_ROUTES.accountAdminByRegion,

  PROTECTED_ROUTES.ouByRegion,
  PROTECTED_ROUTES.ouByAccount,

  PROTECTED_ROUTES.ouAdminByRegion,
  PROTECTED_ROUTES.ouAdminByAccount,

  PROTECTED_ROUTES.siteByRegion,
  PROTECTED_ROUTES.siteByAccount,
  PROTECTED_ROUTES.siteByOu,

  PROTECTED_ROUTES.groupByRegion,
  PROTECTED_ROUTES.groupByAccount,
  PROTECTED_ROUTES.groupByOu,
  PROTECTED_ROUTES.groupBySite,

  PROTECTED_ROUTES.userByRegion,
  PROTECTED_ROUTES.userByAccount,
  PROTECTED_ROUTES.userByOu,
  PROTECTED_ROUTES.userBySite,

  PROTECTED_ROUTES.regionSummary,
  PROTECTED_ROUTES.accountSummary,
  PROTECTED_ROUTES.ouSummary,
  PROTECTED_ROUTES.siteSummary,

  PROTECTED_ROUTES.workflowByRegion,
  PROTECTED_ROUTES.workflowByAccount,

  PROTECTED_ROUTES.medicationByRegion,

  PROTECTED_ROUTES.labTestByRegion
];

export const AppLayout = ({ children }: IAppLayout) => {
  const { pathname } = useLocation();
  const isSideMenuEnabled = useMemo(
    () =>
      Boolean(
        routesWithSideMenu.find((route) =>
          matchPath(pathname, { path: route, exact: true })
        )
      ),
    [pathname]
  );
  return (
    <div
      className={`${styles.layout} ${
        isSideMenuEnabled ? 'py-1dot875 px-3dot125' : ''
      } d-flex justify-content-center`}
    >
      <div className={styles.contentCenter}>
        {isSideMenuEnabled ? (
          <header
            className={`${styles.header} mb-dot75 page-title d-flex align-items-center`}
          >
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.region}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Home
          </header>
        ) : null}
        <div className='row gx-1dot25'>
          {isSideMenuEnabled ? (
            <div className={`col-auto ${styles.sidemenu}`}>
              <SideMenu />
            </div>
          ) : null}
          <div className={`col ${isSideMenuEnabled ? '' : 'w-100'}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
