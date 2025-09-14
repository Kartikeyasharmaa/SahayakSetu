import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

type Report = {
  id: number;
  description: string;
  location: string;
  workername?: string;
  status: string;
};

// Fix default marker icon in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LiveMapProps {
  reports: Report[];
}

const LiveMap: React.FC<LiveMapProps> = ({ reports }) => {
  return (
    <div className="bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow-xl border border-gray-300 mb-8">
      <h2 className="text-2xl font-bold mb-4 text-purple-700 drop-shadow-md">
        Live Report Locations
      </h2>
      <MapContainer
        center={[28.6139, 77.209]} // Default center (Delhi)
        zoom={5}
        scrollWheelZoom={true}
        className="w-full h-96 rounded-2xl shadow-xl"
      >
        {/* English-only OpenStreetMap tiles */}
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {reports.map((report) => {
          if (!report.location) return null;
          const coords = report.location.split(",").map(Number);
          if (coords.length !== 2 || coords.some(isNaN)) return null;
          const [lat, lng] = coords;
          return (
            <Marker key={report.id} position={[lat, lng] as [number, number]}>
              <Popup>
                <strong>{report.description}</strong>
                <br />
                Status: {report.status.toUpperCase()}
                <br />
                Assigned to: {report.workername || "Unassigned"}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default LiveMap;

