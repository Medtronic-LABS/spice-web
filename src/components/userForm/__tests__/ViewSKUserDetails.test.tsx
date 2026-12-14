import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import ViewSKUserDetails from '../ViewSKUserDetails';
import { IHFUserGet } from '../../../store/healthFacility/types';

// Mutable so individual tests can override region.subVillages before rendering.
const mockState: { region: any; healthFacility: any } = {
  region: {
    subVillages: [] as any[],
    subVillagesLoading: false
  },
  healthFacility: {
    shasthyaShebikaByKormiId: {
      '123': [
        {
          id: 201,
          name: 'Shebika One',
          phoneNumber: '01711111111',
          ssId: 'SS01',
          shasthyaKormiId: 123,
          shasthyaKormiName: 'Jahanara Begum',
          isActive: true,
          subVillages: [
            { id: 30, name: 'Sub Village A1' },
            { id: 31, name: 'Sub Village A2' }
          ]
        },
        {
          id: 202,
          name: 'Shebika Two',
          phoneNumber: '01722222222',
          ssId: 'SS02',
          shasthyaKormiId: 123,
          shasthyaKormiName: 'Jahanara Begum',
          isActive: false,
          subVillages: []
        }
      ]
    } as Record<string, any[]>,
    shasthyaShebikaByKormiIdLoading: false
  }
};

const initialSubVillages = mockState.region.subVillages;
const initialSSByKormi = mockState.healthFacility.shasthyaShebikaByKormiId;

// Spread mockState into a new outer object on every call so reselect's
// weakMapMemoize doesn't return cached results when in-place mutations would
// otherwise be invisible.
jest.mock('react-redux', () => ({
  useSelector: jest.fn((selector: (state: any) => any) => selector({ ...mockState }))
}));

// Bangladesh display values: village -> Union, subVillage -> Village
jest.mock('../../../hooks/appTypeBasedConfigs', () => ({
  __esModule: true,
  default: () => ({
    village: { s: 'Union', p: 'Unions' },
    subVillage: { s: 'Village', p: 'Villages' }
  })
}));

const skUser = {
  id: 123,
  firstName: 'Jahanara',
  lastName: 'Begum',
  gender: 'Female',
  phoneNumber: '01700000000',
  username: 'jahanara.begum',
  email: 'jahanara.begum@example.com',
  countryCode: '880',
  roles: [{ id: 5, name: 'SHASTIYA_KORMI', displayName: 'Shasthya Kormi', appTypes: ['COMMUNITY'] }],
  tenantId: 1,
  villages: [
    { id: 10, name: 'Village A' },
    { id: 11, name: 'Village B' }
  ],
  supervisor: null,
  programOrganizer: { id: 77, firstName: 'Rafiq', lastName: 'Islam' },
  organizations: [],
  branches: [{ id: 50, name: 'Branch One' }]
} as unknown as IHFUserGet;

