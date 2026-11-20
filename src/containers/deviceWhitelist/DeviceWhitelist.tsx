import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Field } from 'react-final-form';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customTable/CustomTable';
import ConfirmationModalPopup from '../../components/customTable/ConfirmationModalPopup';
import ModalForm from '../../components/modal/ModalForm';
import TextInput from '../../components/formFields/TextInput';
import APPCONSTANTS from '../../constants/appConstants';
import { useTablePaginationHook } from '../../hooks/tablePagination';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import {
  clearDeviceWhitelist,
  createDeviceWhitelistRequest,
  fetchDeviceWhitelistRequest,
  updateDeviceWhitelistStatusRequest
} from '../../store/deviceWhitelist/actions';
import {
  deviceWhitelistLoadingSelector,
  deviceWhitelistSelector,
  deviceWhitelistTotalCountSelector
} from '../../store/deviceWhitelist/selectors';
import { IDeviceWhitelist } from '../../store/deviceWhitelist/types';
import { useAppDispatch } from '../../store/hooks';

/** Same limits the backend applies to a device id (DeviceBindingService.DEVICE_ID_PATTERN). */
const DEVICE_ID_MAX_LENGTH = 128;
const DEVICE_ID_PATTERN = /^[A-Za-z0-9._-]+$/;
/** The backend truncates anything longer, so stop the user typing past it instead. */
const DESCRIPTION_MAX_LENGTH = 255;

const STATUS_OPTIONS = [
  { id: 1, name: 'Active' },
  { id: 2, name: 'Inactive' }
];

interface IDeviceWhitelistForm {
  deviceWhitelist?: {
    deviceId?: string;
    description?: string;
  };
}

/**
 * Validates the device id against the format the backend accepts, after trimming as the backend does.
 */
export const validateDeviceId = (value?: string): string | undefined => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return APPCONSTANTS.DEVICE_WHITELIST_DEVICE_ID_REQUIRED;
  }
  if (trimmed.length > DEVICE_ID_MAX_LENGTH || !DEVICE_ID_PATTERN.test(trimmed)) {
    return APPCONSTANTS.DEVICE_WHITELIST_INVALID_DEVICE_ID;
  }
  return undefined;
};

/**
 * Formats an ISO timestamp as a locale date and time string.
 */
const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

/**
 * DeviceWhitelist component for SUPER_USER / SUPER_ADMIN to manage the devices that may log in as any
 * user without being bound. Lists the whitelisted devices, toggles each one active or inactive, and adds
 * new ones.
 * @returns {React.ReactElement}
 */
