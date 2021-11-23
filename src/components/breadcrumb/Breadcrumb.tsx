import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { matchPath, useLocation } from 'react-router';
import HomeIcon from '../../assets/images/home.svg';
import { HOME_PAGE_BY_ROLE, PROTECTED_ROUTES } from '../../constants/route';
import { useSelector } from 'react-redux';
import { getRegionDetailSelector } from '../../store/region/selectors';
import { accountSelector } from '../../store/account/selectors';
import { getOperatingUnitDetailSelector } from '../../store/operatingUnit/selectors';
import { siteSelector } from '../../store/site/selectors';
import { roleSelector } from '../../store/user/selectors';

import styles from './Breadcrumb.module.scss';

export interface ICustomBreadcrumb {
  label: string;
  route: string;
  active: boolean;
}

/**
 * Dynamic breadcrumb for application
 * @returns {React.ReactElement}
 */
const Breadcrumb = ({ custom }: { custom?: ICustomBreadcrumb[] }): React.ReactElement => {
  const { pathname } = useLocation();
  const region = useSelector(getRegionDetailSelector);
  const account = useSelector(accountSelector);
  const operatingUnit = useSelector(getOperatingUnitDetailSelector);
  const site = useSelector(siteSelector);
  const { role } = useSelector(roleSelector);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const customBreadcrumb = custom?.length ? custom : [];

  const activeRoute = useMemo(
    () =>
      Object.values(PROTECTED_ROUTES).find((route) => Boolean(matchPath(pathname, { path: route, exact: true }))) || '',
    [pathname]
  );

  const sections = useMemo(
    (customSections: ICustomBreadcrumb[] = customBreadcrumb) => {
      const result = [];
      const showSite = activeRoute.includes(':siteId');
      const showOu = showSite || activeRoute.includes(':ouId');
      const showAccount = showOu || activeRoute.includes(':accountId');
      const showRegion = showAccount || activeRoute.includes(':regionId');
      if (region?.name && showRegion) {
        result.push({
          label: region.name,
          route: PROTECTED_ROUTES.regionSummary.replace(':regionId', region._id).replace(':tenantId', region.tenant_id),
          active: activeRoute.includes(':regionId') && !customSections.length
        });
      }
      if (account?.name && showAccount) {
        result.push({
          label: account.name,
          route: PROTECTED_ROUTES.accountSummary
            .replace(':accountId', account._id)
            .replace(':tenantId', account.tenant_id),
          active: activeRoute.includes(':accountId')
        });
      }
      if (operatingUnit?.name && showOu) {
        result.push({
          label: operatingUnit.name,
          route: PROTECTED_ROUTES.ouSummary
            .replace(':ouId', operatingUnit._id)
            .replace(':tenantId', operatingUnit.tenant_id),
          active: activeRoute.includes(':ouId')
        });
      }
      if (site?.name && showSite) {
        result.push({
          label: site.name,
          route: PROTECTED_ROUTES.siteSummary.replace(':siteId', site._id).replace(':tenantId', site.tenant_id),
          active: activeRoute.includes(':siteId')
        });
      }
      if (customSections?.length) {
        customSections.forEach((section) => {
          result.push({
            label: section.label,
            route: section.route,
            active: section.active
          });
        });
      }
      return result;
    },
    [region, account, operatingUnit, site, activeRoute, customBreadcrumb]
  );

  return (
    <div className={`${styles.breadcrumb} d-flex align-items-center`}>
      <Link
        className={`${styles.homeIcon} d-inline-flex align-items-center justify-content-center me-dot75 lh-0`}
        to={HOME_PAGE_BY_ROLE[role]}
      >
        <img className='d-inline-block' src={HomeIcon} alt='Home' />
      </Link>
      <div className='d-inline-flex align-items-center justify-content-center'>
        {sections.length ? (
          sections.map(({ label, route, active }, i) => (
            <span key={label} className={active ? 'fs-1dot5 primary-title fw-bold no-pointer-events' : ''}>
              {i ? <span className={`${styles.slash} subtle-color mx-dot25`}>/</span> : null}
              <Link to={route} className={`${styles.breadcrumbLink}`}>
                {label}
              </Link>
            </span>
          ))
        ) : (
          <span className='fs-1dot5 primary-title fw-bold'>Home</span>
        )}
      </div>
    </div>
  );
};

export default Breadcrumb;
