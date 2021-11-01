import { OperatingUnitActions, IOperatingUnitState } from './types';

const operatingUnitList = [
  { _id: '4 ', name: 'Tami Nadu', sitecount: 12, groupcount: 23 },
  { _id: '1', name: 'Karnataka', sitecount: 12, groupcount: 23 },
  { _id: '2', name: 'Andhra Pradesh', sitecount: 12, groupcount: 23 },
  { _id: '3', name: 'Madhya Pradesh', sitecount: 12, groupcount: 23 }
];

const initialState: IOperatingUnitState = {
  operatingUnitList,
  total: 0,
  loading: false
};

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
