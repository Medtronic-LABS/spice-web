import { OperatingUnitActions, IOperatingUnitState } from './types';

const initialState: IOperatingUnitState = {};

const operatingUnitReducer = (
  state: IOperatingUnitState = initialState,
  action: OperatingUnitActions
) => {
  switch (action.type) {
    default:
      return state;
  }
};

export default operatingUnitReducer;
