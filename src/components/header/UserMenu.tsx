import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import IconGlobal from '../../assets/images/icon-global.svg';
// import IconReport from '../../assets/images/icon-report.svg';
// import IconDeactivated from '../../assets/images/icon-deactivated.svg';
// import IconLegal from '../../assets/images/icon-legal.svg';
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
    //   label: 'Reports',
    //   icon: IconReport,
    //   route: '',
    //   roles: [ROLES.SUPER_USER, ROLES.SUPER_ADMIN]
    // },
    {
      label: 'Region Details',
      icon: IconGlobal,
      route: PROTECTED_ROUTES.regionSummary.replace(':regionId', formDataId).replace(':tenantId', tenantId),
      roles: [ROLES.REGION_ADMIN]
    },
    {
      label: 'Settings',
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
          <div className={`dropdown-item pointer d-flex align-items-center ${styles.navbarDropdownItem}`}>
            <div className={`${styles.iconWrapper} d-flex align-items-center justify-content-center`}>
              <img src={icon} alt={label} width={14} height={15} />
            </div>
            {label}
          </div>
        </NavLink>
      ))}
    </>
  );
};

export default UserMenu;
