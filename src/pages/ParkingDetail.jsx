import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import {
  Car,
  MapPin,
  Clock,
  Wallet,
  CreditCard,
  Navigation,
  LocateFixed,
  AlertTriangle,
  CheckCircle2,
  Map as MapIcon,
  Hash,
  Info,
} from 'lucide-react';
import { fetchParking, fetchParkingMachines, fetchParkingZones } from '../api';
import { isParkingPaidNow } from '../utils/parkingUtils';
import UserLocationMarker from '../components/UserLocationMarker';
import DetailLayout from '../components/DetailLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

function resolveImage(img, prefix = '/images/parking/') {
  if (!img || typeof img !== 'string') return null;
  const trimmed = img.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${prefix}${trimmed}`;
}

export default function ParkingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [park, setPark] = useState(null);
  const [machines, setMachines] = useState([]);
  const [zone, setZone] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userPosition, setUserPosition] = useState(null);
  const [geoError, setGeoError] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchParking(), fetchParkingMachines(), fetchParkingZones()])
      .then(([parkingData, machinesData, zonesData]) => {
        const foundPark = parkingData.find((p) => String(p.id) === id);
        if (!foundPark) {
          setError('Nem található ilyen parkoló.');
          return;
        }
        setPark(foundPark);
        setMachines(machinesData);
        const foundZone = zonesData.find((z) => z.id === foundPark.zone_id);
        setZone(foundZone);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleLocateMe = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('A böngésző nem támogatja a helymeghatározást.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => setUserPosition([position.coords.latitude, position.coords.longitude]),
      () => setGeoError('Hiba a pozíció lekérésekor. Engedélyezd a helymeghatározást a böngészőben!')
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Parkoló adatai..." />;
  }

  if (error || !park) {
    return (
      <div className="min-h-screen bg-surface-light dark:bg-surface-dark flex flex-col items-center justify-center p-6 text-center">
        <p className="text-rose-600 dark:text-rose-400 mb-6 text-lg font-bold">
          Hiba: {error || 'A parkoló nem található.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/parking')}
          className="px-6 py-3 bg-brand text-gold-light rounded-xl font-semibold shadow-card border border-gold/40 hover:opacity-90 transition-opacity"
        >
          Vissza a listához
        </button>
      </div>
    );
  }

  const isPaid = isParkingPaidNow(park.hours);
  const imgSrc = resolveImage(park.image, '/images/parking/');
  const smsOrCapacity = park.capacity
    ? `${park.capacity} férőhely`
    : park.zone_id === 1
      ? '9733'
      : '9731';

  const badges = [
    ...(park.zone_id ? [`${park.zone_id}. zóna`] : []),
    ...(isPaid !== null ? [isPaid ? 'Jelenleg Fizetős' : 'Jelenleg Ingyenes'] : []),
  ];

  const infoItems = [
    {
      icon: Hash,
      label: park.capacity ? 'Kapacitás' : 'SMS Zónakód',
      value: smsOrCapacity,
    },
    {
      icon: Wallet,
      label: 'Ár / Óra',
      value: park.price || 'Ingyenes',
    },
    park.hours && {
      icon: Clock,
      label: 'Díjköteles időszak',
      value: park.hours,
    },
    park.payment &&
      park.payment.length > 0 && {
        icon: CreditCard,
        label: 'Fizetés',
        value: park.payment.join(', '),
      },
    park.address && {
      icon: MapPin,
      label: 'Cím',
      value: park.address,
    },
  ].filter(Boolean);

  const actionsSlot = (
    <>
      {park.coords && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${park.coords.lat},${park.coords.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-gold-light border border-gold/40 hover:opacity-90 transition-opacity text-xs font-semibold shadow-card"
        >
          <Navigation className="w-4 h-4" />
          <span>Odaút Tervezése</span>
        </a>
      )}

      <button
        type="button"
        onClick={handleLocateMe}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
      >
        <LocateFixed className="w-4 h-4 text-gold-text dark:text-gold-light" />
        <span>Hol vagyok?</span>
      </button>
    </>
  );

  const sidebarSlot = park.note ? (
    <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-gold/35 p-5 shadow-card">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-2 flex items-center gap-2">
        <Info className="w-4 h-4" />
        <span>Fontos tudnivaló</span>
      </h2>
      <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200 leading-relaxed">
        {park.note}
      </p>
    </section>
  ) : null;

  return (
    <>
      <SEO
        title={park.name}
        description={park.note || `${park.name} – Parkolás Kőszegen a visitKőszeg appban.`}
        url={`/parking/${id}`}
        image={imgSrc || undefined}
      />
      <DetailLayout
      backTo="/parking"
      eyebrow={park.zone_id ? `${park.zone_id}. Parkolási zóna` : 'Parkolás'}
      title={park.name}
      subtitle={park.address}
      image={imgSrc}
      imageFit={park.imageFit === 'contain' ? 'contain' : 'cover'}
      FallbackIcon={Car}
      badges={badges}
      actionsSlot={actionsSlot}
      infoItems={infoItems}
      sidebarSlot={sidebarSlot}
    >
      {isPaid !== null && (
        <section
          className={`rounded-2xl border p-5 sm:p-6 shadow-card flex items-start gap-3.5 ${
            isPaid
              ? 'bg-rose-500/10 border-rose-500/30'
              : 'bg-emerald-500/10 border-emerald-500/30'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isPaid
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {isPaid ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-800 dark:text-white mb-1">
              {isPaid ? 'Jelenleg fizetős időszak' : 'Jelenleg díjmentes parkolás'}
            </h2>
            <p className="text-sm text-slate-700 dark:text-zinc-200 font-medium">
              {isPaid
                ? `Díjköteles időszak: ${park.hours}. Tarifa: ${park.price || 'zónadíj szerint'}.`
                : `Ebben az időszakban a parkolás díjmentes. Díjköteles: ${park.hours}.`}
            </p>
          </div>
        </section>
      )}

      <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light flex items-center gap-2">
            <MapIcon className="w-4 h-4" />
            <span>Térkép &amp; Parkolóautomaták</span>
          </h2>
          <button
            type="button"
            onClick={handleLocateMe}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-surface-light dark:bg-white/5 text-gold-text dark:text-gold-light px-3 py-1.5 rounded-xl border border-gold/30 hover:bg-brand hover:text-gold-light transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>Hol vagyok?</span>
          </button>
        </div>

        {geoError && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mb-3">
            {geoError}
          </p>
        )}

        <div className="h-80 w-full rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/10 relative z-0">
          {park.coords && zone ? (
            <MapContainer
              center={[park.coords.lat, park.coords.lng]}
              zoom={16}
              scrollWheelZoom={true}
              className="h-full w-full"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {zone.lines.map((line, idx) => (
                <Polyline
                  key={idx}
                  positions={line}
                  pathOptions={{ color: zone.color, weight: 7, opacity: 0.9 }}
                />
              ))}
              {machines.map((machine) => (
                <Marker key={machine.id} position={[machine.coords.lat, machine.coords.lng]}>
                  <Popup>
                    <div className="text-center">
                      <strong className="block mb-1 text-slate-800">Parkolóautomata</strong>
                      <span className="text-slate-700">{machine.address}</span>
                    </div>
                  </Popup>
                </Marker>
              ))}
              {userPosition && <UserLocationMarker position={userPosition} />}
            </MapContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-600 dark:text-zinc-300 font-medium text-sm">
              Térképadatok betöltése...
            </div>
          )}
        </div>
      </section>

      {park.zones && park.zones.length > 0 && (
        <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
            Érintett Utcák
          </h2>
          <div className="flex flex-wrap gap-2">
            {park.zones.map((street, idx) => (
              <span
                key={idx}
                className="bg-surface-light dark:bg-white/5 text-slate-700 dark:text-zinc-200 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-slate-200/80 dark:border-white/10"
              >
                {street}
              </span>
            ))}
          </div>
        </section>
      )}
    </DetailLayout>
    </>
  );
}
