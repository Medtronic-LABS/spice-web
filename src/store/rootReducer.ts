import { combineReducers } from 'redux';

import regionReducer from './region/reducer';
import todoReducer from './todo/reducer';
import userReducer from './user/reducer';
import accountReducer from './account/reducer';
import operatingUnitReducer from './operatingUnit/reducer';
import siteReducer from './site/reducer';
import medicationReducer from './medication/reducer';

const appReducer = combineReducers({
  todo: todoReducer,
  user: userReducer,
  region: regionReducer,
  medication: medicationReducer,
  account: accountReducer,
  operatingUnit: operatingUnitReducer,
  site: siteReducer
});

const rootReducer = (state: any, action: any) => {
  if (action.type === 'RESET_STORE') {
    state = undefined;
  }
  return appReducer(state, action);
};
export type AppState = ReturnType<typeof rootReducer>;

export default rootReducer;
