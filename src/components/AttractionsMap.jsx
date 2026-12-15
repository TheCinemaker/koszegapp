import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import UserLocationMarker from './UserLocationMarker'; 
import { FaCrosshairs } from 'react-icons/fa'; 

const koszegCenter = [47.388, 16.541];

function MapController({ position }) {
  const map = useMap(); 
  useEffect(() => {
    if (position) {

      map.flyTo(position, 16); 
    }
  }, [position, map]);
  return null; 
}


// --- A FŐ, EXPORTÁLT KOMPONENS ---
export default function AttractionsMap({ items, onMarkerClick, onLocateMe, userPosition, isLocating }) {
  return (
    <div className="relative">
      <MapContainer 
        center={koszegCenter} 
        zoom={15} 
        style={{ height: '70vh', width: '100%', zIndex: 10 }}
        scrollWheelZoom={false} 
      >
        <TileLayer
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* A látnivalók markerjei */}
        {items.map(item => (
          <Marker 
            key={item.id} 
            position={[item.coordinates.lat, item.coordinates.lng]}
            eventHandlers={{ click: () => onMarkerClick(item.id) }}
          />
        ))}

        {/* A felhasználó pozíciójának markerje */}
        <UserLocationMarker position={userPosition} />
        
        <MapController position={userPosition} />
      </MapContainer>

      {/* A "Saját Helyzetem" gomb */}
      <button
        type="button"
        onClick={onLocateMe}
        disabled={isLocating}
        aria-label="Saját pozícióm"
        title="Saját pozícióm"
        className="absolute bottom-4 right-4 z-20 bg-surface-card dark:bg-surface-card-dark p-3 rounded-full shadow-lg border border-brand/15 dark:border-gold/30 text-brand dark:text-gold-light hover:bg-brand hover:text-white dark:hover:bg-brand dark:hover:text-gold-light disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-500 dark:disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors"
      >
        {isLocating ? (
          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (
          <FaCrosshairs className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}