describe('ViewSKUserDetails', () => {
  it('should render SK user details', () => {
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('Jahanara Begum')).toBeInTheDocument();
    expect(screen.getByText('jahanara.begum')).toBeInTheDocument();
    expect(screen.getByText('+880 01700000000')).toBeInTheDocument();
    expect(screen.getByText('Female')).toBeInTheDocument();
    expect(screen.getByText('Shasthya Kormi')).toBeInTheDocument();
    expect(screen.getByText('Branch One')).toBeInTheDocument();
  });

  it('should render the linked program organizer name', () => {
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('Program Organizer')).toBeInTheDocument();
    expect(screen.getByText('Rafiq Islam')).toBeInTheDocument();
  });

  it('should render a placeholder when no program organizer is linked', () => {
    render(<ViewSKUserDetails user={{ ...skUser, programOrganizer: null } as unknown as IHFUserGet} />);
    expect(screen.getByText('Program Organizer').nextSibling).toHaveTextContent('--');
  });

  it('should render assigned unions as a comma separated list', () => {
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('Assigned Unions')).toBeInTheDocument();
    expect(screen.getByText('Village A, Village B')).toBeInTheDocument();
  });

  it('should use the subVillage display name for the SS table column header', () => {
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('Villages')).toBeInTheDocument();
    expect(screen.queryByText('Sub Villages')).not.toBeInTheDocument();
  });

  it('should render the SS users assigned to the SK with sub villages and status', () => {
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('SS01')).toBeInTheDocument();
    expect(screen.getByText('Shebika One')).toBeInTheDocument();
    expect(screen.getByText('Sub Village A1')).toBeInTheDocument();
    expect(screen.getByText('Sub Village A2')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('SS02')).toBeInTheDocument();
    expect(screen.getByText('Shebika Two')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('should not render a phone number column in the SS table', () => {
    render(<ViewSKUserDetails user={skUser} />);
    // SS phone numbers are mostly unpopulated and optional in add/edit, so the column is omitted
    expect(screen.queryByText('01711111111')).not.toBeInTheDocument();
    expect(screen.queryByText('01722222222')).not.toBeInTheDocument();
  });

  it('should render placeholders for missing values and no records for SK without SS users', () => {
    const userWithoutAssignments = {
      ...skUser,
      id: 999,
      villages: [],
      branches: []
    } as unknown as IHFUserGet;
    render(<ViewSKUserDetails user={userWithoutAssignments} />);
    // Branch and Assigned Unions values fall back to '--'
    expect(screen.getAllByText('--').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('No records found')).toBeInTheDocument();
  });

  it('should show the active SS count in the SS section heading', () => {
    render(<ViewSKUserDetails user={skUser} />);
    // Two SS in the store; both are non-deleted so both count
    expect(screen.getByText('Shasthya Shebikas (SS) (2)')).toBeInTheDocument();
  });
});

