import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { Form } from 'react-final-form';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import configureStore from 'redux-mock-store';
import LocationHierarchyFields from '../LocationHierarchyFields';
import * as HF_ACTION_TYPES from '../../../../store/healthFacility/actionTypes';
import {
  foRole,
  poRole,
  areaManagerRole,
  divisionalManagerRole,
  heRole,
  hoRole,
  multiDistrictAdminRole,
  technicalTelecounselorRole
} from '../../../../constants/roleConstants';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ tenantId: '10', regionId: '99' })
}));

jest.mock('../../../../global/sessionStorageServices', () => ({
  __esModule: true,
  default: { getItem: jest.fn(() => null) }
}));

jest.mock('../../../../hooks/appTypeBasedConfigs', () => ({
  __esModule: true,
  default: () => ({
    division: { s: 'Division' },
    district: { s: 'County' },
    chiefdom: { s: 'Chiefdom' },
    village: { p: 'Villages' }
  })
}));

const mockSelectInput = jest.fn();
jest.mock('../../../formFields/SelectInput', () => ({
  __esModule: true,
  default: (props: any) => {
    mockSelectInput(props);
    return (
      <div data-testid='select-input'>
        <span>{props.label}</span>
      {props.label === 'County' && (
        <button
          type='button'
          data-testid={`trigger-select-${props.label}`}
          onClick={() => {
            props.onChange?.({ id: 10, tenantId: '55', name: 'Dist A' });
          }}
        >
          trigger
        </button>
      )}
      {props.label === 'Chiefdom' && (
        <button
          type='button'
          data-testid={`trigger-select-${props.label}`}
          onClick={() => {
            props.onChange?.({ id: 20, name: 'Chief B' });
          }}
        >
          trigger
        </button>
      )}
      </div>
    );
  }
}));

const mockMultiSelect = jest.fn();
jest.mock('../../../multiSelect/MultiSelect', () => ({
  __esModule: true,
  default: (props: any) => {
    mockMultiSelect(props);
    return (
    <div data-testid='multi-select'>
      <span>{props.label}</span>
      {props.label === 'Villages' && (
        <button
          type='button'
          data-testid='trigger-multi-Villages'
          onClick={() => props.onChange?.([{ id: 100, name: 'V1' }, { id: 200, name: 'V2' }])}
        >
          trigger
        </button>
      )}
      {props.label === 'Division' && (
        <button
          type='button'
          data-testid='trigger-multi-Division'
          onClick={() => props.onChange?.([{ id: 30, name: 'Div A' }, { id: 40, name: 'Div B' }])}
        >
          trigger
        </button>
      )}
    </div>
    );
  }
}));

const mockStore = configureStore([]);

const baseStore = {
  user: {
    user: { country: { id: 55 } },
    userRoles: {},
    isRolesLoading: false
  },
  district: {
    taggedDistrictList: [{ id: 1, name: 'D1' }],
    loadingTaggedDistricts: false
  },
  division: {
    divisionList: [{ id: 30, name: 'Div A' }],
    loading: false
  },
  chiefdom: {
    taggedChiefdomList: [{ id: 2, name: 'C1' }],
    loadingTaggedChiefdoms: false
  },
  healthFacility: {
    villagesList: [{ id: 3, name: 'V1' }],
    villagesLoading: false
  },
  branch: {
    branchesByUnion: [],
    loadingBranchesByUnion: false
  }
};

const DEBOUNCE_MS = 500;

const getActionsByType = (store: ReturnType<typeof mockStore>, type: string) =>
  store.getActions().filter((action: { type: string }) => action.type === type);

