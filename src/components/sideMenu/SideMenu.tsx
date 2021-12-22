import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { matchPath, NavLink, useLocation } from 'react-router-dom';

import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import sessionStorageServices from '../../global/sessionStorageServices';
import { roleSelector } from '../../store/user/selectors';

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
    label: 'Summary & Admin',
    route: PROTECTED_ROUTES.regionSummary,
    collapsible: false
  },
  // todo: need to work on this functionality later
  // {
  //   label: 'Manage Workflow',
  //   route: PROTECTED_ROUTES.workflowByRegion,
  //   collapsible: false,
  //   disabled: true
  // },
  {
    label: 'Medication Database',
    route: PROTECTED_ROUTES.medicationByRegion,
    collapsible: false,
    disabled: false
  },
  {
    label: 'Lab Test Database',
    route: PROTECTED_ROUTES.labTestByRegion,
    collapsible: false
  },
  {
    label: 'Account',
    route: PROTECTED_ROUTES.accountByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'Account Admin',
    route: PROTECTED_ROUTES.accountAdminByRegion,
    collapsible: true
  },
  {
    label: 'Operating Unit',
    route: PROTECTED_ROUTES.ouByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'OU Admin',
    route: PROTECTED_ROUTES.ouAdminByRegion,
    collapsible: true
  },
  {
    label: 'Site',
    route: PROTECTED_ROUTES.siteByRegion,
    collapsible: true,
    disabled: false
  },
  {
    label: 'User',
    route: PROTECTED_ROUTES.userByRegion,
    collapsible: true
  }
  // todo: need to work on this functionality later
  // {
  //   label: 'Group',
  //   route: PROTECTED_ROUTES.groupByRegion,
  //   collapsible: true,
  //   disabled: true
  // }
];

const accountRoutes = [
  {
    label: 'Summary & Admin',
    route: PROTECTED_ROUTES.accountSummary
  },
  {
    label: 'Manage Workflow',
    route: PROTECTED_ROUTES.workflowByAccount,
    disabled: true
  },
  {
    label: 'Operating Unit',
    route: PROTECTED_ROUTES.ouByAccount
  },
  {
    label: 'OU Admin',
    route: PROTECTED_ROUTES.ouAdminByAccount
  },
  { label: 'Site', route: PROTECTED_ROUTES.siteByAccount, collapsible: true },
  { label: 'User', route: PROTECTED_ROUTES.userByAccount, collapsible: true },
  { label: 'Group', route: PROTECTED_ROUTES.groupByAccount, disabled: true, collapsible: true }
];

const ouRoutes = [
  {
    label: 'Summary & Admin',
    route: PROTECTED_ROUTES.ouSummary
  },
  { label: 'Site', route: PROTECTED_ROUTES.siteByOu },
  { label: 'User', route: PROTECTED_ROUTES.userByOu },
  { label: 'Group', route: PROTECTED_ROUTES.groupByOu, disabled: true }
];

const siteRoutes = [
  { label: 'Summary & Admin', route: PROTECTED_ROUTES.siteSummary },
  { label: 'Group', route: PROTECTED_ROUTES.groupBySite, disabled: true }
];

const settingsRoutes = [
  { label: 'My Profile', route: PROTECTED_ROUTES.profile },
  { label: 'Super Admin', route: PROTECTED_ROUTES.superAdmin },
  { label: 'Deactivated Records', route: PROTECTED_ROUTES.deactivatedRecords },
  { label: 'Legal Terms', route: PROTECTED_ROUTES.legalTerms, disabled: true }
];

const SideMenu = ({ className }: ISideMenuProps) => {
  const { pathname } = useLocation();

  const role = useSelector(roleSelector);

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

  const isSettingsRoutes = useMemo(
    () => Boolean(settingsRoutes.find(({ route }) => matchPath(pathname, { path: route, exact: true }))),
    [pathname]
  );

  const [collapsibleMenus, nonCollapsibleMenus] = useMemo(() => {
    const collapsibleItems: ISideMenuItem[] = [];
    const nonCollapsibleItems: ISideMenuItem[] = [];
    let choosenRoutes: ISideMenuItem[] = [];
    const pathParams: Array<[string, string]> = [];
    if (regionId && regionTenantId) {
      choosenRoutes = [...(role === APPCONSTANTS.ROLES.REGION_ADMIN ? regionRoutes.slice(0, 4) : regionRoutes)];
      pathParams.push([':regionId', regionId], [':tenantId', regionTenantId]);
    }
    if (accountId && accountTenantId) {
      choosenRoutes = [...(role === APPCONSTANTS.ROLES.ACCOUNT_ADMIN ? accountRoutes.slice(0, 2) : accountRoutes)];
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
    if (isSettingsRoutes) {
      choosenRoutes = [
        ...(role === APPCONSTANTS.ROLES.SUPER_ADMIN || role === APPCONSTANTS.ROLES.SUPER_USER
          ? settingsRoutes
          : settingsRoutes.filter(({ route }) => route !== PROTECTED_ROUTES.superAdmin))
      ];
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
    isSettingsRoutes,
    role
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
      {!isCollapsed &&
        collapsibleMenus.map(({ label, route, disabled }: any, i: number) => {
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
      {!!collapsibleMenus.length && (
        <div
          className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem} ${styles.showMore}`}
          onClick={(e) => {
            e.stopPropagation(); // to prevent menu closing in low resolution devices
            setIsCollapsed((prev) => !prev);
          }}
        >
          {isCollapsed ? 'Show More' : 'Show Less'}
        </div>
      )}
    </div>
  );
};

export default SideMenu;
