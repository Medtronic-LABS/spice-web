import styles from './PrivacyPolicy.module.scss';
import Logo from '../../assets/images/app-logo.svg';

const PrivacyPolicy = () => {
  return (
    <div className={styles.privacyContainer}>
      <div className='container'>
        <img src={Logo} alt='SPICE' className={styles.logo} />
        <h1 className={styles.privacyTitle}>Privacy Statement</h1>
        <p className={styles.privacyText}>
          This application is built on SPICE, open-source software. The organisation that runs this installation decides
          what information is collected, why, who can see it and how long it is kept. That organisation is responsible
          for your information.
        </p>
        <p className={styles.privacyText}>
          The application may hold names, contact details, date of birth, location, health information and, where
          enabled, biometric data.
        </p>
        <p className={styles.privacyText}>
          Publishing the source code does not give its authors access to information held in this installation.
        </p>
        <p className={styles.privacyText}>
          To ask about your information, or to have it corrected or deleted, contact the organisation that gave you your
          account or that provides your care.
        </p>
        <p className={styles.privacyText}>
          <strong>For operators:</strong> replace this page with your own privacy statement before you collect real
          data.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
