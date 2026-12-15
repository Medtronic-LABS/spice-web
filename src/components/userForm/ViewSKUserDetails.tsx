import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import CustomTable from '../customTable/CustomTable';
import CustomTooltip from '../tooltip';
import useAppTypeConfigs from '../../hooks/appTypeBasedConfigs';
import {
  shasthyaShebikaByKormiIdSelector,
  shasthyaShebikaByKormiIdLoadingSelector
} from '../../store/healthFacility/selectors';
import { getSubVillagesSelector, getSubVillagesLoadingSelector } from '../../store/region/selectors';
import { ISubVillage } from '../../store/region/types';
import { IHFUserGet, IShasthyaShebikaByKormiIdItem, IShasthyaShebikaSubVillage } from '../../store/healthFacility/types';
import styles from './ViewSKUserDetails.module.scss';

interface IViewSKUserDetailsProps {
  user: IHFUserGet;
}

/**
 * Formats the villages value which may be a list of village objects or ids
 * @param villages - The villages value from user details
 */
const formatVillages = (villages: any[]): string =>
  (villages || [])
    .map((village: any) => (village && typeof village === 'object' ? village.name : village))
    .filter(Boolean)
    .join(', ');

/**
 * Formats a date value for display (e.g. 12 Mar 2026)
 * @param date - The date string to format
 */
