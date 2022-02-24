import { useProgressiveIncrementorHook } from '../../hooks/progressiveIncrementor';

import styles from './Loader.module.scss';

interface IStateProps {
  isFulllScreen?: boolean;
  className?: string;
  isProgressVisible?: boolean;
  callBack?: (x: boolean) => void;
}

const Loader = ({
  isFulllScreen = true,
  className = '',
  isProgressVisible = false,
  callBack = (x: boolean) => x
}: IStateProps) => {
  const count = useProgressiveIncrementorHook({ displayProgress: isProgressVisible, callBack });
  return (
    <div className={`${styles.loaderBackdrop} ${isFulllScreen ? styles.fullScreen : ''}`}>
      <div className={`${styles.loaderPosition} ${className} d-flex justify-content-center align-items-center`}>
        {isProgressVisible && <div className={styles.loaderPositionTime}>{count}%</div>}
        <div className={`${styles.loader} ${isProgressVisible ? styles.loaderBackground : ''}`} />
      </div>
    </div>
  );
};

export default Loader;
