import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { matchPath, useLocation } from 'react-router-dom';
import { PROTECTED_ROUTES } from '../../constants/route';
import { initializingSelector } from '../../store/user/selectors';
import { stopPropogation } from '../../utils/commonUtils';
import Breadcrumb, { ICustomBreadcrumb } from '../breadcrumb/Breadcrumb';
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

  PROTECTED_ROUTES.labTestByRegion,

  PROTECTED_ROUTES.superAdmin
];

const routesWithoutSideMenu = [
  { path: PROTECTED_ROUTES.createMedication, pageTitle: 'Add Medication' },
  { path: PROTECTED_ROUTES.addLabTest, pageTitle: 'Add Lab Test' }
];

export const AppLayout = ({ children }: IAppLayout) => {
  const { pathname } = useLocation();
  const isSideMenuEnabled = useMemo(
    () => Boolean(routesWithSideMenu.find((route) => matchPath(pathname, { path: route, exact: true }))),
    [pathname]
  );

  const foundCurrentRoute = useMemo(
    () => routesWithoutSideMenu.find((route) => matchPath(pathname, { path: route.path, exact: true })),
    [pathname]
  );
  const isOnlyBreadcrumb = useMemo(() => Boolean(foundCurrentRoute), [foundCurrentRoute]);

  const customBreadcrumb: ICustomBreadcrumb[] = useMemo(
    () =>
      isOnlyBreadcrumb && foundCurrentRoute
        ? [
            {
              label: foundCurrentRoute.pageTitle,
              route: '',
              active: true
            }
          ]
        : [],
    [foundCurrentRoute, isOnlyBreadcrumb]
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
      className={`position-relative ${styles.layout} ${
        isSideMenuEnabled || isOnlyBreadcrumb ? 'py-1dot875 px-3dot125' : ''
      } d-flex justify-content-center`}
    >
      {initializingApp ? null : (
        <div className={`px-md-3 px-1 ${styles.contentCenter}`}>
          {isSideMenuEnabled || isOnlyBreadcrumb ? (
            <header className={`${styles.header} mb-1dot375 d-flex align-items-center`}>
              {isMenuTogglable && (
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
              <Breadcrumb custom={customBreadcrumb} />
            </header>
          ) : null}
          <div className={`row gx-1dot25 ${styles.body}`}>
            {isSideMenuEnabled && !isOnlyBreadcrumb ? (
              <div
                className={`col-auto ${styles.sidemenu} ${isMenuTogglable && styles.togglable} ${
                  isMenuVisible ? styles.visible : ''
                }`}
                onClick={stopPropogation}
              >
                <SideMenu className={styles.customSidemenuClass} />
              </div>
            ) : null}
            <div className={`col ${isSideMenuEnabled ? '' : 'w-100'}`}>{children}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