const DeviceWhitelist = (): React.ReactElement => {
  const dispatch = useAppDispatch();
  const { listParams, handleSearch, handlePage } = useTablePaginationHook();
  const deviceWhitelist = useSelector(deviceWhitelistSelector);
  const totalCount = useSelector(deviceWhitelistTotalCountSelector);
  const loading = useSelector(deviceWhitelistLoadingSelector);
  const [activeFilter, setActiveFilter] = useState<boolean | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusRow, setStatusRow] = useState<IDeviceWhitelist | null>(null);

  /**
   * Fetches the current page. The API pages from zero while the table pages from one.
   */
  const fetchDetails = useCallback(() => {
    dispatch(
      fetchDeviceWhitelistRequest({
        payload: {
          search: listParams.searchTerm || undefined,
          active: activeFilter,
          page: listParams.page - APPCONSTANTS.INITIAL_PAGE,
          size: listParams.rowsPerPage
        },
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_WHITELIST_FETCH_ERROR));
        }
      })
    );
  }, [dispatch, activeFilter, listParams.searchTerm, listParams.page, listParams.rowsPerPage]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  /**
   * Clear the device whitelist on unmount.
   */
  useEffect(() => {
    return () => {
      dispatch(clearDeviceWhitelist());
    };
  }, [dispatch]);

  /**
   * Handles the Status filter. Nothing selected lists both active and inactive devices.
   */
  const handleFilterChange = (optionIds: number[]) => {
    handlePage(APPCONSTANTS.INITIAL_PAGE);
    setActiveFilter(optionIds.length ? optionIds[0] === STATUS_OPTIONS[0].id : null);
  };

  /**
   * Whitelists the device entered in the Add Device modal, then reloads the first page, where the new
   * entry shows up because the list is newest first.
   */
  const handleAddSubmit = useCallback(
    ({ deviceWhitelist: values }: IDeviceWhitelistForm) => {
      const deviceId = values?.deviceId?.trim();
      if (!deviceId) {
        return;
      }
      const description = values?.description?.trim();
      setSubmitting(true);
      dispatch(
        createDeviceWhitelistRequest({
          payload: { deviceId, ...(description ? { description } : {}) },
          successCb: () => {
            setSubmitting(false);
            setShowAddModal(false);
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.DEVICE_WHITELIST_CREATE_SUCCESS);
            if (listParams.page === APPCONSTANTS.INITIAL_PAGE) {
              fetchDetails();
            } else {
              handlePage(APPCONSTANTS.INITIAL_PAGE, listParams.rowsPerPage);
            }
          },
          failureCb: (e) => {
            setSubmitting(false);
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_WHITELIST_CREATE_ERROR));
          }
        })
      );
    },
    [dispatch, fetchDetails, handlePage, listParams.page, listParams.rowsPerPage]
  );

  /**
   * Flips the confirmed row's active flag and refreshes the list so the toggle shows the saved state.
   */
  const handleStatusConfirm = useCallback(() => {
    if (!statusRow) {
      return;
    }
    const active = !statusRow.active;
    setStatusRow(null);
    dispatch(
      updateDeviceWhitelistStatusRequest({
        payload: { id: statusRow.id, active },
        successCb: () => {
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            active ? APPCONSTANTS.DEVICE_WHITELIST_ACTIVATE_SUCCESS : APPCONSTANTS.DEVICE_WHITELIST_DEACTIVATE_SUCCESS
          );
          fetchDetails();
        },
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_WHITELIST_STATUS_ERROR));
        }
      })
    );
  }, [dispatch, fetchDetails, statusRow]);

  const columnDefs = useMemo(
    () => [
      { id: 1, name: 'deviceId', label: 'Device ID', width: '22%' },
      {
        id: 2,
        name: 'description',
        label: 'Description',
        width: '28%',
        cellFormatter: ({ description }: IDeviceWhitelist) => description || '-'
      },
      {
        id: 3,
        name: 'active',
        label: 'Status',
        cellFormatter: ({ active }: IDeviceWhitelist) => (active ? 'Active' : 'Inactive')
      },
      {
        id: 4,
        name: 'createdBy',
        label: 'Added By',
        cellFormatter: ({ createdBy }: IDeviceWhitelist) => createdBy || '-'
      },
      {
        id: 5,
        name: 'updatedAt',
        label: 'Updated At',
        cellFormatter: ({ updatedAt }: IDeviceWhitelist) => (updatedAt ? formatDateTime(updatedAt) : '-')
      }
    ],
    []
  );

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        <DetailCard
          header='Device Whitelist'
          buttonLabel='Add Device'
          onButtonClick={() => setShowAddModal(true)}
          isSearch={true}
          searchPlaceholder='Search by device ID or description'
          onSearch={handleSearch}
          isFilter={true}
          onChange={handleFilterChange}
          onFilterData={[
            {
              id: 1,
              name: 'Status',
              key: 'active',
              isFacility: false,
              isSearchable: false,
              isSingleSelect: true,
              data: STATUS_OPTIONS,
              isShow: true
            }
          ]}
        >
          <CustomTable
            loading={loading}
            rowData={deviceWhitelist}
            columnsDef={columnDefs}
            isEdit={false}
            isDelete={false}
            showActivateHeader={true}
            showActiveToggle={() => true}
            onActivateClick={setStatusRow}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={totalCount}
            handlePageChange={handlePage}
          />
        </DetailCard>
      </div>
      <ConfirmationModalPopup
        isOpen={Boolean(statusRow)}
        popupTitle={statusRow?.active ? 'Deactivate Device' : 'Activate Device'}
        cancelText='Cancel'
        submitText='Yes'
        handleCancel={() => setStatusRow(null)}
        handleSubmit={handleStatusConfirm}
        popupSize='modal-md'
        confirmationMessage={`Are you sure you want to ${statusRow?.active ? 'deactivate' : 'activate'} the device ${
          statusRow?.deviceId ?? ''
        }?`}
      />
      <ModalForm
        show={showAddModal}
        title='Add Device'
        cancelText='Cancel'
        submitText={submitting ? 'Submitting...' : 'Submit'}
        submitDisabled={submitting}
        handleCancel={() => setShowAddModal(false)}
        handleFormSubmit={handleAddSubmit}
        size='modal-md'
        render={() => (
          <div className='row gx-1dot25'>
            <div className='col-12'>
              <Field
                name='deviceWhitelist.deviceId'
                type='text'
                validate={validateDeviceId}
                render={({ input, meta }) => (
                  <TextInput
                    {...input}
                    label='Device ID'
                    placeholder='Device ID'
                    maxLength={DEVICE_ID_MAX_LENGTH}
                    error={meta.touched && typeof meta.error === 'string' ? meta.error : undefined}
                  />
                )}
              />
            </div>
            <div className='col-12'>
              <Field
                name='deviceWhitelist.description'
                type='text'
                render={({ input }) => (
                  <TextInput
                    {...input}
                    label='Description'
                    placeholder='Description'
                    required={false}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                  />
                )}
              />
            </div>
          </div>
        )}
      />
    </div>
  );
};

export default DeviceWhitelist;
