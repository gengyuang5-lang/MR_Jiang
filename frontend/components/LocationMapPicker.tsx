"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

interface LocationMapPickerProps {
  onLocationSelect: (locationId: string, lat: number, lng: number) => void;
  initialLocation?: { lat: number; lng: number };
}

// Map component that will be dynamically loaded (client-side only)
const MapComponent = dynamic(
  () => {
    return import("./MapContent").then((mod) => mod.default);
  },
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-gray-700">Loading map...</p>
      </div>
    ),
  }
);

export default function LocationMapPicker({
  onLocationSelect,
  initialLocation,
}: LocationMapPickerProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : null
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLocationSelect = (locationId: string, lat: number, lng: number) => {
    setSelectedPosition([lat, lng]);
    onLocationSelect(locationId, lat, lng);
  };

  if (!mounted) {
    return (
      <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-gray-700">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-2">
        <p className="text-sm font-medium text-gray-800">
          Click on the map to select your location
        </p>
      </div>
      <div className="w-full h-64 rounded-lg overflow-hidden border border-gray-300">
        <MapComponent
          onLocationSelect={handleLocationSelect}
          selectedPosition={selectedPosition}
        />
      </div>
      {selectedPosition && (
        <div className="mt-2 p-2 bg-green-50 border border-green-300 rounded text-sm text-green-900">
          <span className="font-bold">✓ 位置已选择:</span> <span className="font-semibold">纬度 {selectedPosition[0].toFixed(4)}, 经度 {selectedPosition[1].toFixed(4)}</span>
        </div>
      )}
    </div>
  );
}
