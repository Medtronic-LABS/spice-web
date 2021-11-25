import { useEffect, useMemo, useState } from 'react';
import { matchPath, NavLink, useLocation } from 'react-router-dom';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import sessionStorageServices from '../../global/sessionStorageServices';

import styles from './SideMenu.module.scss';

interface ISideMenuItem {
  label: string;
  route: string;
  collapsible?: boolean;
}

interface ISideMenuProps {
  className?: string;
}

const regionRoutes = [
  {
    label: 'Summary & Admin/s',
    route: PROTECTED_ROUTES.regionSummary,
    collapsible: false
  },
  {
    label: 'Manage Workflow',
    route: PROTECTED_ROUTES.workflowByRegion,
    collapsible: false,
    disabled: true
  },
  {
    label: 'Medication Database',
    route: PROTECTED_ROUTES.medicationByRegion,
    collapsible: false,
    disabled: false
  },
  {
    label: 'Lab Test Database',
    route: PROTECTED_ROUTES.labTestByRegion,
    collapsible: false,
    disabled: true
  },
  {
    label: 'Account/s',
    route: PROTECTED_ROUTES.accountByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'Account Admin/s',
    route: PROTECTED_ROUTES.accountAdminByRegion,
    collapsible: true
  },
  {
    label: 'Operating Unit/s',
    route: PROTECTED_ROUTES.ouByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'OU Admin/s',
    route: PROTECTED_ROUTES.ouAdminByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'Site/s',
    route: PROTECTED_ROUTES.siteByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'User/s',
    route: PROTECTED_ROUTES.userByRegion,
    collapsible: true,
    disabled: true
  },
  {
    label: 'Group/s',
    route: PROTECTED_ROUTES.groupByRegion,
    collapsible: true,
    disabled: true
  }
];

const accountRoutes = [
  {
    label: 'Summary & Admin/s',
    route: PROTECTED_ROUTES.accountSummary,
    disabled: true
  },
  {
    label: 'Manage Workflow',
    route: PROTECTED_ROUTES.workflowByAccount,
    disabled: true
  },
  {
    label: 'Operating Unit/s',
    route: PROTECTED_ROUTES.ouByAccount
  },
  {
    label: 'OU Admin/s',
    route: PROTECTED_ROUTES.ouAdminByAccount,
    disabled: true
  },
  { label: 'Site/s', route: PROTECTED_ROUTES.siteByAccount, disabled: true, collapsible: true },
  { label: 'User/s', route: PROTECTED_ROUTES.userByAccount, disabled: true, collapsible: true },
  { label: 'Group/s', route: PROTECTED_ROUTES.groupByAccount, disabled: true, collapsible: true }
];

const ouRoutes = [
  {
    label: 'Summary & Admin/s',
    route: PROTECTED_ROUTES.ouSummary,
    disabled: true
  },
  { label: 'Site/s', route: PROTECTED_ROUTES.siteByOu, disabled: true },
  { label: 'User/s', route: PROTECTED_ROUTES.userByOu, disabled: true },
  { label: 'Group/s', route: PROTECTED_ROUTES.groupByOu, disabled: true }
];

const siteRoutes = [
  { label: 'Summary & Admin/s', route: PROTECTED_ROUTES.siteSummary },
  { label: 'User/s', route: PROTECTED_ROUTES.userBySite },
  { label: 'Group/s', route: PROTECTED_ROUTES.groupBySite, disabled: true }
];

const superAdminRoutes = [
  { label: 'Super Admins', route: PROTECTED_ROUTES.superAdmin },
  { label: 'User/s', route: '', disabled: true },
  { label: 'Group/s', route: '', disabled: true }
];

