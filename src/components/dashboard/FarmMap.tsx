"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet default icon issue with Next.js bundler
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface FarmNode {
  id: number;
  name: string;
  online: boolean;
}

interface FarmMapProps {
  lat: number;
  lng: number;
  farmName: string;
  nodes?: FarmNode[];
}

export default function FarmMap({ lat, lng, farmName, nodes = [] }: FarmMapProps) {
  // Force map to re-render when coordinates change
  const key = `${lat}-${lng}`;

  return (
    <div className="h-48 md:h-64 w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
      <MapContainer
        key={key}
        center={[lat, lng]}
        zoom={15}
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Farm location marker */}
        <Marker position={[lat, lng]}>
          <Popup>
            <div className="text-sm">
              <p className="font-semibold">{farmName}</p>
              <p className="text-zinc-500 text-xs mt-1">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </p>
              {nodes.length > 0 && (
                <div className="mt-2 space-y-0.5">
                  {nodes.map((node) => (
                    <div key={node.id} className="flex items-center gap-1.5 text-xs">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          node.online ? "bg-emerald-500" : "bg-zinc-400"
                        }`}
                      />
                      <span>{node.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
