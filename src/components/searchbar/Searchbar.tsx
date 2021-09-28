import SearchIcon from '../../assets/images/search.svg';

import styles from './Searchbar.module.scss';

interface ISearchbarProps {
  placeholder?: string;
}

const Searchbar = ({ placeholder }: ISearchbarProps) => {
  return (
    <div className={styles.searchbarContainer}>
      <input
        className={styles.searchbar}
        placeholder={placeholder || 'Search'}
      />
      <img src={SearchIcon} alt='' />
    </div>
  );
};

export default Searchbar;
