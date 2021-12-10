import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { matchPath, useLocation } from 'react-router-dom';
import { PROTECTED_ROUTES } from '../../constants/route';
import { initializingSelector } from '../../store/user/selectors';
import { stopPropogation } from '../../utils/commonUtils';
import Breadcrumb from '../breadcrumb/Breadcrumb';
import SideMenu from '../sideMenu/SideMenu';
import styles from './AppLayout.module.scss';

interface IAppLayout {
  children: string | React.ReactElement | React.ReactElement[];
}

const routesWithoutSideMenu = [
  PROTECTED_ROUTES.regionDashboard,
  PROTECTED_ROUTES.accountDashboard,
  PROTECTED_ROUTES.ouDashboard,

  PROTECTED_ROUTES.createRegion,
  PROTECTED_ROUTES.createAccountByRegion,
  PROTECTED_ROUTES.createOuByRegion,
  PROTECTED_ROUTES.createOuByAccount,
  PROTECTED_ROUTES.createSiteByRegion,
  PROTECTED_ROUTES.createSiteByAccount,
  PROTECTED_ROUTES.createSiteByOU,
  PROTECTED_ROUTES.createMedication,
  PROTECTED_ROUTES.createLabTest,
  PROTECTED_ROUTES.createSuperAdmin
];

const routesWithoutBreadcrumb = [
  PROTECTED_ROUTES.regionDashboard,
  PROTECTED_ROUTES.accountDashboard,
  PROTECTED_ROUTES.ouDashboard
];

export const AppLayout = ({ children }: IAppLayout) => {
  const { pathname } = useLocation();
  const isSideMenuDisabled = useMemo(
    () => Boolean(routesWithoutSideMenu.find((route) => matchPath(pathname, { path: route, exact: true }))),
    [pathname]
  );

  const isBreadcrumbDisabled = useMemo(
    () => Boolean(routesWithoutBreadcrumb.find((route) => matchPath(pathname, { path: route, exact: true }))),
    [pathname]
  );

  const initializingApp = useSelector(initializingSelector);

  // menu toggling in low resolution device
  const menuEnabledResolution = 1100;
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isMenuTogglable, setIsMenuTogglable] = useState(window.innerWidth <= menuEnabledResolution);

  useEffect(() => {
    function onResize() {
      const nxtIsMenuTogglable = window.innerWidth <= 1100;
      if (isMenuTogglable !== nxtIsMenuTogglable) {
        setIsMenuTogglable(nxtIsMenuTogglable);
        setIsMenuVisible(false);
      }
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isMenuTogglable]);
  useEffect(() => {
    function closeMenuOnBlur() {
      setIsMenuVisible(false);
    }
    if (isMenuTogglable && isMenuVisible) {
      window.addEventListener('click', closeMenuOnBlur);
      return () => window.removeEventListener('click', closeMenuOnBlur);
    }
  }, [isMenuTogglable, isMenuVisible]);

  return (
    <div
      className={`position-relative ${isBreadcrumbDisabled ? '' : 'py-1dot875'} ${styles.layout} ${
        isSideMenuDisabled ? '' : 'px-3dot125'
      } d-flex justify-content-center`}
    >
      {!initializingApp && (
        <div className={`px-md-3 px-1  ${styles.contentCenter}`}>
          {!isBreadcrumbDisabled && (
            <header className={`${styles.header} mb-1dot375 d-flex align-items-center`}>
              {isMenuTogglable && !isSideMenuDisabled && (
                <div
                  className={`me-dot5 ${styles.menuIcon} ${isMenuVisible ? styles.visible : ''}`}
                  onClick={(e) => {
                    stopPropogation(e);
                    setIsMenuVisible((prevState) => !prevState);
                  }}
                >
                  <div />
                  <div />
                  <div />
                </div>
              )}
              <Breadcrumb />
            </header>
          )}
          <div className={`row gx-1dot25 ${styles.body}`}>
            {!isSideMenuDisabled && (
              <div
                className={`col-auto ${styles.sidemenu} ${isMenuTogglable && styles.togglable} ${
                  isMenuVisible ? styles.visible : ''
                }`}
                onClick={stopPropogation}
              >
                <SideMenu className={styles.customSidemenuClass} />
              </div>
            )}
            <div className={`col ${isSideMenuDisabled ? 'w-100' : ''}`}>{children}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
