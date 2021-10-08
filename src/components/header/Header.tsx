import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { PROTECTED_ROUTES } from '../../constants/route';
import {
  firstNameSelector,
  lastNameSelector
} from '../../store/user/selectors';
import { logoutRequest } from '../../store/user/actions';
import AppLogo from '../../assets/images/app-logo.png';
import LogoutIcon from '../../assets/images/power-switch.svg';
import CaretDownIcon from '../../assets/images/caret-down-grey.svg';

import styles from './Header.module.scss';

export default function Header() {
  const dispatch = useDispatch();
  const firstName: string = useSelector(firstNameSelector) || '';
  const lastName: string = useSelector(lastNameSelector) || '';
  return (
    <div>
      <nav
        className={`navbar navbar-expand navbar-light bg-light ps-sm-3dot125 ps-1 pe-sm-1dot5 pe-1 ${styles.appNavbar}`}
      >
        <Link to={PROTECTED_ROUTES.home} className='navbar-brand'>
          <img src={AppLogo} alt='logo' width={60} height={60} />
        </Link>
        <div className={`nav-item dropdown ms-auto`}>
          <div
            className={`nav-link dropdown-toggle light d-flex align-items-center ${styles.userOptions}`}
            id='navbarScrollingDropdown'
            role='button'
            data-bs-toggle='dropdown'
            aria-expanded='false'
          >
            <div
              className={`d-flex align-items-center justify-content-center me-dot5 fw-bold ${styles.userLogo}`}
            >
              {`${firstName.charAt(0) || 'K'}${
                lastName.charAt(0) || 'S'
              }`.toUpperCase()}
            </div>
            <div>
              <div className='highlight-text'>Kumar Srivatsan</div>
              <div className='subtle-small-text'>Super Admin</div>
            </div>
            <img src={CaretDownIcon} alt='' className='ms-dot625' />
          </div>
          <ul
            className={`dropdown-menu dropdown-menu-end highlight-small-text pt-0 ${styles.navbarDropdown}`}
            aria-labelledby='navbarScrollingDropdown'
          >
            <li>
              <div
                className={`dropdown-item pointer d-flex align-items-center ${styles.navbarDropdownItem}`}
                onClick={() => dispatch(logoutRequest())}
              >
                <div
                  className={`${styles.iconWrapper} d-flex align-items-center justify-content-center`}
                >
                  <img src={LogoutIcon} alt='' width={14} height={15} />
                </div>
                Logout
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
}
