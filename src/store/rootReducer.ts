import { combineReducers } from 'redux';

import regionReducer from './region/reducer';
import todoReducer from './todo/reducer';
import userReducer from './user/reducer';

const rootReducer = combineReducers({
  todo: todoReducer,
  user: userReducer,
  region: regionReducer
});

export type AppState = ReturnType<typeof rootReducer>;

export default rootReducer;