const formatDisplayDate = (date?: string | null): string => {
  if (!date) {
    return '';
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Resolves an active/deleted flag pair into a distinct status: Deleted, Active or Inactive.
 * "Inactive" (deactivated but not removed) is intentionally distinct from "Deleted" (removed).
 * @param isActive - Whether the record is active
 * @param isDeleted - Whether the record is soft-deleted
 */
const resolveStatus = (isActive?: boolean | null, isDeleted?: boolean | null): 'Deleted' | 'Active' | 'Inactive' => {
  if (isDeleted) {
    return 'Deleted';
  }
  return isActive ? 'Active' : 'Inactive';
};

/**
 * Resolves the status badge CSS class for a resolved status label.
 * @param status - Distinct status: Deleted, Active or Inactive
 */
const getStatusClass = (status: 'Deleted' | 'Active' | 'Inactive'): string => {
  if (status === 'Deleted') {
    return styles.statusDeleted;
  }
  if (status === 'Active') {
    return styles.statusActive;
  }
  return styles.statusInactive;
};

/**
 * Formats a phone number with optional country code for display.
 * @param phoneNumber - Local phone number
 * @param countryCode - Optional country dialing code
 */
const formatPhoneNumber = (phoneNumber?: string | null, countryCode?: string | null): string => {
  if (!phoneNumber) {
    return '';
  }
  const dialPrefix = countryCode ? `+${countryCode} ` : '';
  return `${dialPrefix}${phoneNumber}`;
};

/**
 * Renders a status as a colored badge so Active / Inactive / Deleted are visually distinct.
 * @param isActive - Whether the record is active
 * @param isDeleted - Whether the record is soft-deleted
 */
const renderStatusBadge = (isActive?: boolean | null, isDeleted?: boolean | null) => {
  const status = resolveStatus(isActive, isDeleted);
  const statusClass = getStatusClass(status);
  return <span className={`${styles.statusBadge} ${statusClass}`}>{status}</span>;
};

/**
 * Renders the assigned villages of an SS as chips with an assignment date tooltip
 * @param subVillages - The sub-villages assigned to the SS
 */
const renderVillageChips = (subVillages: IShasthyaShebikaSubVillage[]) => (
  <div className={styles.chipGroup}>
    {(subVillages || []).map((subVillage) => {
      const assignedOn = formatDisplayDate(subVillage.assignedAt);
      return (
        <CustomTooltip key={subVillage.id} title={assignedOn ? `Assigned ${assignedOn}` : 'Assignment date unavailable'}>
          <span className={styles.chip}>{subVillage.name}</span>
        </CustomTooltip>
      );
    })}
  </div>
);

/**
 * ViewSKUserDetails component
 * Renders a compact read-only view of an SK (Shasthya Kormi) user with their
 * details, assigned unions, the SS (Shasthya Shebika) users under them, village
 * coverage (unassigned / covered by another SK's SS) and optionally removed SS
 * @param {IViewSKUserDetailsProps} props - Component props
 */
const ViewSKUserDetails = ({ user }: IViewSKUserDetailsProps) => {
  const ssUsersByKormiId = useSelector(shasthyaShebikaByKormiIdSelector);
  const ssUsersLoading = useSelector(shasthyaShebikaByKormiIdLoadingSelector);
  const allSubVillages = useSelector(getSubVillagesSelector);
  const subVillagesLoading = useSelector(getSubVillagesLoadingSelector);
  const [showRemovedSS, setShowRemovedSS] = useState(false);
  const {
    village: { p: villagePname },
    subVillage: { s: subVillageSname, p: subVillagePname }
  } = useAppTypeConfigs();

  const allSSForUser: IShasthyaShebikaByKormiIdItem[] =
    (user?.id != null && ssUsersByKormiId?.[String(user.id)]) || [];
  const ssUsers = allSSForUser.filter((item) => !item.isDeleted);
  const removedSSUsers = allSSForUser.filter((item) => item.isDeleted);

  // Village coverage across the SK's unions: unassigned, or assigned to an SS
  // that does not belong to this SK ("covered elsewhere" — a data anomaly worth surfacing).
  // Include deleted SS so villages still pointing at a soft-deleted SS of this SK
  // are not misclassified as covered by another SK.
  const ownSSIds = new Set(allSSForUser.map((item) => item.id));
  // All currently-unassigned villages — the complete coverage gap
  const unassignedVillages = (allSubVillages || []).filter(
    (subVillage: ISubVillage) => subVillage.assignedShasthyaShebikaId == null
  );
  // Drill-down subset: unassigned villages that were previously assigned to an SS
  const previouslyAssignedVillages = unassignedVillages.filter(
    (subVillage) => subVillage.previousShasthyaShebikaId != null
  );
  const coveredElsewhereVillages = (allSubVillages || []).filter(
    (subVillage: ISubVillage) =>
      subVillage.assignedShasthyaShebikaId != null && !ownSSIds.has(Number(subVillage.assignedShasthyaShebikaId))
  );

  const summaryDetails = [
    { label: 'Name', value: [user?.firstName, user?.lastName].filter(Boolean).join(' ') },
    { label: 'Username', value: user?.username },
    { label: 'Phone Number', value: formatPhoneNumber(user?.phoneNumber, user?.countryCode) },
    { label: 'Gender', value: user?.gender },
    { label: 'Role', value: (user?.roles || []).map((role) => role.displayName || role.name).join(', ') },
    { label: 'Branch', value: (user?.branches || []).map((branch) => branch.name).join(', ') },
    {
      label: 'Program Organizer',
      value: [user?.programOrganizer?.firstName, user?.programOrganizer?.lastName].filter(Boolean).join(' ')
    },
    { label: `Assigned ${villagePname}`, value: formatVillages(user?.villages as any[]) }
  ];

  return (
    <div className='p-1dot25' data-testid='view-sk-user-details'>
      <div className='row gy-1 mb-1dot25'>
        {summaryDetails.map(({ label, value }) => (
          <div key={label} className='col-lg-4 col-sm-6'>
            <div className='fs-0dot875 charcoal-grey-text'>{label}</div>
            <div className='primary-title text-ellipsis' title={value || undefined}>
              {value || '--'}
            </div>
          </div>
        ))}
      </div>
      <div className='fs-0dot875 charcoal-grey-text mb-0dot5'>Shasthya Shebikas (SS) ({ssUsers.length})</div>
      <CustomTable
        rowData={ssUsers}
        columnsDef={[
          { id: 1, name: 'ssId', label: 'SS ID', width: '15%' },
          { id: 2, name: 'name', label: 'Name', width: '30%' },
          {
            id: 3,
            name: 'subVillages',
            label: subVillagePname,
            width: '43%',
            cellFormatter: (rowData: IShasthyaShebikaByKormiIdItem) => renderVillageChips(rowData.subVillages)
          },
          {
            id: 4,
            name: 'isActive',
            label: 'Status',
            width: '12%',
            cellFormatter: (rowData: IShasthyaShebikaByKormiIdItem) => renderStatusBadge(rowData.isActive, false)
          }
        ]}
        isEdit={false}
        isDelete={false}
        loading={ssUsersLoading}
        isRowDisabledStyle={true}
        isActiveKey='isActive'
      />
      {!subVillagesLoading && previouslyAssignedVillages.length > 0 && (
        <div className={`mt-1dot25 ${styles.coverageSection}`} data-testid='previously-assigned-villages'>
          <div className={`fs-0dot875 mb-0dot5 ${styles.warningTitle}`}>
            Previously assigned {subVillagePname} ({previouslyAssignedVillages.length})
          </div>
          <CustomTable
            rowData={previouslyAssignedVillages}
            columnsDef={[
              { id: 1, name: 'name', label: subVillageSname, width: '18%' },
              {
                id: 2,
                name: 'previousShasthyaShebikaSsId',
                label: 'Previous SS ID',
                width: '12%',
                cellFormatter: (rowData: ISubVillage) => rowData.previousShasthyaShebikaSsId || '--'
              },
              {
                id: 3,
                name: 'previousShasthyaShebikaName',
                label: 'Previous SS Name',
                width: '18%',
                cellFormatter: (rowData: ISubVillage) => rowData.previousShasthyaShebikaName || '--'
              },
              {
                id: 4,
                name: 'previousSsStatus',
                label: 'SS Status',
                width: '11%',
                cellFormatter: (rowData: ISubVillage) =>
                  renderStatusBadge(rowData.previousShasthyaShebikaIsActive, rowData.previousShasthyaShebikaIsDeleted)
              },
              {
                id: 5,
                name: 'previousShasthyaKormiName',
                label: 'Previous SK Name',
                width: '18%',
                cellFormatter: (rowData: ISubVillage) => rowData.previousShasthyaKormiName || '--'
              },
              {
                id: 6,
                name: 'previousSkStatus',
                label: 'SK Status',
                width: '11%',
                cellFormatter: (rowData: ISubVillage) =>
                  rowData.previousShasthyaKormiId == null
                    ? '--'
                    : renderStatusBadge(rowData.previousShasthyaKormiIsActive, rowData.previousShasthyaKormiIsDeleted)
              },
              {
                id: 7,
                name: 'previousAssignmentUnassignedAt',
                label: 'Unassigned On',
                width: '12%',
                cellFormatter: (rowData: ISubVillage) => formatDisplayDate(rowData.previousAssignmentUnassignedAt) || '--'
              }
            ]}
            isEdit={false}
            isDelete={false}
          />
        </div>
      )}
      {!subVillagesLoading && coveredElsewhereVillages.length > 0 && (
        <div className={`mt-1dot25 ${styles.coverageSection}`} data-testid='covered-elsewhere-villages'>
          <div className={`fs-0dot875 mb-0dot5 ${styles.warningTitle}`}>
            {subVillagePname} covered by another SK&apos;s SS ({coveredElsewhereVillages.length})
          </div>
          <CustomTable
            rowData={coveredElsewhereVillages}
            columnsDef={[
              { id: 1, name: 'name', label: subVillageSname, width: '22%' },
              {
                id: 2,
                name: 'assignedShasthyaKormiName',
                label: 'SK Name',
                width: '22%',
                cellFormatter: (rowData: ISubVillage) => rowData.assignedShasthyaKormiName || '--'
              },
              {
                id: 3,
                name: 'skStatus',
                label: 'SK Status',
                width: '12%',
                cellFormatter: (rowData: ISubVillage) =>
                  rowData.assignedShasthyaKormiId == null
                    ? '--'
                    : renderStatusBadge(rowData.assignedShasthyaKormiIsActive, rowData.assignedShasthyaKormiIsDeleted)
              },
              {
                id: 4,
                name: 'assignedShasthyaShebikaSsId',
                label: 'SS ID',
                width: '10%',
                cellFormatter: (rowData: ISubVillage) => rowData.assignedShasthyaShebikaSsId || '--'
              },
              {
                id: 5,
                name: 'assignedShasthyaShebikaName',
                label: 'SS Name',
                width: '22%',
                cellFormatter: (rowData: ISubVillage) => rowData.assignedShasthyaShebikaName || '--'
              },
              {
                id: 6,
                name: 'ssStatus',
                label: 'SS Status',
                width: '12%',
                cellFormatter: (rowData: ISubVillage) =>
                  renderStatusBadge(rowData.assignedShasthyaShebikaIsActive, rowData.assignedShasthyaShebikaIsDeleted)
              }
            ]}
            isEdit={false}
            isDelete={false}
          />
        </div>
      )}
      {removedSSUsers.length > 0 && (
        <div className='mt-1dot25' data-testid='removed-ss-section'>
          <button
            type='button'
            className={styles.removedToggle}
            onClick={() => setShowRemovedSS((previous) => !previous)}
            data-testid='removed-ss-toggle'
          >
            {showRemovedSS ? 'Hide' : 'Show'} removed SS ({removedSSUsers.length})
          </button>
          {showRemovedSS && (
            <div className={styles.removedTable}>
              <CustomTable
                rowData={removedSSUsers}
                columnsDef={[
                  { id: 1, name: 'ssId', label: 'SS ID', width: '12%' },
                  { id: 2, name: 'name', label: 'Name', width: '22%' },
                  {
                    id: 3,
                    name: 'subVillages',
                    label: `${subVillagePname} (at removal)`,
                    width: '34%',
                    cellFormatter: (rowData: IShasthyaShebikaByKormiIdItem) => renderVillageChips(rowData.subVillages)
                  },
                  {
                    id: 4,
                    name: 'deletedAt',
                    label: 'Removed On',
                    width: '16%',
                    cellFormatter: (rowData: IShasthyaShebikaByKormiIdItem) =>
                      formatDisplayDate(rowData.deletedAt) || '--'
                  },
                  {
                    id: 5,
                    name: 'deletedByName',
                    label: 'Removed By',
                    width: '16%',
                    cellFormatter: (rowData: IShasthyaShebikaByKormiIdItem) => rowData.deletedByName || '--'
                  }
                ]}
                isEdit={false}
                isDelete={false}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ViewSKUserDetails;