describe('LocationHierarchyFields', () => {
  const defaultProps = {
    name: 'users.0',
    isError: jest.fn((meta: any) => meta?.error),
    index: 0
  };

  const renderWithForm = (
    props: Partial<React.ComponentProps<typeof LocationHierarchyFields>> = {},
    storeState = baseStore,
    initialValues: Record<string, unknown> = { users: [{ role: [{ name: poRole }] }] },
    { flushDebounce = true }: { flushDebounce?: boolean } = {}
  ) => {
    const store = mockStore(storeState);
    const view = render(
      <Provider store={store}>
        <Form onSubmit={jest.fn()} initialValues={initialValues}>
          {({ form }) => (
            <LocationHierarchyFields form={form} {...defaultProps} {...props} />
          )}
        </Form>
      </Provider>
    );
    if (flushDebounce) {
      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });
    }
    return { ...view, store };
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockSelectInput.mockClear();
    mockMultiSelect.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders district, chiefdom, and village fields with configured labels', () => {
    renderWithForm();
    expect(screen.getAllByTestId('select-input').length).toBe(2);
    expect(screen.getByText('County')).toBeInTheDocument();
    expect(screen.getByText('Chiefdom')).toBeInTheDocument();
    // Two multi-selects for a Program Organizer now: unions and the Shastiya Kormi picker.
    expect(screen.getAllByTestId('multi-select').length).toBe(2);
    expect(screen.getByText('Villages')).toBeInTheDocument();
    expect(screen.getByText('Shastiya Kormis')).toBeInTheDocument();
  });

  it('dispatches fetch tagged districts when tagged district list is empty', () => {
    const storeState = {
      ...baseStore,
      district: { taggedDistrictList: [], loadingTaggedDistricts: false }
    };
    const { store } = renderWithForm({}, storeState);
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_TAGGED_DISTRICTS_REQUEST'
        })
      ])
    );
  });

  it('dispatches fetch tagged chiefdoms when selected district is present', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [{ districts: { id: 1, tenantId: '88', name: 'D' } }]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'CLEAR_TAGGED_CHIEFDOM_LIST'
        }),
        expect.objectContaining({
          type: 'FETCH_TAGGED_CHIEFDOMS_REQUEST',
          districtIds: [1]
        })
      ])
    );
  });

  it('dispatches fetch villages when chiefdom id and countryId are set', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: poRole }],
            districts: { id: 5, tenantId: '88', name: 'D' },
            chiefdoms: { id: 7, name: 'C' }
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: HF_ACTION_TYPES.FETCH_VILLAGES_LIST_REQUEST_FOR_HF,
          countryId: 99,
          chiefdomIds: [7]
        })
      ])
    );
  });

  it('passes list options and loading flags from Redux into SelectInput and MultiSelect', () => {
    renderWithForm();
    const districtCall = mockSelectInput.mock.calls.find((c) => c[0].label === 'County');
    const chiefdomCall = mockSelectInput.mock.calls.find((c) => c[0].label === 'Chiefdom');
    expect(districtCall?.[0].options).toEqual(baseStore.district.taggedDistrictList);
    expect(districtCall?.[0].loadingOptions).toBe(false);
    expect(chiefdomCall?.[0].options).toEqual(baseStore.chiefdom.taggedChiefdomList);
    // Found by label rather than call order, so that moving either multi-select cannot
    // silently point this assertion at the wrong field.
    const villageCall = mockMultiSelect.mock.calls.find((c) => c[0].label === 'Villages');
    expect(villageCall?.[0].options).toEqual(baseStore.healthFacility.villagesList);
    expect(villageCall?.[0].loadingOptions).toBe(false);
  });

  it('does not clear lower hierarchy fields when district changes', async () => {
    const store = mockStore(baseStore);
    let formApi: any;
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: poRole }],
                districts: { id: 1, tenantId: '1', name: 'Old' },
                chiefdoms: { id: 2, name: 'C' },
                villages: [{ id: 3 }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );
    const changeSpy = jest.spyOn(formApi!, 'change');
    await act(async () => {
      screen.getByTestId('trigger-select-County').click();
    });
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.chiefdoms', undefined);
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.villages', undefined);
    expect(formApi.getState().values.users[0].chiefdoms).toEqual({ id: 2, name: 'C' });
    expect(formApi.getState().values.users[0].villages).toEqual([{ id: 3 }]);
    changeSpy.mockRestore();
  });

  it('does not clear villages when chiefdom changes', async () => {
    const store = mockStore(baseStore);
    let formApi: any;
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: poRole }],
                districts: { id: 1, tenantId: '1', name: 'D' },
                chiefdoms: { id: 2, name: 'C' },
                villages: [{ id: 3 }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );
    const changeSpy = jest.spyOn(formApi!, 'change');
    await act(async () => {
      screen.getByTestId('trigger-select-Chiefdom').click();
    });
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.villages', undefined);
    expect(formApi.getState().values.users[0].villages).toEqual([{ id: 3 }]);
    changeSpy.mockRestore();
  });

  describe('Shastiya Kormi picker', () => {
    const candidate = (id: number, isLinked = false, linkedPoId: number | null = null) => ({
      id,
      firstName: `SK${id}`,
      lastName: 'Test',
      name: `SK${id} Test`,
      isLinked,
      linkedPoId
    });

    const storeWithCandidates = (list: any[]) => ({
      ...baseStore,
      user: {
        ...baseStore.user,
        shasthyaKormiCandidateList: list,
        shasthyaKormiCandidateListLoading: false
      }
    });

    const pickerOptions = () =>
      mockMultiSelect.mock.calls.find((c) => c[0].label === 'Shastiya Kormis')?.[0].options;

    it('is not rendered for a Field Organizer', () => {
      renderWithForm({}, baseStore, { users: [{ role: [{ name: foRole }] }] });
      expect(screen.queryByText('Shastiya Kormis')).not.toBeInTheDocument();
    });

    it('offers unlinked candidates', () => {
      renderWithForm({}, storeWithCandidates([candidate(1)]));
      expect(pickerOptions()).toEqual([candidate(1)]);
    });

    it('hides a candidate linked to another Program Organizer', () => {
      // Hidden rather than disabled: the API returns no PO name, so a disabled row could not
      // say why it is unavailable.
      renderWithForm({}, storeWithCandidates([candidate(1, true, 999)]), { users: [{ role: [{ name: poRole }], id: 58 }] });
      expect(pickerOptions()).toEqual([]);
    });

    it('keeps a candidate linked to the Program Organizer being edited', () => {
      // This is the team the form is meant to show. Dropping them from the options is how the
      // edit flow would silently clear its own mapping, because the prune removes any selection
      // the list no longer contains.
      renderWithForm({}, storeWithCandidates([candidate(1, true, 58)]), { users: [{ role: [{ name: poRole }], id: 58 }] });
      expect(pickerOptions()).toEqual([candidate(1, true, 58)]);
    });

    it('hides every linked candidate on create, where there is no id yet', () => {
      renderWithForm({}, storeWithCandidates([candidate(1, true, 58), candidate(2)]));
      expect(pickerOptions()).toEqual([candidate(2)]);
    });

    it('treats an empty-string id as no id rather than comparing it with a number', () => {
      // The auto-populate path writes `userData.id || ''`, so the hidden field can hold ''.
      renderWithForm({}, storeWithCandidates([candidate(1, true, 58)]), { users: [{ role: [{ name: poRole }], id: '' }] });
      expect(pickerOptions()).toEqual([]);
    });

    it('does not prune the current selection when the candidate fetch fails', () => {
      // Reproduces the real reducer sequence: loading starts true (fetch in flight), and
      // FETCH_SHASTHYA_KORMI_CANDIDATES_FAILURE only clears loading - it leaves the candidate
      // list as it was (empty here). Without the fix, that loading-true -> loading-false edge
      // reads to useSyncSelection as "the fetch just completed", pruning every selected SK not
      // in the (empty) list and wiping the PO's real team on the next Save.
      //
      // A single real store (via createStore + SET_STATE) is used, not redux-mock-store, so
      // `dispatch`'s identity stays stable across the state transition below - a mock store per
      // state snapshot would change `dispatch` and spuriously re-trigger the candidate fetch.
      const selectedShasthyaKormis = [{ id: 1, firstName: 'SK1', lastName: 'Test' }];
      let formApi: any;
      const loadingStoreState = {
        ...baseStore,
        user: {
          ...baseStore.user,
          shasthyaKormiCandidateList: [],
          shasthyaKormiCandidateListLoading: true
        }
      };
      const store = createStore((state: any = loadingStoreState, action: any) =>
        action.type === 'SET_STATE' ? action.payload : state
      );
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      render(
        <Provider store={store}>
          <Form
            onSubmit={jest.fn()}
            initialValues={{
              users: [
                {
                  role: [{ name: poRole }],
                  id: 58,
                  districts: { id: 5, name: 'D' },
                  chiefdoms: { id: 7, name: 'C' },
                  villages: [{ id: 100 }],
                  shasthyaKormis: selectedShasthyaKormis
                }
              ]
            }}
          >
            {({ form }) => {
              formApi = form;
              return <LocationHierarchyFields form={form} {...defaultProps} />;
            }}
          </Form>
        </Provider>
      );
      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });

      const fetchAction = dispatchSpy.mock.calls
        .map((call) => call[0])
        .find((action: any) => action.type === 'FETCH_SHASTHYA_KORMI_CANDIDATES_REQUEST');
      expect(fetchAction).toBeDefined();

      act(() => {
        fetchAction.failureCb(new Error('network error'));
      });

      // Mirrors the reducer's FAILURE case: loading clears, candidate list stays as it was.
      act(() => {
        store.dispatch({
          type: 'SET_STATE',
          payload: {
            ...loadingStoreState,
            user: {
              ...loadingStoreState.user,
              shasthyaKormiCandidateListLoading: false
            }
          }
        });
      });

      expect(formApi.getState().values.users[0].shasthyaKormis).toEqual(selectedShasthyaKormis);
      dispatchSpy.mockRestore();
    });
  });

  it('applies col-sm-6 col-12 when isHFCreate is false or undefined', () => {
    const { container } = renderWithForm();
    // Four for a Program Organizer: district, chiefdom, unions, Shastiya Kormis.
    const cols = container.querySelectorAll('.col-sm-6.col-12');
    expect(cols.length).toBe(4);
  });

  it('applies col-12 col-sm-6 col-lg-4 when isHFCreate is true', () => {
    const { container } = renderWithForm({ isHFCreate: true });
    const cols = container.querySelectorAll('.col-12.col-sm-6.col-lg-4');
    expect(cols.length).toBe(4);
  });

  it('renders district as single-select and chiefdom as multiselect when FO is selected', () => {
    renderWithForm({}, baseStore, { users: [{ role: [{ name: foRole }] }] });
    expect(screen.getByTestId('trigger-select-County')).toBeInTheDocument();
    expect(screen.queryByTestId('trigger-select-Chiefdom')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('select-input').length).toBe(1);
    expect(screen.getAllByTestId('multi-select').length).toBe(2);
    const districtCall = mockSelectInput.mock.calls.find((call) => call[0].label === 'County');
    expect(districtCall?.[0]).toMatchObject({
      label: 'County',
      required: true
    });
    const chiefdomCall = mockMultiSelect.mock.calls.find((call) => call[0].label === 'Chiefdom');
    expect(chiefdomCall?.[0]).toMatchObject({
      label: 'Chiefdom',
      isMulti: true,
      required: true
    });
  });

  it('calls isError with meta and passes result to SelectInput as error prop', () => {
    const customError = 'District is required';
    const isError = jest.fn(() => customError);
    renderWithForm({ isError });
    expect(isError).toHaveBeenCalled();
    const selectProps = mockSelectInput.mock.calls[0][0];
    expect(selectProps.error).toBe(customError);
  });

  it('fetches branches with unionIds when PO/FO (organizer) selects villages', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: poRole }],
            districts: { id: 5, name: 'D' },
            chiefdoms: { id: 7, name: 'C' },
            villages: [{ id: 100 }, { id: 200 }]
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            unionIds: [100, 200]
          }
        })
      ])
    );
  });

  it('does not fetch branches when organizer (PO/FO) has no villages selected', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: poRole }],
            districts: { id: 5, name: 'D' },
            chiefdoms: { id: 7, name: 'C' },
            villages: []
          }
        ]
      }
    );
    const branchActions = store.getActions().filter(
      (action: any) => action.type === 'FETCH_BRANCHES_BY_UNION_REQUEST'
    );
    expect(branchActions.length).toBe(0);
  });

  it('fetches branches with districtIds for divisional manager (manager role)', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: divisionalManagerRole }],
            districts: [{ id: 1 }, { id: 2 }],
            chiefdoms: { id: 7, name: 'C' },
            villages: []
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            districtIds: [1, 2]
          }
        })
      ])
    );
  });

  it('fetches branches with chiefdomIds for area manager role', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: areaManagerRole }],
            districts: [{ id: 5 }],
            chiefdoms: [{ id: 10 }, { id: 20 }],
            villages: []
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: expect.objectContaining({
            chiefdomIds: [10, 20],
            districtIds: [5]
          })
        })
      ])
    );
  });

  it('does not fetch branches when manager has no districts selected', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: divisionalManagerRole }],
            districts: [],
            chiefdoms: { id: 7, name: 'C' }
          }
        ]
      }
    );
    const branchActions = store.getActions().filter(
      (action: any) => action.type === 'FETCH_BRANCHES_BY_UNION_REQUEST'
    );
    expect(branchActions.length).toBe(0);
  });

  it('still fetches branches for area manager with districts but no chiefdoms', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: areaManagerRole }],
            districts: [{ id: 5 }],
            chiefdoms: []
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            districtIds: [5]
          }
        })
      ])
    );
  });

  it('includes both chiefdomIds and districtIds when area manager has both districts and chiefdoms', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: areaManagerRole }],
            districts: [{ id: 1 }],
            chiefdoms: [{ id: 10 }]
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            districtIds: [1],
            chiefdomIds: [10]
          }
        })
      ])
    );
  });

  it('includes only unionIds when FO (organizer) selects villages', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: foRole }],
            districts: [{ id: 1 }, { id: 2 }],
            chiefdoms: [{ id: 7 }],
            villages: [{ id: 100 }]
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            unionIds: [100]
          }
        })
      ])
    );
  });

  it('correctly extracts and memoizes multiple village IDs from selectedVillages', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: poRole }],
            districts: { id: 5, name: 'D' },
            chiefdoms: { id: 7, name: 'C' },
            villages: [{ id: 50 }, { id: 60 }, { id: 70 }]
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            unionIds: [50, 60, 70]
          }
        })
      ])
    );
  });

  it('handles single village object (not array) correctly', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: poRole }],
            districts: { id: 5, name: 'D' },
            chiefdoms: { id: 7, name: 'C' },
            villages: { id: 88, name: 'SingleVillage' }
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_BRANCHES_BY_UNION_REQUEST',
          payload: {
            unionIds: [88]
          }
        })
      ])
    );
  });

  it('does not clear branches when villages are changed via MultiSelect onChange', async () => {
    mockMultiSelect.mockClear();
    const store = mockStore(baseStore);
    let formApi: any;
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: poRole }],
                districts: { id: 5, name: 'D' },
                chiefdoms: { id: 7, name: 'C' },
                villages: [{ id: 3, name: 'V1' }],
                branches: [{ id: 101, name: 'B1' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );
    const changeSpy = jest.spyOn(formApi!, 'change');
    const villagesMultiSelectProps = mockMultiSelect.mock.calls
      .filter((call) => call[0].label === 'Villages')
      .pop()?.[0];

    expect(villagesMultiSelectProps).toBeDefined();
    expect(villagesMultiSelectProps?.onChange).toBeDefined();

    await act(async () => {
      villagesMultiSelectProps?.onChange?.([{ id: 4, name: 'V2' }]);
    });

    expect(changeSpy).not.toHaveBeenCalledWith('users.0.branches', undefined);
    expect(formApi.getState().values.users[0].branches).toEqual([{ id: 101, name: 'B1' }]);
    changeSpy.mockRestore();
  });

  it('renders villages MultiSelect only when organizer (PO/FO) is selected', () => {
    mockMultiSelect.mockClear();
    renderWithForm({}, baseStore, {
      users: [{ role: [{ name: poRole }] }]
    });
    const villagesCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Villages');
    expect(villagesCalls.length).toBeGreaterThanOrEqual(1);
    const villagesProps = villagesCalls[villagesCalls.length - 1][0];
    expect(villagesProps).toMatchObject({
      label: 'Villages',
      labelKey: 'name',
      valueKey: 'id',
      isMulti: true,
      isSelectAll: true,
      isShowLabel: true,
      required: true
    });
  });

  it('does not render villages field when organizer role is not selected', () => {
    renderWithForm({}, baseStore, {
      users: [{ role: [{ name: divisionalManagerRole }] }]
    });
    const villagesCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Villages');
    expect(villagesCalls.length).toBe(0);
  });

  it('renders district multiselect when HO is selected', () => {
    renderWithForm({}, baseStore, { users: [{ role: [{ name: hoRole }] }] });
    expect(screen.getAllByTestId('multi-select').length).toBe(1);
    const districtCall = mockMultiSelect.mock.calls.find((call) => call[0].label === 'County');
    expect(districtCall?.[0]).toMatchObject({
      label: 'County',
      isMulti: true,
      required: true
    });
  });

  it('does not render chiefdom or villages fields when HO is selected', () => {
    mockMultiSelect.mockClear();
    renderWithForm({}, baseStore, { users: [{ role: [{ name: hoRole }] }] });
    const chiefdomCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Chiefdom');
    const villagesCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Villages');
    expect(chiefdomCalls.length).toBe(0);
    expect(villagesCalls.length).toBe(0);
  });

  it('returns null when HE and other location roles are not selected', () => {
    const { container } = renderWithForm({}, baseStore, {
      users: [{ role: [{ name: 'NURSE' }] }]
    });
    expect(container.firstChild).toBeNull();
  });

  it('renders district as single-select and chiefdom as multiselect when HE is selected', () => {
    renderWithForm({}, baseStore, { users: [{ role: [{ name: heRole }] }] });
    expect(screen.getByTestId('trigger-select-County')).toBeInTheDocument();
    expect(screen.queryByTestId('trigger-select-Chiefdom')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('select-input').length).toBe(1);
    expect(screen.getAllByTestId('multi-select').length).toBe(1);
    const districtCall = mockSelectInput.mock.calls.find((call) => call[0].label === 'County');
    expect(districtCall?.[0]).toMatchObject({
      label: 'County',
      required: true
    });
    const chiefdomCall = mockMultiSelect.mock.calls.find((call) => call[0].label === 'Chiefdom');
    expect(chiefdomCall?.[0]).toMatchObject({
      label: 'Chiefdom',
      isMulti: true,
      required: true
    });
  });

  it('does not render villages field when HE is selected', () => {
    mockMultiSelect.mockClear();
    renderWithForm({}, baseStore, { users: [{ role: [{ name: heRole }] }] });
    const villagesCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Villages');
    expect(villagesCalls.length).toBe(0);
  });

  it('dispatches fetch division list for telecounselor role when division list is empty', () => {
    const storeState = {
      ...baseStore,
      division: { divisionList: [], loading: false }
    };
    const { store } = renderWithForm(
      {},
      storeState,
      { users: [{ role: [{ name: technicalTelecounselorRole }] }] }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'FETCH_DIVISION_LIST_REQUEST',
          countryId: 99
        })
      ])
    );
  });

  it('does not dispatch fetch tagged districts on mount for telecounselor role', () => {
    const storeState = {
      ...baseStore,
      district: { taggedDistrictList: [], loadingTaggedDistricts: false },
      division: { divisionList: [{ id: 30, name: 'Div A' }], loading: false }
    };
    const { store } = renderWithForm(
      {},
      storeState,
      { users: [{ role: [{ name: technicalTelecounselorRole }] }] }
    );
    expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')).toHaveLength(0);
  });

  it('dispatches fetch tagged districts with divisionIds when telecounselor selects divisions', () => {
    const { store } = renderWithForm(
      {},
      baseStore,
      {
        users: [
          {
            role: [{ name: technicalTelecounselorRole }],
            divisions: [{ id: 30 }, { id: 40 }]
          }
        ]
      }
    );
    expect(store.getActions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'CLEAR_TAGGED_DISTRICT_LIST'
        }),
        expect.objectContaining({
          type: 'FETCH_TAGGED_DISTRICTS_REQUEST',
          divisionIds: [30, 40]
        })
      ])
    );
  });

  it('renders division multiselect only for telecounselor role', () => {
    renderWithForm({}, baseStore, { users: [{ role: [{ name: technicalTelecounselorRole }] }] });
    const divisionCalls = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Division');
    expect(divisionCalls.length).toBeGreaterThanOrEqual(1);
    expect(divisionCalls[divisionCalls.length - 1][0]).toMatchObject({
      label: 'Division',
      isMulti: true,
      required: true
    });
  });

  it('does not clear districts and downstream fields when division changes', async () => {
    const store = mockStore(baseStore);
    let formApi: any;
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: technicalTelecounselorRole }],
                divisions: [{ id: 30, name: 'Div A' }],
                districts: [{ id: 1, name: 'D1' }],
                chiefdoms: [{ id: 2, name: 'C1' }],
                villages: [{ id: 3, name: 'V1' }],
                branches: [{ id: 4, name: 'B1' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );
    const changeSpy = jest.spyOn(formApi!, 'change');
    await act(async () => {
      screen.getByTestId('trigger-multi-Division').click();
    });
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.districts', undefined);
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.chiefdoms', undefined);
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.villages', undefined);
    expect(changeSpy).not.toHaveBeenCalledWith('users.0.branches', undefined);
    expect(formApi.getState().values.users[0].districts).toEqual([{ id: 1, name: 'D1' }]);
    changeSpy.mockRestore();
  });

  it('prunes invalid districts when tagged district fetch completes', () => {
    let formApi: any;
    const loadingStore = {
      ...baseStore,
      district: {
        taggedDistrictList: [{ id: 1, name: 'D1' }],
        loadingTaggedDistricts: true
      }
    };
    const store = createStore((state: any = loadingStore, action: any) =>
      action.type === 'SET_STATE' ? action.payload : state
    );
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: foRole }],
                districts: [{ id: 1, name: 'D1' }, { id: 99, name: 'Invalid' }],
                chiefdoms: [{ id: 2, name: 'C1' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );

    act(() => {
      store.dispatch({
        type: 'SET_STATE',
        payload: {
          ...loadingStore,
          district: {
            taggedDistrictList: [{ id: 1, name: 'D1' }],
            loadingTaggedDistricts: false
          }
        }
      });
    });

    expect(formApi.getState().values.users[0].districts).toEqual([{ id: 1, name: 'D1' }]);
  });

  it('prunes invalid chiefdoms, villages, and branches after their fetches complete', () => {
    let formApi: any;
    const loadingStore = {
      ...baseStore,
      chiefdom: {
        taggedChiefdomList: [{ id: 2, name: 'C1' }],
        loadingTaggedChiefdoms: true
      },
      healthFacility: {
        villagesList: [{ id: 3, name: 'V1' }],
        villagesLoading: true
      },
      branch: {
        branchesByUnion: [{ id: 101, name: 'B1' }],
        loadingBranchesByUnion: true
      }
    };
    const store = createStore((state: any = loadingStore, action: any) =>
      action.type === 'SET_STATE' ? action.payload : state
    );
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: foRole }],
                districts: [{ id: 1, name: 'D1' }],
                chiefdoms: [{ id: 2, name: 'C1' }, { id: 99, name: 'Invalid C' }],
                villages: [{ id: 3, name: 'V1' }, { id: 88, name: 'Invalid V' }],
                branches: [{ id: 101, name: 'B1' }, { id: 202, name: 'Invalid B' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );

    act(() => {
      store.dispatch({
        type: 'SET_STATE',
        payload: {
          ...loadingStore,
          chiefdom: {
            taggedChiefdomList: [{ id: 2, name: 'C1' }],
            loadingTaggedChiefdoms: false
          },
          healthFacility: {
            villagesList: [{ id: 3, name: 'V1' }],
            villagesLoading: false
          },
          branch: {
            branchesByUnion: [{ id: 101, name: 'B1' }],
            loadingBranchesByUnion: false
          }
        }
      });
    });

    expect(formApi.getState().values.users[0].chiefdoms).toEqual([{ id: 2, name: 'C1' }]);
    expect(formApi.getState().values.users[0].villages).toEqual([{ id: 3, name: 'V1' }]);
    expect(formApi.getState().values.users[0].branches).toEqual([{ id: 101, name: 'B1' }]);
  });

  it('prunes invalid divisions when division fetch completes', () => {
    let formApi: any;
    const loadingStore = {
      ...baseStore,
      division: {
        divisionList: [{ id: 30, name: 'Div A' }],
        loading: true
      }
    };
    const store = createStore((state: any = loadingStore, action: any) =>
      action.type === 'SET_STATE' ? action.payload : state
    );
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: technicalTelecounselorRole }],
                divisions: [{ id: 30, name: 'Div A' }, { id: 99, name: 'Invalid Div' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );

    act(() => {
      store.dispatch({
        type: 'SET_STATE',
        payload: {
          ...loadingStore,
          division: {
            divisionList: [{ id: 30, name: 'Div A' }],
            loading: false
          }
        }
      });
    });

    expect(formApi.getState().values.users[0].divisions).toEqual([{ id: 30, name: 'Div A' }]);
  });

  describe('DSO (UHIS-3579)', () => {
    const dsoUsers = (extra: Record<string, unknown> = {}) => ({ users: [{ role: [{ name: multiDistrictAdminRole }], ...extra }] });

    it('fetches the division list when the division list is empty', () => {
      const { store } = renderWithForm({}, { ...baseStore, division: { divisionList: [], loading: false } }, dsoUsers());
      expect(getActionsByType(store, 'FETCH_DIVISION_LIST_REQUEST')).toHaveLength(1);
    });

    it('renders required Division and District multi-selects and nothing finer-grained', () => {
      renderWithForm({}, baseStore, dsoUsers());
      // Exactly Division then District (labelled 'County' by the mocked app-type config): no
      // upazila, union or Shastiya Kormi picker.
      const labels = [...new Set(mockMultiSelect.mock.calls.map((call) => call[0].label))];
      expect(labels).toEqual(['Division', 'County']);
      const division = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Division').pop()![0];
      const district = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'County').pop()![0];
      expect(division).toMatchObject({ isMulti: true, required: true });
      expect(district).toMatchObject({ isMulti: true, required: true });
      expect(mockSelectInput).not.toHaveBeenCalled();
    });

    it('loads districts only for the selected divisions, not the whole country', () => {
      const { store } = renderWithForm({}, baseStore, dsoUsers({ divisions: [{ id: 30 }, { id: 40 }] }));
      expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')).toEqual([
        expect.objectContaining({ divisionIds: [30, 40] })
      ]);
    });

    it('does not fetch districts before a division is selected', () => {
      const { store } = renderWithForm({}, baseStore, dsoUsers());
      expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')).toHaveLength(0);
    });

    it.each([
      ['Divisional Manager', divisionalManagerRole],
      ['Head Office', hoRole]
    ])('does not show the Division picker for %s, which shares DISTRICT scope', (_label, role) => {
      renderWithForm({}, baseStore, { users: [{ role: [{ name: role }] }] });
      const labels = mockMultiSelect.mock.calls.map((call) => call[0].label);
      expect(labels).not.toContain('Division');
      expect(labels).toContain('County');
    });

    it('shows the saved divisions and districts when an existing user is edited', () => {
      renderWithForm(
        {},
        baseStore,
        dsoUsers({ divisions: [{ id: 30, name: 'Div A' }], districts: [{ id: 1, name: 'D1' }] })
      );
      const division = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'Division').pop()![0];
      const district = mockMultiSelect.mock.calls.filter((call) => call[0].label === 'County').pop()![0];
      expect(division.value).toEqual([expect.objectContaining({ id: 30 })]);
      expect(district.value).toEqual([expect.objectContaining({ id: 1 })]);
    });

    it('does not fetch upazilas, unions or branches', () => {
      const { store } = renderWithForm(
        {},
        baseStore,
        dsoUsers({ divisions: [{ id: 30 }], districts: [{ id: 1 }] })
      );
      expect(getActionsByType(store, 'FETCH_TAGGED_CHIEFDOMS_REQUEST')).toHaveLength(0);
      expect(getActionsByType(store, HF_ACTION_TYPES.FETCH_VILLAGES_LIST_REQUEST_FOR_HF)).toHaveLength(0);
      expect(getActionsByType(store, 'FETCH_BRANCHES_BY_UNION_REQUEST')).toHaveLength(0);
    });

    it('drops an upazila left over from a previously selected role', () => {
      // The chiefdom effect dispatches CLEAR_TAGGED_CHIEFDOM_LIST, so by the time the sync runs the
      // real store's list is empty; the mock store has no reducer, so model that here.
      const store = mockStore({ ...baseStore, chiefdom: { taggedChiefdomList: [], loadingTaggedChiefdoms: false } });
      let formApi: any;
      render(
        <Provider store={store}>
          <Form
            onSubmit={jest.fn()}
            initialValues={dsoUsers({
              divisions: [{ id: 30 }],
              districts: [{ id: 1 }],
              chiefdoms: [{ id: 2, name: 'C1' }]
            })}
          >
            {({ form }) => {
              formApi = form;
              return <LocationHierarchyFields form={form} {...defaultProps} />;
            }}
          </Form>
        </Provider>
      );
      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });
      expect(formApi.getState().values.users[0].chiefdoms).toEqual([]);
    });
  });

  it.each([
    ['Divisional Manager', divisionalManagerRole],
    ['Head Office', hoRole]
  ])('drops the branch-derived upazilas a %s is seeded with on edit (UHIS-3955)', (_label, role) => {
    // The user response derives chiefdoms from the branches; with no Upazila field they must not be
    // sent back, or the server rejects the update. The mock store has no reducer, so the list the
    // CLEAR_TAGGED_CHIEFDOM_LIST action leaves behind is modelled as empty.
    const store = mockStore({ ...baseStore, chiefdom: { taggedChiefdomList: [], loadingTaggedChiefdoms: false } });
    let formApi: any;
    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [{ role: [{ name: role }], districts: [{ id: 1 }], chiefdoms: [{ id: 2, name: 'C1' }] }]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );
    act(() => {
      jest.advanceTimersByTime(DEBOUNCE_MS);
    });
    expect(formApi.getState().values.users[0].chiefdoms).toEqual([]);
  });

  it('refetches all tagged districts when switching from telecounselor to direct district role', () => {
    const store = mockStore(baseStore);
    let formApi: any;

    render(
      <Provider store={store}>
        <Form
          onSubmit={jest.fn()}
          initialValues={{
            users: [
              {
                role: [{ name: technicalTelecounselorRole }],
                divisions: [{ id: 30, name: 'Div A' }]
              }
            ]
          }}
        >
          {({ form }) => {
            formApi = form;
            return <LocationHierarchyFields form={form} {...defaultProps} />;
          }}
        </Form>
      </Provider>
    );

    act(() => {
      jest.advanceTimersByTime(DEBOUNCE_MS);
    });

    expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')).toEqual([
      expect.objectContaining({ divisionIds: [30] })
    ]);

    store.clearActions();

    act(() => {
      formApi.change('users.0.role', [{ name: divisionalManagerRole }]);
    });

    expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')).toEqual([
      expect.objectContaining({ type: 'FETCH_TAGGED_DISTRICTS_REQUEST' })
    ]);
    expect(getActionsByType(store, 'FETCH_TAGGED_DISTRICTS_REQUEST')[0].divisionIds).toBeUndefined();
  });

  describe('debounced fetches', () => {
    it('debounces fetchTaggedChiefdomsRequest until district selection settles', () => {
      const { store } = renderWithForm({}, baseStore, { users: [{ role: [{ name: poRole }] }] }, { flushDebounce: false });

      act(() => {
        screen.getByTestId('trigger-select-County').click();
      });

      expect(getActionsByType(store, 'FETCH_TAGGED_CHIEFDOMS_REQUEST')).toHaveLength(0);

      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });

      expect(getActionsByType(store, 'FETCH_TAGGED_CHIEFDOMS_REQUEST')).toEqual([
        expect.objectContaining({ districtIds: [10] })
      ]);
    });

    it('debounces fetchVillagesListRequest until chiefdom selection settles', () => {
      const { store } = renderWithForm(
        {},
        baseStore,
        {
          users: [
            {
              role: [{ name: poRole }],
              districts: { id: 5, name: 'D' }
            }
          ]
        },
        { flushDebounce: false }
      );

      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });
      store.clearActions();

      act(() => {
        screen.getByTestId('trigger-select-Chiefdom').click();
      });

      expect(getActionsByType(store, 'FETCH_VILLAGES_LIST_REQUEST_FOR_HF')).toHaveLength(0);

      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });

      expect(getActionsByType(store, 'FETCH_VILLAGES_LIST_REQUEST_FOR_HF')).toEqual([
        expect.objectContaining({
          countryId: 99,
          chiefdomIds: [20]
        })
      ]);
    });

    it('debounces fetchBranchesByUnionRequest until village selection settles', () => {
      const { store } = renderWithForm(
        {},
        baseStore,
        {
          users: [
            {
              role: [{ name: poRole }],
              districts: { id: 5, name: 'D' },
              chiefdoms: { id: 7, name: 'C' }
            }
          ]
        },
        { flushDebounce: false }
      );

      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });
      store.clearActions();

      act(() => {
        screen.getByTestId('trigger-multi-Villages').click();
      });

      expect(getActionsByType(store, 'FETCH_BRANCHES_BY_UNION_REQUEST')).toHaveLength(0);

      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });

      expect(getActionsByType(store, 'FETCH_BRANCHES_BY_UNION_REQUEST')).toEqual([
        expect.objectContaining({
          payload: {
            unionIds: [100, 200]
          }
        })
      ]);
    });

    it('dispatches only the latest chiefdom fetch after rapid district changes', () => {
      const store = mockStore(baseStore);
      let formApi: any;

      render(
        <Provider store={store}>
          <Form onSubmit={jest.fn()} initialValues={{ users: [{ role: [{ name: poRole }] }] }}>
            {({ form }) => {
              formApi = form;
              return <LocationHierarchyFields form={form} {...defaultProps} />;
            }}
          </Form>
        </Provider>
      );

      act(() => {
        formApi.change('users.0.districts', { id: 10, name: 'D1' });
      });
      act(() => {
        jest.advanceTimersByTime(200);
      });
      act(() => {
        formApi.change('users.0.districts', { id: 20, name: 'D2' });
      });
      act(() => {
        jest.advanceTimersByTime(DEBOUNCE_MS);
      });

      const chiefdomRequests = getActionsByType(store, 'FETCH_TAGGED_CHIEFDOMS_REQUEST');
      expect(chiefdomRequests).toHaveLength(1);
      expect(chiefdomRequests[0]).toEqual(expect.objectContaining({ districtIds: [20] }));
    });
  });
});
