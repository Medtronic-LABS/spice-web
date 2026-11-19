import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import TableFilter from '../Filter';

jest.mock('../../../assets/images/filter-icon.svg', () => ({
  ReactComponent: () => <svg data-testid='filter-icon' />
}));

const mockStore = configureStore([]);
const store = mockStore({
  user: {
    user: {
      appTypes: [],
      country: {
        appTypes: []
      }
    }
  },
  common: {
    labelName: {
      region: { s: 'Region', p: 'Regions' },
      healthFacility: { s: 'Health Facility', p: 'Health Facilities' },
      district: { s: 'County', p: 'Counties' },
      chiefdom: { s: 'Sub County', p: 'Sub Counties' }
    }
  }
});

describe('TableFilter Component', () => {
  const mockSetSelectedRole = jest.fn();
  const mockSetSelectedFacility = jest.fn();

  const defaultProps = {
    filterData: {
      isShow: true,
      name: 'Test Filter',
      isSearchable: true,
      data: [
        { id: 1, name: 'Option 1', tenantId: 'tenant1', organizations: [{ name: 'Org 1' }], displayName: 'Org 1' },
        { id: 2, name: 'Option 2', tenantId: 'tenant2', organizations: [{ name: 'Org 2' }], displayName: 'Org 2' }
      ]
    },
    isFacility: false,
    setSelectedRole: mockSetSelectedRole,
    setSelectedFacility: mockSetSelectedFacility,
    filterCount: 2,
    placeholder: 'Search Facility'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly when isShow is true', () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    expect(screen.getByText('Test Filter')).toBeInTheDocument();
  });

  it('does not render when isShow is false', () => {
    render(
      <Provider store={store}>
        <TableFilter {...{ ...defaultProps, filterData: { ...defaultProps.filterData, isShow: false } }} />
      </Provider>
    );
    expect(screen.queryByText('Test Filter')).not.toBeInTheDocument();
  });

  it('opens dropdown when clicked', () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));
    expect(screen.getByPlaceholderText('Search Facility')).toBeInTheDocument();
  });

  it('handles search functionality', async () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const searchInput = screen.getByPlaceholderText('Search Facility');
    fireEvent.input(searchInput, { target: { value: 'Option 1' } });
    await act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(screen.getByText(/Org 1/)).toBeInTheDocument();
      expect(screen.queryByText(/Org 2/)).not.toBeInTheDocument();
    });
  });

  it('handles select all for roles', async () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const selectAllCheckbox = screen.getByLabelText('Select all');
    fireEvent.click(selectAllCheckbox);
    jest.advanceTimersByTime(300);

    expect(mockSetSelectedRole).toHaveBeenCalled();

    fireEvent.click(selectAllCheckbox);
    jest.advanceTimersByTime(300);
    expect(mockSetSelectedRole).toHaveBeenCalledWith(expect.any(Function));
  });

  it('handles select all for roles with multiple options', async () => {
    const multipleOptionsProps = {
      ...defaultProps,
      isFacility: false,
      setSelectedRole: mockSetSelectedRole,
      filterData: {
        ...defaultProps.filterData,
        data: [
          { id: 1, name: 'Option 1', tenantId: 'tenant1', organizations: [{ name: 'Org 1' }], displayName: 'Org 1' },
          { id: 2, name: 'Option 2', tenantId: 'tenant2', organizations: [{ name: 'Org 2' }], displayName: 'Org 2' },
          { id: 3, name: 'Option 3', tenantId: 'tenant3', organizations: [{ name: 'Org 3' }], displayName: 'Org 3' }
        ]
      }
    };

    render(
      <Provider store={store}>
        <TableFilter {...multipleOptionsProps} />
      </Provider>
    );

    fireEvent.click(screen.getByText('Test Filter'));
    const selectAllCheckbox = screen.getByLabelText('Select all');
    fireEvent.click(selectAllCheckbox);

    expect(mockSetSelectedRole).toHaveBeenCalled();
    const selectAllCallback = mockSetSelectedRole.mock.calls[0][0];
    const result = selectAllCallback([]);
    expect(result).toEqual(['Option 1', 'Option 2', 'Option 3']);
  });

  it('handles select all for facilities', async () => {
    render(
      <Provider store={store}>
        <TableFilter {...{ ...defaultProps, isFacility: true }} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const selectAllCheckbox = screen.getByLabelText('Select all');
    fireEvent.click(selectAllCheckbox);
    jest.advanceTimersByTime(300);

    expect(mockSetSelectedFacility).toHaveBeenCalled();

    fireEvent.click(selectAllCheckbox);
    jest.advanceTimersByTime(300);
    expect(mockSetSelectedFacility).toHaveBeenCalledWith(expect.any(Function));
  });

  it('handles select all for facilities with multiple options', async () => {
    const multipleOptionsProps = {
      ...defaultProps,
      isFacility: true,
      setSelectedFacility: mockSetSelectedFacility,
      filterData: {
        ...defaultProps.filterData,
        data: [
          { id: 1, name: 'Option 1', tenantId: 'tenant1', organizations: [{ name: 'Org 1' }], displayName: 'Org 1' },
          { id: 2, name: 'Option 2', tenantId: 'tenant2', organizations: [{ name: 'Org 2' }], displayName: 'Org 2' },
          { id: 3, name: 'Option 3', tenantId: 'tenant3', organizations: [{ name: 'Org 3' }], displayName: 'Org 3' }
        ]
      }
    };

    render(
      <Provider store={store}>
        <TableFilter {...multipleOptionsProps} />
      </Provider>
    );

    fireEvent.click(screen.getByText('Test Filter'));
    const selectAllCheckbox = screen.getByLabelText('Select all');
    fireEvent.click(selectAllCheckbox);

    expect(mockSetSelectedFacility).toHaveBeenCalled();
    const selectAllCallback = mockSetSelectedFacility.mock.calls[0][0];
    const result = selectAllCallback([]);
    expect(result).toEqual(['tenant1', 'tenant2', 'tenant3']);
  });

  it('handles individual selection for roles', () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const option1Checkbox = screen.getByLabelText(/Org 1/);
    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedRole).toHaveBeenCalled();
  });

  it('handles individual selection for facilities', () => {
    render(
      <Provider store={store}>
        <TableFilter {...{ ...defaultProps, isFacility: true }} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const option1Checkbox = screen.getByLabelText('Option 1 Org 1');
    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedFacility).toHaveBeenCalled();
  });

  it('closes dropdown when clicking outside', () => {
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    expect(screen.getByPlaceholderText('Search Facility')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByPlaceholderText('Search Facility')).not.toBeInTheDocument();
  });

  it('displays no results message when search has no matches', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <Provider store={store}>
        <TableFilter {...defaultProps} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    const searchInput = screen.getByPlaceholderText('Search Facility');
    await user.type(searchInput, 'No Match');
    await act(async () => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(screen.getByText('No results found')).toBeInTheDocument();
    });
  });

  it('handles adding and removing facility tenant IDs', async () => {
    render(
      <Provider store={store}>
        <TableFilter
          {...{
            ...defaultProps,
            isFacility: true,
            setSelectedFacility: mockSetSelectedFacility
          }}
        />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));
    const option1Checkbox = screen.getByLabelText('Option 1 Org 1');
    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedFacility).toHaveBeenLastCalledWith(expect.any(Function));

    const addCallback = mockSetSelectedFacility.mock.calls[0][0];
    const resultAdd = addCallback([]);
    expect(resultAdd).toEqual(['tenant1']);

    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedFacility).toHaveBeenLastCalledWith(expect.any(Function));
    const removeCallback = mockSetSelectedFacility.mock.calls[1][0];
    const resultRemove = removeCallback(['tenant1']);
    expect(resultRemove).toEqual([]);
  });

  it('handles adding and removing role names', async () => {
    render(
      <Provider store={store}>
        <TableFilter
          {...{
            ...defaultProps,
            isFacility: false,
            setSelectedRole: mockSetSelectedRole
          }}
        />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));
    const option1Checkbox = screen.getByLabelText(/Org 1/);
    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedRole).toHaveBeenLastCalledWith(expect.any(Function));

    const addCallback = mockSetSelectedRole.mock.calls[0][0];
    const resultAdd = addCallback([]);
    expect(resultAdd).toEqual(['Option 1']);

    fireEvent.click(option1Checkbox);

    expect(mockSetSelectedRole).toHaveBeenLastCalledWith(expect.any(Function));
    const removeCallback = mockSetSelectedRole.mock.calls[1][0];
    const resultRemove = removeCallback(['Option 1']);
    expect(resultRemove).toEqual([]);
  });

  it('automatically selects "Select all" when all options are individually selected', async () => {
    const props = {
      ...defaultProps,
      isFacility: false,
      setSelectedRole: mockSetSelectedRole,
      filterData: {
        ...defaultProps.filterData,
        data: [
          { id: 1, name: 'Option 1', tenantId: 'tenant1', organizations: [{ name: 'Org 1' }], displayName: 'Org 1' },
          { id: 2, name: 'Option 2', tenantId: 'tenant2', organizations: [{ name: 'Org 2' }], displayName: 'Org 2' }
        ]
      }
    };

    render(
      <Provider store={store}>
        <TableFilter {...props} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    await act(async () => {
      fireEvent.click(screen.getByLabelText(/Org 1/));
      fireEvent.click(screen.getByLabelText(/Org 2/));
    });

    await waitFor(() => {
      const selectAllCheckbox = screen.getByLabelText('Select all') as HTMLInputElement;
      expect(selectAllCheckbox.checked).toBe(true);
    }, { timeout: 1000 });
  });

  it('automatically unselects "Select all" when any option is unselected', async () => {
    const props = {
      ...defaultProps,
      isFacility: false,
      setSelectedRole: mockSetSelectedRole,
      filterData: {
        ...defaultProps.filterData,
        data: [
          { id: 1, name: 'Option 1', tenantId: 'tenant1', organizations: [{ name: 'Org 1' }], displayName: 'Org 1' },
          { id: 2, name: 'Option 2', tenantId: 'tenant2', organizations: [{ name: 'Org 2' }], displayName: 'Org 2' }
        ]
      }
    };

    render(
      <Provider store={store}>
        <TableFilter {...props} />
      </Provider>
    );
    fireEvent.click(screen.getByText('Test Filter'));

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Select all'));
    });

    await waitFor(() => {
      const selectAllCheckbox = screen.getByLabelText('Select all') as HTMLInputElement;
      expect(selectAllCheckbox.checked).toBe(true);
    });

    await act(async () => {
      fireEvent.click(screen.getByLabelText(/Org 1/));
    });

    await waitFor(() => {
      const selectAllCheckbox = screen.getByLabelText('Select all') as HTMLInputElement;
      expect(selectAllCheckbox.checked).toBe(false);
    }, { timeout: 500 });
  });

  describe('facility filter controlled by the parent', () => {
    const facilityOption = (id: number) => ({
      id,
      name: `Option ${id}`,
      tenantId: `tenant${id}`,
      organizations: [{ name: `Org ${id}` }],
      displayName: `Org ${id}`
    });

    /**
     * Stands in for the parent that owns the facility selection (UserList): it feeds the selected
     * tenant ids down and applies whatever the filter sends back, so these tests exercise the real
     * round trip rather than a selection the filter keeps to itself.
     */
    const ControlledFacilityFilter = ({
      data,
      initialTenantIds = []
    }: {
      data: any[];
      initialTenantIds?: string[];
    }) => {
      const [selectedTenantIds, setSelectedTenantIds] = React.useState<string[]>(initialTenantIds);
      return (
        <TableFilter
          {...defaultProps}
          isFacility={true}
          setSelectedFacility={(update: any) => {
            mockSetSelectedFacility(update);
            setSelectedTenantIds((prev) => (typeof update === 'function' ? update(prev) : update));
          }}
          filterData={{ ...defaultProps.filterData, data, selectedTenantIds }}
        />
      );
    };

    const renderControlled = (data: any[], initialTenantIds: string[] = []) => {
      const view = render(
        <Provider store={store}>
          <ControlledFacilityFilter data={data} initialTenantIds={initialTenantIds} />
        </Provider>
      );
      fireEvent.click(screen.getByText('Test Filter'));
      return view;
    };

    // The derivation tests drive the filter directly, so each render states exactly what the parent
    // holds - which is the whole point of the facility filter being controlled.
    const facilityProps = (data: any[], selectedTenantIds: string[]) => ({
      ...defaultProps,
      isFacility: true,
      setSelectedFacility: mockSetSelectedFacility,
      filterData: { ...defaultProps.filterData, data, selectedTenantIds }
    });

    const renderDerived = (data: any[], selectedTenantIds: string[]) => {
      const view = render(
        <Provider store={store}>
          <TableFilter {...facilityProps(data, selectedTenantIds)} />
        </Provider>
      );
      fireEvent.click(screen.getByText('Test Filter'));
      return view;
    };

    const rerenderDerived = (rerender: any, data: any[], selectedTenantIds: string[]) =>
      rerender(
        <Provider store={store}>
          <TableFilter {...facilityProps(data, selectedTenantIds)} />
        </Provider>
      );

    const checkboxFor = (id: number) => screen.getByLabelText(`Option ${id} Org ${id}`) as HTMLInputElement;
    const selectAllCheckbox = () => screen.getByLabelText('Select all') as HTMLInputElement;

    it('ticks exactly the facilities the parent has selected', () => {
      renderDerived([facilityOption(1), facilityOption(2)], ['tenant1']);

      expect(checkboxFor(1).checked).toBe(true);
      expect(checkboxFor(2).checked).toBe(false);
    });

    it('unticks a facility as soon as the parent drops it, without waiting for new options', async () => {
      const { rerender } = renderDerived([facilityOption(1), facilityOption(2)], ['tenant1', 'tenant2']);
      expect(checkboxFor(2).checked).toBe(true);

      // The parent trims the selection on a district change, before the re-fetched option list has
      // arrived. The tick has to go with it - a stale tick means the dropdown is claiming a filter
      // that is no longer being applied.
      rerenderDerived(rerender, [facilityOption(1), facilityOption(2)], ['tenant1']);

      await waitFor(() => expect(checkboxFor(2).checked).toBe(false));
      expect(checkboxFor(1).checked).toBe(true);
    });

    it('keeps the tick for a facility that survives a re-fetch of the option list', async () => {
      const { rerender } = renderDerived([facilityOption(1), facilityOption(2)], ['tenant1']);

      // The option list is re-fetched (e.g. for a newly selected district) without option 2.
      rerenderDerived(rerender, [facilityOption(1), facilityOption(3)], ['tenant1']);

      await waitFor(() => expect(checkboxFor(1).checked).toBe(true));
      expect(checkboxFor(3).checked).toBe(false);
      expect(screen.queryByLabelText('Option 2 Org 2')).not.toBeInTheDocument();
    });

    it('derives "Select all" from whether the parent selection covers every option on offer', async () => {
      const { rerender } = renderDerived([facilityOption(1), facilityOption(2)], ['tenant1']);
      expect(selectAllCheckbox().checked).toBe(false);

      // Option 2 drops out of the list, so the one option left is the one already selected.
      rerenderDerived(rerender, [facilityOption(1)], ['tenant1']);

      await waitFor(() => expect(selectAllCheckbox().checked).toBe(true));
    });

    it('sends every tenant id up on "Select all" and ticks them all when they come back', async () => {
      renderControlled([facilityOption(1), facilityOption(2)]);

      await act(async () => {
        fireEvent.click(selectAllCheckbox());
      });

      await waitFor(() => {
        expect(checkboxFor(1).checked).toBe(true);
        expect(checkboxFor(2).checked).toBe(true);
        expect(selectAllCheckbox().checked).toBe(true);
      });
    });

    it('clears the parent selection on Reset', async () => {
      renderControlled([facilityOption(1), facilityOption(2)], ['tenant1', 'tenant2']);

      await act(async () => {
        fireEvent.click(screen.getByText('Reset'));
      });

      expect(mockSetSelectedFacility).toHaveBeenLastCalledWith([]);
      await waitFor(() => {
        expect(checkboxFor(1).checked).toBe(false);
        expect(checkboxFor(2).checked).toBe(false);
      });
    });

    it('ticks and unticks an individual facility through the parent', async () => {
      renderControlled([facilityOption(1), facilityOption(2)]);

      await act(async () => {
        fireEvent.click(checkboxFor(1));
      });
      await waitFor(() => expect(checkboxFor(1).checked).toBe(true));

      await act(async () => {
        fireEvent.click(checkboxFor(1));
      });
      await waitFor(() => expect(checkboxFor(1).checked).toBe(false));
    });
  });
});
