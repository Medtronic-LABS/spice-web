import { getLoadingSelector, getSideMenuSelector, workflowTitleSelector } from '../selectors';
import { initialState as mainInitialState } from '../reducer';

const initialState: any = {
  common: mainInitialState
};

// Test getLoadingSelector
test('getLoadingSelector should return loading from state', () => {
  expect(getLoadingSelector(initialState)).toEqual(initialState.common.loading);
});
test('workflowTitleSelector returns the open workflow name, or null', () => {
  expect(workflowTitleSelector(initialState)).toBeNull();
  const title = { key: 'anc', name: 'Antenatal care' };
  expect(workflowTitleSelector({ common: { ...mainInitialState, workflowTitle: title } } as any)).toEqual(title);
});
// Test getSideMenuSelector
test('getSideMenuSelector should return sidemenu from state', () => {
  expect(getSideMenuSelector(initialState)).toEqual(initialState.common.sideMenu);
});
