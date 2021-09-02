import { AppRoutes } from './routes';
import Header from './components/header/Header';

import './App.scss';

const App = () => {
  return (
    <div className='app-container'>
      <Header />
      <AppRoutes />
    </div>
  );
};

export default App;
