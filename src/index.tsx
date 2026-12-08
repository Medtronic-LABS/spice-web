import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.scss';
import 'bootstrap/js/dist/dropdown';
import App from './App';
import store from './store';
import * as serviceWorker from './serviceWorker';
import { setupInterceptors } from './global/interceptors';
import ErrorBoundary from './components/errorBoundary/ErrorBoundary';
import ConfigLoadError from './components/configLoadError/ConfigLoadError';
import APPCONSTANTS from './constants/appConstants';
import sessionStorageServices from './global/sessionStorageServices';
import { fetchCountryDetailReq } from './store/region/actions';
import { loadRuntimeConfig } from './config/loadRuntimeConfig';

// Create root and render the app using React 18 API
const container = document.getElementById('root');
const root = createRoot(container!);

const bootstrap = async (): Promise<void> => {
  try {
    await loadRuntimeConfig();
  } catch (error) {
    console.error('Failed to load runtime configuration', error);
    root.render(<ConfigLoadError />);
    return;
  }

  setupInterceptors(store);

  if (sessionStorageServices.getItem(APPCONSTANTS.COUNTRY_ID)) {
    store.dispatch(fetchCountryDetailReq({ id: sessionStorageServices.getItem(APPCONSTANTS.COUNTRY_ID) }));
  }

  root.render(
    <React.Fragment>
      <Provider store={store}>
        <BrowserRouter>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </BrowserRouter>
      </Provider>
    </React.Fragment>
  );
};

bootstrap();

// Service worker registration
serviceWorker.unregister();