describe('ViewSKUserDetails - coverage and history sections', () => {
  afterEach(() => {
    // Restore shared mock state after tests that mutate it
    mockState.region.subVillages = initialSubVillages;
    mockState.region.subVillagesLoading = false;
    mockState.healthFacility.shasthyaShebikaByKormiId = initialSSByKormi;
  });

  it('should render the "covered by another SK" table with SS and SK names and statuses', () => {
    mockState.region.subVillages = [
      {
        id: 501,
        name: 'Cross Village',
        // assigned to an SS that is NOT one of this SK's SS (201/202)
        assignedShasthyaShebikaId: 999,
        assignedShasthyaShebikaSsId: 'SS09',
        assignedShasthyaShebikaName: 'Other Shebika',
        assignedShasthyaShebikaIsActive: true,
        assignedShasthyaShebikaIsDeleted: false,
        assignedShasthyaKormiId: 77,
        assignedShasthyaKormiName: 'Other Kormi',
        assignedShasthyaKormiIsActive: false,
        assignedShasthyaKormiIsDeleted: false
      }
    ];
    render(<ViewSKUserDetails user={skUser} />);
    const coveredTable = screen.getByTestId('covered-elsewhere-villages');
    expect(coveredTable).toBeInTheDocument();
    expect(within(coveredTable).getByText('Cross Village')).toBeInTheDocument();
    expect(within(coveredTable).getByText('Other Shebika')).toBeInTheDocument();
    expect(within(coveredTable).getByText('Other Kormi')).toBeInTheDocument();
    // SS active, SK inactive — both statuses present within this table
    expect(within(coveredTable).getByText('Active')).toBeInTheDocument();
    expect(within(coveredTable).getByText('Inactive')).toBeInTheDocument();
  });

  it('should render the "previously assigned" table with previous SS and SK, and hide unassigned chips', () => {
    mockState.region.subVillages = [
      // Never assigned - should NOT create a previously-assigned row
      { id: 601, name: 'Empty Village', assignedShasthyaShebikaId: null },
      // Previously assigned to a now-inactive SS under a different SK
      {
        id: 602,
        name: 'Ex Village',
        assignedShasthyaShebikaId: null,
        previousShasthyaShebikaId: 88,
        previousShasthyaShebikaSsId: 'SS14',
        previousShasthyaShebikaName: 'Former Shebika',
        previousShasthyaShebikaIsActive: false,
        previousShasthyaShebikaIsDeleted: false,
        previousShasthyaKormiId: 52,
        previousShasthyaKormiName: 'Former Kormi',
        previousShasthyaKormiIsActive: true,
        previousShasthyaKormiIsDeleted: false,
        previousAssignmentUnassignedAt: '2026-06-27T22:53:26+05:30'
      }
    ];
    render(<ViewSKUserDetails user={skUser} />);
    const table = screen.getByTestId('previously-assigned-villages');
    expect(table).toBeInTheDocument();
    expect(screen.getByText('Ex Village')).toBeInTheDocument();
    expect(screen.getByText('SS14')).toBeInTheDocument();
    expect(screen.getByText('Former Shebika')).toBeInTheDocument();
    expect(screen.getByText('Former Kormi')).toBeInTheDocument();
    // The unassigned chips section was dropped
    expect(screen.queryByTestId('unassigned-villages')).not.toBeInTheDocument();
    // Never-assigned village should not appear in the previously-assigned table
    expect(screen.queryByText('Empty Village')).not.toBeInTheDocument();
  });

  it('should render a Deleted status badge for a soft-deleted previous SS', () => {
    mockState.region.subVillages = [
      {
        id: 603,
        name: 'Removed SS Village',
        assignedShasthyaShebikaId: null,
        previousShasthyaShebikaId: 90,
        previousShasthyaShebikaSsId: 'SS20',
        previousShasthyaShebikaName: 'Deleted Shebika',
        previousShasthyaShebikaIsActive: false,
        previousShasthyaShebikaIsDeleted: true
      }
    ];
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.getByText('Deleted')).toBeInTheDocument();
  });

  it('should render the removed SS section only when there are deleted SS', () => {
    mockState.healthFacility.shasthyaShebikaByKormiId = {
      '123': [
        {
          id: 201,
          name: 'Active Shebika',
          ssId: 'SS01',
          shasthyaKormiId: 123,
          isActive: true,
          isDeleted: false,
          subVillages: []
        },
        {
          id: 210,
          name: 'Removed Shebika',
          ssId: 'SS05',
          shasthyaKormiId: 123,
          isActive: false,
          isDeleted: true,
          deletedByName: 'Admin User',
          deletedAt: '2026-07-02T10:00:00+05:30',
          subVillages: []
        }
      ]
    };
    render(<ViewSKUserDetails user={skUser} />);
    // Removed SS is excluded from the main table count (only 1 active)
    expect(screen.getByText('Shasthya Shebikas (SS) (1)')).toBeInTheDocument();
    // Toggle appears with the removed count
    const toggle = screen.getByTestId('removed-ss-toggle');
    expect(toggle).toHaveTextContent('Show removed SS (1)');
  });

  it('should not treat villages assigned to this SK deleted SS as covered elsewhere', () => {
    mockState.healthFacility.shasthyaShebikaByKormiId = {
      '123': [
        {
          id: 201,
          name: 'Active Shebika',
          ssId: 'SS01',
          shasthyaKormiId: 123,
          isActive: true,
          isDeleted: false,
          subVillages: []
        },
        {
          id: 210,
          name: 'Removed Shebika',
          ssId: 'SS05',
          shasthyaKormiId: 123,
          isActive: false,
          isDeleted: true,
          subVillages: []
        }
      ]
    };
    mockState.region.subVillages = [
      {
        id: 701,
        name: 'Still On Deleted SS',
        assignedShasthyaShebikaId: 210,
        assignedShasthyaShebikaSsId: 'SS05',
        assignedShasthyaShebikaName: 'Removed Shebika',
        assignedShasthyaShebikaIsActive: false,
        assignedShasthyaShebikaIsDeleted: true,
        assignedShasthyaKormiId: 123,
        assignedShasthyaKormiName: 'Jahanara Begum',
        assignedShasthyaKormiIsActive: true,
        assignedShasthyaKormiIsDeleted: false
      }
    ];
    render(<ViewSKUserDetails user={skUser} />);
    expect(screen.queryByTestId('covered-elsewhere-villages')).not.toBeInTheDocument();
  });
});
