import styles from './Loader.module.scss';

interface IStateProps {
  isFulllScreen?: boolean;
  className?: string;
}
const Loader = ({ isFulllScreen = true, className = '' }: IStateProps) => {
  return (
    <div className={`${styles.loaderBackdrop} ${isFulllScreen ? styles.fullScreen : ''}`}>
      <div className={`${styles.loaderPosition} ${className}`}>
        <div className={styles.loader} />
      </div>
    </div>
  );
};

export default Loader;
