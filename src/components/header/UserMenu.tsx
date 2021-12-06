import { NavLink } from 'react-router-dom';
// import IconGlobal from '../../assets/images/icon-global.svg';
// import IconAdmin from '../../assets/images/icon-admin.svg';
// import IconReport from '../../assets/images/icon-report.svg';
// import IconDeactivated from '../../assets/images/icon-deactivated.svg';
// import IconLegal from '../../assets/images/icon-legal.svg';
// import IconProfile from '../../assets/images/icon-profile.svg';
// import { PROTECTED_ROUTES } from '../../constants/route';
import styles from './Header.module.scss';

interface IUserMenuItem {
  label: string;
  icon: string;
  route: string;
}

const SuperAdminRoutes: IUserMenuItem[] = [
  // {
  //   label: 'Global Summary',
  //   icon: IconGlobal,
  //   route: ''
  // },
  // {
  //   label: 'Super Admins',
  //   icon: IconAdmin,
  //   route: PROTECTED_ROUTES.superAdmin
  // },
  // {
  //   label: 'Reports',
  //   icon: IconReport,
  //   route: ''
  // },
  // {
  //   label: 'Deactivated Records',
  //   icon: IconDeactivated,
  //   route: ''
  // },
  // {
  //   label: 'Legal Terms',
  //   icon: IconLegal,
  //   route: ''
  // },
  // {
  //   label: 'My Profile',
  //   icon: IconProfile,
  //   route: ''
  // }
];

const UserMenu = () => {
  return (
    <>
      {SuperAdminRoutes.map(({ label, icon, route }: IUserMenuItem, key) => (
        <NavLink to={route} key={`label_${key}`}>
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
