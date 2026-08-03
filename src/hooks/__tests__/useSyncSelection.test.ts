import { renderHook } from '@testing-library/react';
import useSyncSelection from '../useSyncSelection';

const createMockForm = () => ({
  change: jest.fn()
});

describe('useSyncSelection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prunes invalid multi-select values after fetch completes', () => {
    const form = createMockForm();
    const selected = [
      { id: 1, name: 'Valid' },
      { id: 99, name: 'Invalid' }
    ];

    const { rerender } = renderHook(
      ({ loading, list }) =>
        useSyncSelection({
          loading,
          list,
          selected,
          fieldName: 'users.0.districts',
          form: form as any
        }),
      {
        initialProps: {
          loading: true,
          list: [{ id: 1, name: 'Valid' }]
        }
      }
    );

    expect(form.change).not.toHaveBeenCalled();

    rerender({
      loading: false,
      list: [{ id: 1, name: 'Valid' }]
    });

    expect(form.change).toHaveBeenCalledWith('users.0.districts', [{ id: 1, name: 'Valid' }]);
  });

  it('does not change the form when all multi-select values are still valid', () => {
    const form = createMockForm();
    const selected = [{ id: 1, name: 'Valid' }];

    const { rerender } = renderHook(
      ({ loading, list }) =>
        useSyncSelection({
          loading,
          list,
          selected,
          fieldName: 'users.0.districts',
          form: form as any
        }),
      {
        initialProps: {
          loading: true,
          list: [{ id: 1, name: 'Valid' }]
        }
      }
    );

    rerender({
      loading: false,
      list: [{ id: 1, name: 'Valid' }]
    });

    expect(form.change).not.toHaveBeenCalled();
  });

  it('clears multi-select when shouldClear is true and list is empty', () => {
    const form = createMockForm();
    const selected = [{ id: 1, name: 'Stale' }];

    renderHook(() =>
      useSyncSelection({
        loading: false,
        list: [],
        selected,
        fieldName: 'users.0.chiefdoms',
        form: form as any,
        shouldClear: true
      })
    );

    expect(form.change).toHaveBeenCalledWith('users.0.chiefdoms', []);
  });

  it('clears single-select when shouldClear is true and list is empty', () => {
    const form = createMockForm();

    renderHook(() =>
      useSyncSelection({
        loading: false,
        list: [],
        selected: { id: 1, name: 'Stale' },
        fieldName: 'users.0.districts',
        form: form as any,
        shouldClear: true
      })
    );

    expect(form.change).toHaveBeenCalledWith('users.0.districts', undefined);
  });

  it('does not clear when shouldClear is false and list is empty', () => {
    const form = createMockForm();

    renderHook(() =>
      useSyncSelection({
        loading: false,
        list: [],
        selected: [{ id: 1, name: 'Keep' }],
        fieldName: 'users.0.districts',
        form: form as any,
        shouldClear: false
      })
    );

    expect(form.change).not.toHaveBeenCalled();
  });

  it('does not prune until loading transitions from true to false', () => {
    const form = createMockForm();
    const selected = [
      { id: 1, name: 'Valid' },
      { id: 99, name: 'Invalid' }
    ];

    renderHook(() =>
      useSyncSelection({
        loading: false,
        list: [{ id: 1, name: 'Valid' }],
        selected,
        fieldName: 'users.0.districts',
        form: form as any
      })
    );

    expect(form.change).not.toHaveBeenCalled();
  });

  it('skips pruning non-array selected values when multiOnly is true', () => {
    const form = createMockForm();

    const { rerender } = renderHook(
      ({ loading, list }) =>
        useSyncSelection({
          loading,
          list,
          selected: { id: 99, name: 'Single' },
          fieldName: 'users.0.villages',
          form: form as any,
          multiOnly: true
        }),
      {
        initialProps: {
          loading: true,
          list: [{ id: 1, name: 'V1' }]
        }
      }
    );

    rerender({
      loading: false,
      list: [{ id: 1, name: 'V1' }]
    });

    expect(form.change).not.toHaveBeenCalled();
  });

  it('clears invalid single-select value after fetch completes', () => {
    const form = createMockForm();

    const { rerender } = renderHook(
      ({ loading, list }) =>
        useSyncSelection({
          loading,
          list,
          selected: { id: 99, name: 'Invalid' },
          fieldName: 'users.0.districts',
          form: form as any
        }),
      {
        initialProps: {
          loading: true,
          list: [{ id: 1, name: 'Valid' }]
        }
      }
    );

    rerender({
      loading: false,
      list: [{ id: 1, name: 'Valid' }]
    });

    expect(form.change).toHaveBeenCalledWith('users.0.districts', undefined);
  });

  it('keeps valid single-select value after fetch completes', () => {
    const form = createMockForm();

    const { rerender } = renderHook(
      ({ loading, list }) =>
        useSyncSelection({
          loading,
          list,
          selected: { id: 1, name: 'Valid' },
          fieldName: 'users.0.districts',
          form: form as any
        }),
      {
        initialProps: {
          loading: true,
          list: [{ id: 1, name: 'Valid' }]
        }
      }
    );

    rerender({
      loading: false,
      list: [{ id: 1, name: 'Valid' }]
    });

    expect(form.change).not.toHaveBeenCalled();
  });
});
