import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Force Leaflet to recalculate tile layout after container becomes visible
function InvalidateSize() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

// Use only divIcons — never pass `undefined` as icon (crashes Leaflet when _getIconUrl is removed)
const defaultIcon = L.divIcon({
  html: `<div style="
    width: 24px; height: 24px; border-radius: 50%;
    background: linear-gradient(135deg, #3B82F6, #1D4ED8);
    border: 2px solid #fff;
    box-shadow: 0 2px 6px rgba(59,130,246,0.6);
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
  className: '',
});

const selectedIcon = L.divIcon({
  html: `<div style="
    width: 32px; height: 32px; border-radius: 50% 50% 50% 0;
    background: linear-gradient(135deg, #F97316, #EA580C);
    transform: rotate(-45deg);
    border: 2px solid #fff;
    box-shadow: 0 2px 10px rgba(249,115,22,0.7);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -34],
  className: '',
});

/**
 * MapView component
 * @param {Array}  listings   - listing objects with latitude/longitude
 * @param {object} center     - { lat, lng } override for map center
 * @param {number} zoom       - initial zoom level
 * @param {string} selectedId - listing id that gets the orange pin
 */
export default function MapView({ listings = [], center, zoom = 13, selectedId }) {
  const defaultCenter = center
    ? [center.lat, center.lng]
    : listings[0]
      ? [listings[0].latitude, listings[0].longitude]
      : [28.6139, 77.2090]; // New Delhi fallback

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <InvalidateSize />
        {listings.map((listing) => (
          <Marker
            key={listing.id}
            position={[listing.latitude, listing.longitude]}
            icon={listing.id === selectedId ? selectedIcon : defaultIcon}
          >
            <Popup>
              <div style={{ minWidth: 170, fontFamily: 'Inter, sans-serif' }}>
                <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: '#111', lineHeight: 1.3 }}>
                  {listing.name}
                </p>
                <p style={{ fontSize: 11, color: '#666', marginBottom: 10 }}>
                  {listing.category?.icon} {listing.category?.name}
                </p>
                <a
                  href={`/listings/${listing.id}`}
                  style={{
                    color: '#F97316', fontSize: 12, fontWeight: 600,
                    textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4,
                  }}
                >
                  View Details →
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
