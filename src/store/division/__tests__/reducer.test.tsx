import divisionReducer, { initialState } from '../reducer';
import * as DIVISION_TYPES from '../actionTypes';
import {
  divisionCountSelector,
  divisionErrorSelector,
  divisionLoadingSelector,
  getDivisionListSelector
} from '../selectors';

describe('division reducer and selectors', () => {
  it('handles request and success', () => {
    const requesting = divisionReducer(initialState, { type: DIVISION_TYPES.FETCH_DIVISION_LIST_REQUEST } as any);
    expect(requesting.loading).toBe(true);

    const payload = { divisionList: [{ id: 1, name: 'V1' }], total: 1 };
    const success = divisionReducer(requesting, { type: DIVISION_TYPES.FETCH_DIVISION_LIST_SUCCESS, payload } as any);
    expect(success.loading).toBe(false);
    expect(success.divisionList).toEqual(payload.divisionList);
    expect(success.total).toBe(1);
  });

  it('handles clear and selectors', () => {
    const populated = { ...initialState, divisionList: [{ id: 1, name: 'V1' }], total: 1, loading: false, error: null };
    const cleared = divisionReducer(populated, { type: DIVISION_TYPES.CLEAR_DIVISION_LIST } as any);
    const state: any = { division: cleared };
    expect(getDivisionListSelector(state)).toEqual([]);
    expect(divisionCountSelector(state)).toBe(0);
    expect(divisionLoadingSelector(state)).toBe(false);
    expect(divisionErrorSelector(state)).toBeNull();
  });
});
