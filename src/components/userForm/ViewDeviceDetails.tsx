import React from 'react';
import APPCONSTANTS from '../../constants/appConstants';
import destructiveStyles from '../button/DestructiveButton.module.scss';

// GET /user-service/user/device-mapping/{userId} entity (UserDeviceDetailsDTO)
export interface IUserDeviceDetails {
  name?: string;
  model?: string;
  type?: string;
  deviceId?: string;
}

interface IViewDeviceDetailsProps {
  device: IUserDeviceDetails;
  deleteDisabled?: boolean;
  onCancel: () => void;
  onDelete: () => void;
}

/**
 * Modal content showing the device a mobile user is registered on, with the option to delete the mapping
 * @param {IViewDeviceDetailsProps} props - Component props
 * @returns {React.ReactElement}
 */
const ViewDeviceDetails = ({
  device,
  deleteDisabled = false,
  onCancel,
  onDelete
}: IViewDeviceDetailsProps): React.ReactElement => (
  <>
    <div className='modal-body px-1dot25 py-1dot5'>
      <div className='row gy-1'>
        {[
          { label: 'Device Name', value: device.name },
          { label: 'Model', value: device.model },
          { label: 'Type', value: device.type },
          { label: 'Device ID', value: device.deviceId }
        ].map(({ label, value }) => (
          <div className='col-12 d-flex' key={label}>
            <span className='fw-bold me-0dot5'>{label}:</span>
            <span className='text-break' data-testid={`device-${label}`}>
              {value || '-'}
            </span>
          </div>
        ))}
      </div>
      <div className='mt-1dot5'>
        <span className='fw-bold'>Note: </span>
        {APPCONSTANTS.DEVICE_MAPPING_DELETE_NOTE}
      </div>
    </div>
    <div className='modal-footer py-0dot75 px-1dot25 gap-0dot75'>
      <button type='button' className='btn secondary-btn me-0dot5' onClick={onCancel}>
        Cancel
      </button>
      <button
        type='button'
        className={`btn primary-btn ${destructiveStyles.destructive}`}
        data-testid='delete-device-mapping'
        disabled={deleteDisabled}
        onClick={onDelete}
      >
        Delete Device Mapping
      </button>
    </div>
  </>
);

export default ViewDeviceDetails;