const SideMenu = ({ className }: ISideMenuProps) => {
  const { pathname } = useLocation();

  // sidemenu collapse state handling
  const [isCollapsed, setIsCollapsed] = useState(
    sessionStorageServices.getItem(APPCONSTANTS.IS_SIDEMENU_COLLAPSED) !== 'false'
  );
  useEffect(() => {
    sessionStorageServices.setItem(APPCONSTANTS.IS_SIDEMENU_COLLAPSED, isCollapsed);
  }, [isCollapsed]);

  const { regionId, regionTenantId } = useMemo(() => {
    const matchedRoute = regionRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }));
    if (matchedRoute) {
      const params = matchPath(pathname, { path: matchedRoute.route, exact: true })?.params as any;
      return { regionId: params?.regionId, regionTenantId: params?.tenantId };
    }
    return {};
  }, [pathname]);

  const { siteId, siteTenantId } = useMemo(() => {
    const matchedRoute = siteRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }));
    if (matchedRoute) {
      const params = matchPath(pathname, { path: matchedRoute.route, exact: true })?.params as any;
      return { siteId: params?.siteId, siteTenantId: params?.tenantId };
    }
    return {};
  }, [pathname]);

  const { accountId, accountTenantId } = useMemo(() => {
    const matchedRoute = accountRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }));
    if (matchedRoute) {
      const params = matchPath(pathname, { path: matchedRoute.route, exact: true })?.params as any;
      return { accountId: params?.accountId, accountTenantId: params?.tenantId };
    }
    return {};
  }, [pathname]);

  const { ouId, ouTenantId } = useMemo(() => {
    const matchedRoute = ouRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }));
    if (matchedRoute) {
      const params = matchPath(pathname, { path: matchedRoute.route, exact: true })?.params as any;
      return { ouId: params?.ouId, ouTenantId: params?.tenantId };
    }
    return {};
  }, [pathname]);

  const isSuperAdminDirectRoute = useMemo(
    () => Boolean(superAdminRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }))),
    [pathname]
  );

  const [collapsibleMenus, nonCollapsibleMenus] = useMemo(() => {
    const collapsibleItems: ISideMenuItem[] = [];
    const nonCollapsibleItems: ISideMenuItem[] = [];
    let choosenRoutes: ISideMenuItem[] = [];
    const pathParams: Array<[string, string]> = [];
    if (regionId && regionTenantId) {
      choosenRoutes = [...regionRoutes];
      pathParams.push([':regionId', regionId], [':tenantId', regionTenantId]);
    }
    if (accountId && accountTenantId) {
      choosenRoutes = [...accountRoutes];
      pathParams.push([':accountId', accountId], [':tenantId', accountTenantId]);
    }
    if (ouId && ouTenantId) {
      choosenRoutes = [...ouRoutes];
      pathParams.push([':ouId', ouId], [':tenantId', ouTenantId]);
    }
    if (siteId && siteTenantId) {
      choosenRoutes = [...siteRoutes];
      pathParams.push([':siteId', siteId], [':tenantId', siteTenantId]);
    }
    if (isSuperAdminDirectRoute) {
      choosenRoutes = superAdminRoutes;
    }
    choosenRoutes.forEach((menu: ISideMenuItem) => {
      menu = { ...menu };
      pathParams.forEach(([paramName, paramValue]) => {
        menu.route = menu.route.replace(paramName, paramValue);
      });
      if (menu.collapsible) {
        collapsibleItems.push(menu);
      } else {
        nonCollapsibleItems.push(menu);
      }
    });
    return [collapsibleItems, nonCollapsibleItems];
  }, [
    regionId,
    regionTenantId,
    accountId,
    accountTenantId,
    siteId,
    siteTenantId,
    ouId,
    ouTenantId,
    isSuperAdminDirectRoute
  ]);

  return (
    <div className={`${styles.sideMenu} py-dot25 ${className}`}>
      {nonCollapsibleMenus.map(({ label, route, disabled }: any, i: number) => {
        const isActive = matchPath(pathname, { exact: true, path: route });
        return (
          <NavLink
            to={route}
            key={`label_${i}`}
            className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem} ${
              isActive ? styles.selected : ''
            } ${disabled ? 'no-pointer-events' : ''}`}
          >
            {label}
          </NavLink>
        );
      })}
      {collapsibleMenus.length && isCollapsed ? (
        <div
          className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem}`}
          onClick={() => setIsCollapsed(false)}
        >
          Show More
        </div>
      ) : null}
      {isCollapsed
        ? null
        : collapsibleMenus.map(({ label, route, disabled }: any, i: number) => {
            const isActive = matchPath(pathname, { exact: true, path: route });
            return (
              <NavLink
                to={route}
                key={`label_${i}`}
                className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem} ${
                  isActive ? styles.selected : ''
                } ${disabled ? 'no-pointer-events' : ''}`}
              >
                {label}
              </NavLink>
            );
          })}
      {collapsibleMenus.length && !isCollapsed ? (
        <div
          className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem}`}
          onClick={() => setIsCollapsed(true)}
        >
          Show Less
        </div>
      ) : null}
    </div>
  );
};

export default SideMenu;
