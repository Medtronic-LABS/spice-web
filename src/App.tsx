import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';

import Loader from './components/loader/Loader';
import { AppRoutes } from './routes';
import { getIsLoggingInSelector } from './store/user/selectors';
import './App.scss';

const App = () => {
  const loggingIn = useSelector(getIsLoggingInSelector);
  return (
    <div className='app-container'>
      {loggingIn ? <Loader /> : null}
      <AppRoutes />
      <ToastContainer />
    </div>
  );
};

export default App;
