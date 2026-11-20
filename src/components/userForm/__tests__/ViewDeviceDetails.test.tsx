import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ViewDeviceDetails from '../ViewDeviceDetails';
import APPCONSTANTS from '../../../constants/appConstants';

describe('ViewDeviceDetails', () => {
  const device = { name: 'Galaxy Tab', model: 'SM-T225', type: 'Tablet', deviceId: 'abc-123' };

  it('renders the device details and the delete note', () => {
    render(<ViewDeviceDetails device={device} onCancel={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByTestId('device-Device Name')).toHaveTextContent('Galaxy Tab');
    expect(screen.getByTestId('device-Model')).toHaveTextContent('SM-T225');
    expect(screen.getByTestId('device-Type')).toHaveTextContent('Tablet');
    expect(screen.getByTestId('device-Device ID')).toHaveTextContent('abc-123');
    expect(screen.getByText(APPCONSTANTS.DEVICE_MAPPING_DELETE_NOTE)).toBeInTheDocument();
  });

  it('shows a dash for missing values', () => {
    render(<ViewDeviceDetails device={{ deviceId: 'abc-123' }} onCancel={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByTestId('device-Device Name')).toHaveTextContent('-');
  });

  it('calls onCancel and onDelete from the footer buttons', () => {
    const onCancel = jest.fn();
    const onDelete = jest.fn();
    render(<ViewDeviceDetails device={device} onCancel={onCancel} onDelete={onDelete} />);
    fireEvent.click(screen.getByText('Cancel'));
    fireEvent.click(screen.getByTestId('delete-device-mapping'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('delete-device-mapping')).toHaveClass('btn', 'primary-btn');
  });

  it('disables the delete button when deleteDisabled is set', () => {
    render(<ViewDeviceDetails device={device} deleteDisabled={true} onCancel={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByTestId('delete-device-mapping')).toBeDisabled();
  });
});
