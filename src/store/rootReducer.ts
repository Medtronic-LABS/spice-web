import { combineReducers } from 'redux';

import regionReducer from './region/reducer';
import todoReducer from './todo/reducer';
import userReducer from './user/reducer';
import accountReducer from './account/reducer';
import operatingUnitReducer from './operatingUnit/reducer';
import siteReducer from './site/reducer';

const rootReducer = combineReducers({
  todo: todoReducer,
  user: userReducer,
  region: regionReducer,
  account: accountReducer,
  operatingUnit: operatingUnitReducer,
  site: siteReducer
});

export type AppState = ReturnType<typeof rootReducer>;

export default rootReducer;
