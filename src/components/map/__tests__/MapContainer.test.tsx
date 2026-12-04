import { render } from '@testing-library/react';
import MapWrapper from '../MapContainer';

const mockMap = { setView: jest.fn(), remove: jest.fn() };
const mockMarker: any = {
  addTo: jest.fn().mockReturnThis(),
  on: jest.fn(),
  setLatLng: jest.fn(),
  getLatLng: jest.fn(() => ({ lat: 5, lng: 6 })),
  bindPopup: jest.fn(),
  unbindPopup: jest.fn(),
  dragging: { enable: jest.fn(), disable: jest.fn() }
};

jest.mock('leaflet/dist/leaflet.css', () => ({}));
jest.mock('leaflet', () => ({
  __esModule: true,
  default: {
    latLng: (lat: number, lng: number) => ({ lat, lng }),
    map: jest.fn(() => mockMap),
    tileLayer: jest.fn(() => ({ addTo: jest.fn() })),
    icon: jest.fn(),
    marker: jest.fn(() => mockMarker)
  }
}));

const setup = (props: any = {}) => {
  const setPosition = jest.fn();
  const setTempPosition = jest.fn();
  const ui = (temp = { latitude: 1, longitude: 2 }) => (
    <MapWrapper
      positionState={{ position: temp, setPosition }}
      tempPositionState={{ tempPosition: temp, setTempPosition }}
      {...props}
    />
  );
  return { setPosition, setTempPosition, ui, ...render(ui()) };
};

describe('MapContainer', () => {
  beforeEach(() => jest.clearAllMocks());

  it('re-centers the map and moves the marker when the position changes', () => {
    const { rerender, ui } = setup();
    rerender(ui({ latitude: 3, longitude: 4 }));
    expect(mockMap.setView).toHaveBeenLastCalledWith({ lat: 3, lng: 4 });
    expect(mockMarker.setLatLng).toHaveBeenLastCalledWith({ lat: 3, lng: 4 });
  });

  it('reports the new position when the marker is dragged', () => {
    const { setPosition, setTempPosition } = setup();
    const dragend = mockMarker.on.mock.calls.find(([evt]: any) => evt === 'dragend')[1];
    dragend();
    expect(setPosition).toHaveBeenCalledWith({ latitude: 5, longitude: 6 });
    expect(setTempPosition).toHaveBeenCalledWith({ latitude: 5, longitude: 6 });
  });

  it('disables dragging when disableMarker is set', () => {
    setup({ disableMarker: true });
    expect(mockMarker.dragging.disable).toHaveBeenCalled();
  });

  it('binds a popup only when showMarkerPopup is set, and removes the map on unmount', () => {
    const { unmount } = setup({ showMarkerPopup: true });
    expect(mockMarker.bindPopup).toHaveBeenCalledWith('Your position: 1, 2', { minWidth: 90 });
    unmount();
    expect(mockMap.remove).toHaveBeenCalled();
  });
});
