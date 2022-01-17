import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import IconGlobal from '../../assets/images/icon-global.svg';
// import IconReport from '../../assets/images/icon-report.svg';
import IconAdmin from '../../assets/images/icon-admin.svg';
import IconDeactivated from '../../assets/images/icon-deactivated.svg';
import IconLegal from '../../assets/images/icon-legal.svg';
import IconProfile from '../../assets/images/icon-profile.svg';
import { PROTECTED_ROUTES } from '../../constants/route';
import { roleType } from '../../store/user/types';
import APPCONSTANTS from '../../constants/appConstants';
import { formDataIdSelector, tenantIdSelector } from '../../store/user/selectors';

import styles from './Header.module.scss';

interface IUserMenuItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

interface IUserMenuProps {
  role: roleType;
}

const { ROLES } = APPCONSTANTS;

const UserMenu = ({ role }: IUserMenuProps) => {
  const formDataId = useSelector(formDataIdSelector);
  const tenantId = useSelector(tenantIdSelector);
  const menus = [
    // {
    //   label: 'Global Summary',
    //   icon: IconGlobal,
    //   route: '',
    //   roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN]
    // },
    {
      label: 'Super Admins',
      icon: IconAdmin,
      route: PROTECTED_ROUTES.superAdmin,
      roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN]
    },
    {
      label: 'Region Details',
      icon: IconGlobal,
      route: PROTECTED_ROUTES.regionSummary.replace(':regionId', formDataId).replace(':tenantId', tenantId),
      roles: [ROLES.REGION_ADMIN]
    },
    {
      label: 'Account Details',
      icon: IconGlobal,
      route: PROTECTED_ROUTES.accountSummary.replace(':accountId', formDataId).replace(':tenantId', tenantId),
      roles: [ROLES.ACCOUNT_ADMIN]
    },
    {
      label: 'Operating Unit Details',
      icon: IconGlobal,
      route: PROTECTED_ROUTES.OUSummary.replace(':OUId', formDataId).replace(':tenantId', tenantId),
      roles: [ROLES.OPERATING_UNIT_ADMIN]
    },
    // {
    //   label: 'Reports',
    //   icon: IconReport,
    //   route: '',
    //   roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN]
    // },
    {
      label: 'Deactivated Records',
      icon: IconDeactivated,
      route: PROTECTED_ROUTES.deactivatedRecords,
      roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN, ROLES.REGION_ADMIN]
    },
    {
      label: 'Legal Terms',
      icon: IconLegal,
      route: PROTECTED_ROUTES.legalTerms,
      roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN, ROLES.REGION_ADMIN, ROLES.ACCOUNT_ADMIN]
    },
    {
      label: 'My Profile',
      icon: IconProfile,
      route: PROTECTED_ROUTES.profile,
      roles: Object.values(ROLES)
    }
  ];
  const permittedMenus = menus.filter(({ roles }) => roles?.includes(role));
  return (
    <>
      {permittedMenus.map(({ label, icon, route }: IUserMenuItem, key) => (
        <NavLink to={route} key={`label_${key}`} activeClassName='no-pointer-events' exact={true}>
          <div
            className={`dropdown-item px-dot875 py-dot75 pointer \
              d-flex align-items-center ${styles.navbarDropdownItem}`}
          >
            <div className={`${styles.iconWrapper} me-dot75 d-flex align-items-center justify-content-center`}>
              <img src={icon} alt={label} width={16} height={16} />
            </div>
            {label}
          </div>
        </NavLink>
      ))}
    </>
  );
};

export default UserMenu;
