import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { matchPath, useLocation } from 'react-router';
import HomeIcon from '../../assets/images/home.svg';
import { PROTECTED_ROUTES } from '../../constants/route';
import { useSelector } from 'react-redux';
import { getRegionDetailSelector } from '../../store/region/selectors';
import { accountSelector } from '../../store/account/selectors';
import { operatingUnitSelector } from '../../store/operatingUnit/selectors';
import { siteSelector } from '../../store/site/selectors';

import styles from './Breadcrumb.module.scss';

const role: 'superAdmin' | 'regionAdmin' | 'acountAdmin' | 'ouAdmin' =
  'superAdmin';

const home = {
  superAdmin: PROTECTED_ROUTES.region,
  regionAdmin: PROTECTED_ROUTES.account,
  acountAdmin: PROTECTED_ROUTES.ou,
  ouAdmin: PROTECTED_ROUTES.site
};

/**
 * Dynamic breadcrumb for application
 * @returns {React.ReactElement}
 */
const Breadrumb = () => {
  const { pathname } = useLocation();
  const region = useSelector(getRegionDetailSelector);
  const account = useSelector(accountSelector);
  const operatingUnit = useSelector(operatingUnitSelector);
  const site = useSelector(siteSelector);

  const activeRoute = useMemo(
    () =>
      Object.values(PROTECTED_ROUTES).find((route) =>
        Boolean(matchPath(pathname, { path: route, exact: true }))
      ) || '',
    [pathname]
  );

  const sections = useMemo(() => {
    const result = [];
    const showSite = activeRoute.includes(':siteId');
    const showOu = showSite || activeRoute.includes(':ouId');
    const showAccount = showOu || activeRoute.includes(':accountId');
    const showRegion = showAccount || activeRoute.includes(':regionId');
    if (region?.name && showRegion) {
      result.push({
        label: region.name,
        route: PROTECTED_ROUTES.regionSummary.replace(':regionId', region._id),
        active: activeRoute.includes(':regionId')
      });
    }
    if (account?.name && showAccount) {
      result.push({
        label: account.name,
        route: PROTECTED_ROUTES.accountSummary.replace(
          ':accountId',
          account._id
        ),
        active: activeRoute.includes(':accountId')
      });
    }
    if (operatingUnit?.name && showOu) {
      result.push({
        label: operatingUnit.name,
        route: PROTECTED_ROUTES.ouSummary.replace(':ouId', operatingUnit._id),
        active: activeRoute.includes(':operatingUnitId')
      });
    }
    if (site?.name && showSite) {
      result.push({
        label: site.name,
        route: PROTECTED_ROUTES.siteSummary.replace(':siteId', site._id),
        active: activeRoute.includes(':siteId')
      });
    }
    return result;
  }, [region, account, operatingUnit, site, activeRoute]);

  return (
    <div className={`${styles.breadcrumb} d-flex align-items-center`}>
      <Link
        className={`${styles.homeIcon} d-inline-flex align-items-center justify-content-center me-dot75 lh-0`}
        to={home[role]}
      >
        <img className='d-inline-block' src={HomeIcon} alt='Home' />
      </Link>
      <div className='d-inline-flex align-items-center justify-content-center'>
        {sections.length ? (
          sections.map(({ label, route, active }, i) => (
            <span key={label}>
              {i ? <span className='mx-dot25'>/</span> : null}
              <Link
                to={route}
                className={`${styles.breadcrumbLink} ${
                  active
                    ? 'fs-1dot5 primary-title fw-bold no-pointer-events'
                    : ''
                }`}
              >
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

export default Breadrumb;
