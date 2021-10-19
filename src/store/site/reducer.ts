import { SiteActions, ISiteState } from './types';

const initialState: ISiteState = {};

const siteReducer = (state: ISiteState = initialState, action: SiteActions) => {
  switch (action.type) {
    default:
      return state;
  }
};

export default siteReducer;
