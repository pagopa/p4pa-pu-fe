import type { Mock } from 'vitest';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within
} from '../../../__tests__/renderers';
import { ManagedOrgs } from './ManagedOrgs';
import { i18nTestSetup } from '../../../__tests__/i18nTestSetup';

// Mock react-router and store as needed, similar as before
vi.mock('react-router', async () => {
  const actual = (await vi.importActual('react-router')) as Record<
    string,
    unknown
  >;
  return {
    ...actual,
    useNavigate: vi.fn(() => vi.fn()),
    generatePath: vi.fn(() => '/mock-path'),
    useSearchParams: vi.fn(() => [new URLSearchParams(), vi.fn()])
  };
});

vi.mock('../../../store/GlobalStore', () => ({
  useStore: () => ({
    state: {
      organizationId: 3
    }
  }),
  StoreProvider: ({ children }: React.PropsWithChildren<object>) => children
}));

// Mock useManagedOrgsSearch & useSearch hooks
vi.mock('../../../api/debtTypesCreated', () => ({
  useManagedOrgsSearch: vi.fn()
}));

vi.mock('../../../hooks/useSearch', () => ({
  useSearch: vi.fn()
}));

import { useManagedOrgsSearch } from '../../../api/debtTypesCreated';
import { useSearch } from '../../../hooks/useSearch';

describe('ManagedOrgs', () => {
  const mockMutateAsync = vi.fn();
  const mockApplyFilters = vi.fn();

  beforeEach(() => {
    i18nTestSetup({
      'debtTypesCreated.managedOrganizationsDataGrid.IPACode': 'IPA Code',
      'debtTypesCreated.managedOrganizationsDataGrid.managedOrg':
        'Managed Organization',
      'debtTypesCreated.managedOrganizationsDataGrid.debtTypesSet':
        'Debt Types Set',
      'commons.searchForOrganizationName': 'Search for organization name',
      'commons.search': 'Search'
    });

    vi.clearAllMocks();

    // Mock API hook to return mutate function and data
    (useManagedOrgsSearch as unknown as Mock).mockReturnValue({
      mutate: mockMutateAsync,
      data: {
        content: [
          {
            organizationId: 1,
            ipaCode: 'IPA001',
            organizationName: 'Organization 1',
            debtPositionTypeOrgCount: 5
          },
          {
            organizationId: 2,
            ipaCode: 'IPA002',
            organizationName: 'Organization 2',
            debtPositionTypeOrgCount: 10
          }
        ],
        totalPages: 1
      }
    });

    // Mock useSearch to provide query object with mutateAsync and applyFilters
    (useSearch as unknown as Mock).mockReturnValue({
      query: {
        mutateAsync: mockMutateAsync,
        data: {
          content: [
            {
              organizationId: 1,
              ipaCode: 'IPA001',
              organizationName: 'Organization 1',
              debtPositionTypeOrgCount: 5
            },
            {
              organizationId: 2,
              ipaCode: 'IPA002',
              organizationName: 'Organization 2',
              debtPositionTypeOrgCount: 10
            }
          ],
          totalPages: 1
        }
      },
      applyFilters: mockApplyFilters
    });
  });

  it('renders data grid with correct columns', async () => {
    render(<ManagedOrgs />);
    await waitFor(() => {
      expect(
        screen.getByRole('columnheader', { name: /IPA Code/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: /Managed Organization/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: /Debt Types Set/i })
      ).toBeInTheDocument();
    });
  });

  it('renders data rows correctly', async () => {
    render(<ManagedOrgs />);
    await waitFor(() => {
      const grid = screen.getByRole('table');
      expect(within(grid).getAllByText('IPA001').length).toBeGreaterThan(0);
      expect(
        within(grid).getAllByText('Organization 1').length
      ).toBeGreaterThan(0);
      expect(within(grid).getAllByText('5').length).toBeGreaterThan(0);
      expect(within(grid).getAllByText('IPA002').length).toBeGreaterThan(0);
      expect(
        within(grid).getAllByText('Organization 2').length
      ).toBeGreaterThan(0);
      expect(within(grid).getAllByText('10').length).toBeGreaterThan(0);
    });
  });

  it('calls applyFilters when search button clicked', async () => {
    render(<ManagedOrgs />);
    const searchBtn = screen.getByRole('button', { name: /search/i });
    fireEvent.click(searchBtn);
    expect(mockApplyFilters).toHaveBeenCalled();
  });

  it('navigates to the organization debt types dashboard on row action click', async () => {
    const navigate = vi.fn();
    const router = await import('react-router');
    vi.mocked(router.useNavigate).mockReturnValue(navigate);

    render(<ManagedOrgs />);
    await waitFor(() => screen.getByText('IPA001'));

    fireEvent.click(
      screen.getAllByRole('button', { name: 'commons.detail' })[0]
    );

    expect(router.generatePath).toHaveBeenCalledWith(expect.any(String), {
      organizationId: '1'
    });
    expect(navigate).toHaveBeenCalledWith('/mock-path');
  });

  it('renders an empty grid when the data has no content', async () => {
    (useSearch as unknown as Mock).mockReturnValue({
      query: { data: { content: undefined, totalPages: undefined } },
      applyFilters: mockApplyFilters
    });

    render(<ManagedOrgs />);

    await waitFor(() => {
      expect(screen.queryByText('IPA001')).not.toBeInTheDocument();
    });
  });
});
