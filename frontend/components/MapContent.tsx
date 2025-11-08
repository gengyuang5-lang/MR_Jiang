"use client";

import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix for default marker icon in Next.js
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
}

interface MapContentProps {
  onLocationSelect: (locationId: string, lat: number, lng: number) => void;
  selectedPosition: [number, number] | null;
}

function ClickHandler({ onLocationSelect }: { onLocationSelect: (locationId: string, lat: number, lng: number) => void }) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      const locationId = `LAT_${lat.toFixed(4)}_LON_${lng.toFixed(4)}`;
      const newPosition: [number, number] = [lat, lng];
      setPosition(newPosition);
      onLocationSelect(locationId, lat, lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

export default function MapContent({ onLocationSelect, selectedPosition }: MapContentProps) {
  const defaultCenter: [number, number] = [39.9042, 116.4074]; // Default to Beijing

  return (
    <MapContainer
      center={defaultCenter}
      zoom={5}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onLocationSelect={onLocationSelect} />
      {selectedPosition && <Marker position={selectedPosition} />}
    </MapContainer>
  );
}

