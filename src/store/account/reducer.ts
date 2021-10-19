import { AccountActions, IAccountState } from './types';

const initialState: IAccountState = {
  account: {
    name: '',
    _id: ''
  }
};

const accountReducer = (
  state: IAccountState = initialState,
  action: AccountActions
) => {
  switch (action.type) {
    default:
      return state;
  }
};

export default accountReducer;
