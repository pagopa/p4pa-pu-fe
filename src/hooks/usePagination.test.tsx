import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '../__tests__/renderers';
import { usePagination } from './usePagination';
import utils from '../utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options ? `${key}:${JSON.stringify(options)}` : key
  })
}));

describe('usePagination', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.history.replaceState({}, '', '#');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('uses default pagination values and announces results', () => {
    const { result } = renderHook(() =>
      usePagination({ totalPages: 3, totalItems: 10 })
    );

    expect(result.current.page).toBe(1);
    expect(result.current.pageSize).toBe(10);
    expect(result.current.sortModel).toEqual([]);

    act(() => {
      vi.runAllTimers();
    });

    expect(result.current.announcement).toBe(
      'a11y.grid.filtersApplied:{"count":3}'
    );
  });

  it('does not announce when there are no pages or items', () => {
    const { result } = renderHook(() =>
      usePagination({ totalPages: 0, totalItems: 0 })
    );

    act(() => {
      vi.runAllTimers();
    });

    expect(result.current.announcement).toBe('');
  });

  it('reads pagination and sorting from the hash', () => {
    window.history.replaceState(
      {},
      '',
      '#page=2&size=25&sortField=name&sortDirection=desc&other=value'
    );

    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    expect(result.current.page).toBe(2);
    expect(result.current.pageSize).toBe(25);
    expect(result.current.sortModel).toEqual([{ field: 'name', sort: 'desc' }]);
  });

  it('falls back when hash values are invalid', () => {
    window.history.replaceState({}, '', '#page=abc&size=-1');

    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    expect(result.current.page).toBe(1);
    expect(result.current.pageSize).toBe(10);
  });

  it('falls back to the initial sort when hash direction is invalid', () => {
    window.history.replaceState({}, '', '#sortField=name&sortDirection=wrong');

    const initialSortModel = [{ field: 'name', sort: 'asc' as const }];
    const { result } = renderHook(() =>
      usePagination({ totalPages: 5, initialSortModel })
    );

    expect(result.current.sortModel).toEqual(initialSortModel);
  });

  it('ignores a sort direction without a field', () => {
    window.history.replaceState({}, '', '#sortDirection=asc');

    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    expect(result.current.sortModel).toEqual([]);
  });

  it('updates page and size in the hash and announces the changes', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);
    window.history.replaceState(
      {},
      '',
      '#page=2&size=20&sortField=name&sortDirection=asc'
    );

    const { result } = renderHook(() => usePagination({ totalPages: 4 }));

    act(() => {
      result.current.handlePageChange(3);
    });
    expect(setSpy).toHaveBeenLastCalledWith(
      'page=3&size=20&sortDirection=asc&sortField=name'
    );

    act(() => {
      vi.runAllTimers();
    });
    expect(result.current.announcement).toBe(
      'a11y.grid.pageChanged:{"newPage":3,"totalPages":4}'
    );

    act(() => {
      result.current.handlePageSizeChange(50);
    });
    expect(setSpy).toHaveBeenLastCalledWith(
      'page=2&size=50&sortDirection=asc&sortField=name'
    );

    act(() => {
      vi.runAllTimers();
    });
    expect(result.current.announcement).toBe(
      'a11y.grid.pageSizeChanged:{"pageSize":50}'
    );
  });

  it('updates hash without sort fields when no sort is active', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);

    const { result } = renderHook(() => usePagination({ totalPages: 4 }));

    act(() => {
      result.current.handlePageChange(2);
    });

    expect(setSpy).toHaveBeenCalledWith('page=2&size=10');
  });
});
