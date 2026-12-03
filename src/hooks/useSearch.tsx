import { useEffect } from 'react';
import type { UseMutationResult } from '@tanstack/react-query';
import utils from '../utils';
import { decodeHash, useHashParamsListener } from './useHashParamsListener';
import { trimStringValues } from '../utils/textUtils';

export type SearchVariables<T> = {
  filters: T;
  pagination: { page: number; size: number };
  sort: Array<string>;
};

export type UseSearchProps<T, TData = unknown, TError = unknown> = {
  filters: T;
  initialPage?: number;
  initialSize?: number;
  query: UseMutationResult<TData, TError, SearchVariables<T>>;
};

/**
 * React Hook for managing search interfaces with filter state,
 * pagination (with URL hash sync), and sort, performing query on changes.
 */
export function useSearch<
  T extends Record<string, unknown>,
  TData = unknown,
  TError = unknown
>({
  filters,
  query,
  id = '',
  filtersExcluded = [],
  skipInitialFetch = false
}: UseSearchProps<T, TData, TError> & {
  id?: string;
  filtersExcluded?: Array<string>;
  /* Do not perform any request (not even on mount) while true. Use it when
  the page shows an empty state until the user applies valid filters.
  Flipping it to false triggers the first request. */
  skipInitialFetch?: boolean;
}) {
  const {
    page: hashPage = 1,
    size = 10,
    sortDirection,
    sortField
  } = useHashParamsListener(id) as {
    page: number;
    size: number;
    sortDirection: string;
    sortField: string;
  };

  const page = hashPage > 0 ? hashPage - 1 : 0;

  const sort =
    sortDirection && sortField ? [`${sortField},${sortDirection}`] : [];

  useEffect(() => {
    if (skipInitialFetch) return;

    const filteredFilters = Object.fromEntries(
      Object.entries(filters)
        .filter(([key]) => key.startsWith(id) || filtersExcluded.includes(key))
        .map(([key, value]) => [key.replace(id, ''), value])
    ) as T;
    query.mutateAsync({
      filters: filteredFilters,
      pagination: { size, page },
      sort
    });
  }, [page, size, sortDirection, sortField, skipInitialFetch]);

  // Handle filter application: resetting pagination and sort model
  const applyFilters = (appliedFilters: T) => {
    const trimmedFilters = trimStringValues(appliedFilters);
    const result = decodeHash() as T;
    const params = utils.URI.encode({
      ...result,
      ...trimmedFilters,
      [`${id}page`]: null,
      [`${id}size`]: null,
      [`${id}sort`]: null
    });
    utils.URI.set(params, { replace: true });
    query.mutateAsync({
      filters: Object.fromEntries(
        Object.entries(trimmedFilters)
          .filter(
            ([key]) => key.startsWith(id) || filtersExcluded.includes(key)
          )
          .map(([key, value]) => [key.replace(id, ''), value])
      ) as T,
      pagination: { size: 10, page: 0 },
      sort: []
    });

    const resultsTable = document.getElementById(`${id}data-results-table`);
    const resultsFocusable =
      resultsTable?.getElementsByClassName('MuiDataGrid-main');
    (resultsFocusable?.[0] as HTMLElement)?.focus();
  };

  return {
    applyFilters,
    query
  };
}
