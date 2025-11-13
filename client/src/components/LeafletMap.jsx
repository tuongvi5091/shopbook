// src/components/LeafletMap.js
import React from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const LeafletMap = () => {
  return (
    <MapContainer center={[10.7769, 106.7009]} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[10.7769, 106.7009]}>
        <Popup>Văn phòng HUNIVA</Popup>
      </Marker>
    </MapContainer>
  );
};

export default LeafletMap;
