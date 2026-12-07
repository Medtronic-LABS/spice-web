import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import markerIcon from '../../assets/images/marker.svg';
import './MapContainer.scss';

interface IMapContainer {
  showMarkerPopup?: boolean;
  positionState: {
    position: {
      latitude: number | any;
      longitude: number | any;
    };
    setPosition: React.Dispatch<
      React.SetStateAction<{
        latitude: number | any;
        longitude: number | any;
      }>
    >;
  };
  tempPositionState: {
    tempPosition: {
      latitude: any;
      longitude: any;
    };
    setTempPosition: React.Dispatch<
      React.SetStateAction<{
        latitude: number | any;
        longitude: number | any;
      }>
    >;
  };
  disableMarker?: boolean;
}

const MapWrapper = ({
  positionState,
  tempPositionState,
  showMarkerPopup = false,
  disableMarker = false
}: IMapContainer) => {
  const { setPosition } = positionState;
  const { tempPosition, setTempPosition } = tempPositionState;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Keep the latest callbacks reachable from the long-lived dragend listener.
  const onDragEnd = useRef((_pos: { latitude: number; longitude: number }) => {});
  onDragEnd.current = (pos) => {
    setPosition(pos);
    setTempPosition(pos);
  };

  // Create the map and marker once.
  useEffect(() => {
    const center = L.latLng(tempPosition.latitude, tempPosition.longitude);
    const map = L.map(containerRef.current as HTMLDivElement, { center, zoom: 7, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '' }).addTo(map);
    const marker = L.marker(center, {
      icon: L.icon({ iconUrl: markerIcon, iconSize: [32, 32] })
    }).addTo(map);
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLatLng();
      onDragEnd.current({ latitude: lat, longitude: lng });
    });
    mapRef.current = map;
    markerRef.current = marker;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-center the map and move the marker when the position changes.
  useEffect(() => {
    const latLng = L.latLng(tempPosition.latitude, tempPosition.longitude);
    mapRef.current?.setView(latLng);
    markerRef.current?.setLatLng(latLng);
  }, [tempPosition.latitude, tempPosition.longitude]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) {
      return;
    }
    if (disableMarker) {
      marker.dragging?.disable();
    } else {
      marker.dragging?.enable();
    }
  }, [disableMarker]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) {
      return;
    }
    if (showMarkerPopup) {
      marker.bindPopup(`Your position: ${tempPosition.latitude}, ${tempPosition.longitude}`, { minWidth: 90 });
    } else {
      marker.unbindPopup();
    }
  }, [showMarkerPopup, tempPosition.latitude, tempPosition.longitude]);

  return <div ref={containerRef} className='ds-block m-auto' style={{ height: '250px', width: '700px' }} />;
};

export default MapWrapper;
