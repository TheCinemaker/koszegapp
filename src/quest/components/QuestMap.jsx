import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap } from 'react-leaflet';
import {
  MapPin,
  Navigation,
  Compass,
  ShieldCheck,
  Lock,
  Sparkles,
  Store,
  Landmark,
  CheckCircle2,
  Clock,
  Accessibility,
  Info,
  QrCode,
  X,
  Crosshair,
  AlertCircle,
} from 'lucide-react';
import { getDistanceMeters, formatWalkTime } from '../utils/questHelpers';

const KOSZEG_CENTER = [47.3892, 16.5408];
const DEFAULT_ZOOM = 16;
const GPS_ARRIVAL_RADIUS_METERS = 65;
const DISCOVERY_CIRCLE_RADIUS_METERS = 90;

const PIN_CATEGORIES = {
  active: {
    key: 'active',
    label: 'Aktív célpont',
    color: '#d4bc85',
    ring: '#0b2740',
    badgeClass: 'bg-gold/15 border-gold/50 text-gold-light',
    dotClass: 'bg-gold-light ring-2 ring-brand',
  },
  evidence: {
    key: 'evidence',
    label: 'Megtalált bizonyíték',
    color: '#10b981',
    ring: '#064e3b',
    badgeClass: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
    dotClass: 'bg-emerald-400',
  },
  business: {
    key: 'business',
    label: 'Szimulált állomás',
    color: '#f59e0b',
    ring: '#78350f',
    badgeClass: 'bg-amber-950/70 border-amber-500/40 text-amber-300',
    dotClass: 'bg-amber-400',
  },
  landmark: {
    key: 'landmark',
    label: 'Történelmi helyszín',
    color: '#8fb3d1',
    ring: '#0b2740',
    badgeClass: 'bg-brand/80 border-brand-light/30 text-brand-light',
    dotClass: 'bg-brand-light',
  },
  locked: {
    key: 'locked',
    label: 'Lezárt zóna',
    color: '#71717a',
    ring: '#27272a',
    badgeClass: 'bg-zinc-900/80 border-white/15 text-zinc-400',
    dotClass: 'bg-zinc-500',
  },
};

function createPinIcon(categoryKey, isSelected = false) {
  const meta = PIN_CATEGORIES[categoryKey] || PIN_CATEGORIES.landmark;
  const size = isSelected ? 36 : 30;
  const half = size / 2;
  const borderColor = isSelected ? '#ffffff' : meta.ring;

  let innerSvg = '';
  if (categoryKey === 'active') {
    innerSvg = `<circle cx="12" cy="12" r="4.5" fill="${meta.ring}"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="${meta.ring}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
  } else if (categoryKey === 'evidence') {
    innerSvg = `<path d="M8.5 12.2l2.3 2.3 4.8-4.8" fill="none" stroke="#052e16" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (categoryKey === 'business') {
    innerSvg = `<rect x="8.2" y="8.2" width="7.6" height="7.6" rx="1.5" fill="#451a03"/>`;
  } else if (categoryKey === 'locked') {
    innerSvg = `<rect x="8.5" y="10.5" width="7" height="5.5" rx="1.2" fill="#18181b"/><path d="M10 10.5V8.8a2 2 0 1 1 4 0v1.7" fill="none" stroke="#18181b" stroke-width="1.6" stroke-linecap="round"/>`;
  } else {
    innerSvg = `<circle cx="12" cy="12" r="3.5" fill="#071b2e"/>`;
  }

  const html = `
    <div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" style="filter:drop-shadow(0 3px 8px rgba(0,0,0,0.65));">
        <circle cx="12" cy="12" r="10.5" fill="${meta.color}" stroke="${borderColor}" stroke-width="${isSelected ? '2.2' : '1.6'}"/>
        ${innerSvg}
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'koszeg-quest-map-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [half, half],
    popupAnchor: [0, -half],
  });
}

function createUserLocationIcon() {
  const html = `
    <div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
      <svg width="24" height="24" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" fill="rgba(143, 179, 209, 0.25)" stroke="#8fb3d1" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="5" fill="#d4bc85" stroke="#071b2e" stroke-width="2"/>
      </svg>
    </div>
  `;
  return L.divIcon({
    className: 'koszeg-quest-user-pin',
    html,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function computeZoneCenterOffset(coords, seedString = '') {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number') {
    return null;
  }
  let hash = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    hash = (hash * 31 + seedString.charCodeAt(i)) % 360;
  }
  const angle = (hash * Math.PI) / 180;
  // ~24m deterministic offset so target remains well inside the 90m gold search zone without pinpointing exact building
  const latOffset = Math.sin(angle) * 0.0002;
  const lngOffset = Math.cos(angle) * 0.00028;
  return [coords.lat + latOffset, coords.lng + lngOffset];
}

function MapViewportController({ focusCoords }) {
  const map = useMap();

  useEffect(() => {
    if (
      focusCoords &&
      typeof focusCoords.lat === 'number' &&
      typeof focusCoords.lng === 'number'
    ) {
      map.panTo([focusCoords.lat, focusCoords.lng], { animate: true, duration: 0.6 });
    }
  }, [focusCoords, map]);

  return null;
}

export default function QuestMap({
  locations = [],
  activeStory = null,
  activeRun = null,
  visitedLocationIds = [],
  collectedEvidenceIds = [],
  demoGpsBypass = true,
  difficultyConfig = null,
  onToggleDemoGps,
  onArriveAtStep,
  onSelectLocation,
}) {
  const [selectedLocId, setSelectedLocId] = useState(null);
  const [userCoords, setUserCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [gpsError, setGpsError] = useState('');
  const [focusCoords, setFocusCoords] = useState(null);
  const [failedImages, setFailedImages] = useState({});

  const iconCache = useMemo(
    () => ({
      active: createPinIcon('active', false),
      activeSelected: createPinIcon('active', true),
      evidence: createPinIcon('evidence', false),
      evidenceSelected: createPinIcon('evidence', true),
      business: createPinIcon('business', false),
      businessSelected: createPinIcon('business', true),
      landmark: createPinIcon('landmark', false),
      landmarkSelected: createPinIcon('landmark', true),
      locked: createPinIcon('locked', false),
      lockedSelected: createPinIcon('locked', true),
      user: createUserLocationIcon(),
    }),
    []
  );

  const visitedSet = useMemo(
    () => new Set(Array.isArray(visitedLocationIds) ? visitedLocationIds : []),
    [visitedLocationIds]
  );

  const collectedSet = useMemo(
    () => new Set(Array.isArray(collectedEvidenceIds) ? collectedEvidenceIds : []),
    [collectedEvidenceIds]
  );

  const arrivedSet = useMemo(
    () => new Set(Array.isArray(activeRun?.arrivedSteps) ? activeRun.arrivedSteps : []),
    [activeRun]
  );

  const currentStepIndex = activeRun?.currentStepIndex ?? 0;
  const storySteps = Array.isArray(activeStory?.steps) ? activeStory.steps : [];
  const currentStep = activeRun ? storySteps[currentStepIndex] || null : null;
  const hasArrivedCurrent = Boolean(activeRun && arrivedSet.has(currentStepIndex));

  const locationMap = useMemo(() => {
    const map = new Map();
    for (const loc of locations) {
      if (loc?.id) map.set(loc.id, loc);
    }
    return map;
  }, [locations]);

  const currentTargetLocation = currentStep?.locationId
    ? locationMap.get(currentStep.locationId) || null
    : null;

  // Anti-spoiler Fog of War calculation
  const { visiblePins, explorerSearchZone } = useMemo(() => {
    const futureHiddenLocationIds = new Set();
    const completedStoryLocationIds = new Set();

    if (activeRun && storySteps.length > 0) {
      storySteps.forEach((step, idx) => {
        if (!step?.locationId) return;
        const isStepArrived = arrivedSet.has(idx);
        const isPastStep = idx < currentStepIndex;

        if (isPastStep) {
          completedStoryLocationIds.add(step.locationId);
        } else if (idx === currentStepIndex) {
          if (!isStepArrived) {
            // Current unarrived step must NOT appear as an exact pin (unless already visited previously)
            futureHiddenLocationIds.add(step.locationId);
          }
        } else if (!isStepArrived && !visitedSet.has(step.locationId)) {
          // Strict anti-spoiler: hide unvisited future steps completely
          futureHiddenLocationIds.add(step.locationId);
        }
      });
    }

    const pins = [];

    for (const loc of locations) {
      if (!loc?.id || !loc?.coords) continue;

      const isVisited = visitedSet.has(loc.id);
      const isCurrentTarget = Boolean(currentStep && currentStep.locationId === loc.id);
      const isCompletedStoryStop = completedStoryLocationIds.has(loc.id);

      // Anti-spoiler check: never leak unvisited future stops or unarrived current target
      if (futureHiddenLocationIds.has(loc.id) && !isVisited) {
        continue;
      }

      // If this location IS the current unarrived step AND was somehow visited in a past run,
      // keep it masked from being flagged as "active" until the player actually arrives in this run.
      let category = 'landmark';

      if (isCurrentTarget && hasArrivedCurrent) {
        category = 'active';
      } else if (isCompletedStoryStop || (isVisited && collectedSet.size > 0 && loc.type === 'completed')) {
        category = 'evidence';
      } else if (isCompletedStoryStop) {
        category = 'evidence';
      } else if (loc.isBusinessStation || loc.type === 'business') {
        category = isVisited && activeRun?.completedBusinessStations?.includes(loc.businessStationId)
          ? 'evidence'
          : 'business';
      } else if (isVisited) {
        category = 'landmark';
      } else if (loc.environment === 'kültéri' && !activeRun) {
        category = 'landmark';
      } else if (!isVisited && activeRun) {
        // Non-story unvisited locations appear as locked zones without spoiling the active story
        category = loc.environment === 'kültéri' ? 'landmark' : 'locked';
      } else {
        category = 'locked';
      }

      // If location belongs to a completed past step in active story, show emerald evidence pin
      if (isCompletedStoryStop) {
        category = 'evidence';
      }

      pins.push({ location: loc, category });
    }

    // Explorer mode ('felfedezo') broad 90m gold search circle before arriving at current step
    let zone = null;
    const isExplorerZoneEnabled =
      Boolean(difficultyConfig?.showMapTargetZone) ||
      difficultyConfig?.id === 'felfedezo' ||
      activeRun?.difficultyId === 'felfedezo';

    if (
      activeRun &&
      currentStep &&
      !hasArrivedCurrent &&
      isExplorerZoneEnabled &&
      currentTargetLocation?.coords
    ) {
      const center = computeZoneCenterOffset(
        currentTargetLocation.coords,
        currentStep.id || currentTargetLocation.id
      );
      if (center) {
        zone = {
          center,
          radius: DISCOVERY_CIRCLE_RADIUS_METERS,
          stepTitle: currentStep.title,
        };
      }
    }

    return { visiblePins: pins, explorerSearchZone: zone };
  }, [
    activeRun,
    storySteps,
    arrivedSet,
    currentStepIndex,
    visitedSet,
    locations,
    currentStep,
    hasArrivedCurrent,
    collectedSet,
    difficultyConfig,
    currentTargetLocation,
  ]);

  const selectedPin = useMemo(
    () => visiblePins.find((p) => p.location.id === selectedLocId) || null,
    [visiblePins, selectedLocId]
  );

  // If selected location became hidden or changed, keep selection safe
  const activeDetailLocation = selectedPin?.location || null;
  const activeDetailCategory = selectedPin?.category || 'landmark';

  const distanceToTargetMeters = useMemo(() => {
    if (!userCoords || !currentTargetLocation?.coords) return null;
    return getDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      currentTargetLocation.coords.lat,
      currentTargetLocation.coords.lng
    );
  }, [userCoords, currentTargetLocation]);

  const isWithinGpsRange =
    typeof distanceToTargetMeters === 'number' &&
    Number.isFinite(distanceToTargetMeters) &&
    distanceToTargetMeters <= GPS_ARRIVAL_RADIUS_METERS;

  const canCheckIn = Boolean(
    activeRun &&
      currentStep &&
      !hasArrivedCurrent &&
      (demoGpsBypass || isWithinGpsRange)
  );

  const handleRequestGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      setGpsError('A böngésző nem támogatja a helymeghatározást. Használd a Demó / QR bejelentkezést.');
      return;
    }

    setGpsStatus('loading');
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(nextCoords);
        setFocusCoords(nextCoords);
        setGpsStatus('ready');
      },
      () => {
        setGpsStatus('error');
        setGpsError('A GPS-pozíció nem olvasható le. Kapcsold be a helymeghatározást vagy használd a Demó GPS módot.');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  };

  const handleMarkerClick = (loc) => {
    setSelectedLocId(loc.id);
    setFocusCoords(loc.coords);
    if (typeof onSelectLocation === 'function') {
      onSelectLocation(loc);
    }
  };

  const handleCheckIn = () => {
    if (!currentStep || typeof onArriveAtStep !== 'function') return;
    onArriveAtStep(currentStepIndex, currentStep.locationId);
    if (currentTargetLocation) {
      setSelectedLocId(currentTargetLocation.id);
      setFocusCoords(currentTargetLocation.coords);
    }
  };

  return (
    <div className="w-full space-y-3 overflow-x-hidden">
      {/* Top GPS & Tactical Check-in Bar */}
      <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-brand border border-gold/30 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 text-gold-light" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-light truncate">
                Taktikai Várostérkép
              </p>
              <p className="text-xs text-zinc-400 truncate">
                {activeRun
                  ? hasArrivedCurrent
                    ? `Állomás elérve: ${currentTargetLocation?.name || currentStep?.title}`
                    : `Következő lépés: ${currentStep?.title || 'Ismeretlen célpont'}`
                  : 'Válassz nyomozói szálat vagy fedezd fel a helyszíneket'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRequestGps}
              disabled={gpsStatus === 'loading'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand hover:opacity-90 border border-gold/30 text-xs font-semibold text-gold-light transition-opacity disabled:opacity-60"
            >
              <Crosshair className="w-3.5 h-3.5" />
              {gpsStatus === 'loading' ? 'Pozíció keresése...' : 'Helyzetem lekérése (GPS)'}
            </button>

            <button
              type="button"
              onClick={() => onToggleDemoGps?.()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                demoGpsBypass
                  ? 'bg-gold/15 border-gold/50 text-gold-light'
                  : 'bg-surface-dark border-white/15 text-zinc-300 hover:border-white/30'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              {demoGpsBypass ? 'Demó / QR mód: Aktív' : 'Demó / QR mód: Ki'}
            </button>
          </div>
        </div>

        {/* Live GPS distance & Manual/QR check-in action bar */}
        {activeRun && currentStep && (
          <div className="rounded-xl bg-surface-dark/90 border border-white/10 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand border border-gold/30 text-gold-light">
                  <Navigation className="w-3 h-3" />
                  {currentStepIndex + 1}. állomás
                </span>
                {hasArrivedCurrent ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
                    <CheckCircle2 className="w-3 h-3" />
                    Bejelentkezve a helyszínen
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-900 border border-white/10 text-zinc-300">
                    <MapPin className="w-3 h-3 text-gold-light" />
                    {userCoords && distanceToTargetMeters !== null
                      ? `Távolság a célponttól: ${formatWalkTime(distanceToTargetMeters)}`
                      : demoGpsBypass
                        ? 'Demó / QR bejelentkezés engedélyezve'
                        : 'Kérj GPS-jelet vagy kapcsold be a Demó módot'}
                  </span>
                )}
              </div>
              {gpsError && (
                <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{gpsError}</span>
                </p>
              )}
            </div>

            {!hasArrivedCurrent && (
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={!canCheckIn}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  canCheckIn
                    ? 'bg-brand text-gold-light border border-gold/50 hover:opacity-90'
                    : 'bg-zinc-900 text-zinc-500 border border-white/10 cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {isWithinGpsRange
                  ? 'Helyszíni bejelentkezés (GPS)'
                  : 'Manuális / QR / Demó bejelentkezés'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Interactive Dark Tactical Leaflet Map */}
      <div className="relative z-0 w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-gold/30 bg-surface-dark">
        <MapContainer
          center={KOSZEG_CENTER}
          zoom={DEFAULT_ZOOM}
          scrollWheelZoom={false}
          className="w-full h-full z-0"
          style={{ background: '#0d0e10' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          <MapViewportController focusCoords={focusCoords} />

          {/* Explorer Mode 90m Gold Search Zone (Anti-Spoiler) */}
          {explorerSearchZone && (
            <Circle
              center={explorerSearchZone.center}
              radius={explorerSearchZone.radius}
              pathOptions={{
                color: '#d4bc85',
                weight: 2,
                dashArray: '6 6',
                fillColor: '#b3985e',
                fillOpacity: 0.14,
              }}
            >
              <Popup>
                <div className="text-xs font-sans text-zinc-900 space-y-1">
                  <p className="font-bold">Felfedező kutatási zóna (90 m)</p>
                  <p>{explorerSearchZone.stepTitle}</p>
                  <p className="text-[11px] text-zinc-600">
                    A pontos célpont ebben a körzetben található.
                  </p>
                </div>
              </Popup>
            </Circle>
          )}

          {/* User GPS Position */}
          {userCoords && (
            <Marker position={[userCoords.lat, userCoords.lng]} icon={iconCache.user}>
              <Popup>
                <div className="text-xs font-sans text-zinc-900 font-semibold">
                  Jelenlegi GPS-pozíciód
                </div>
              </Popup>
            </Marker>
          )}

          {/* Fog-of-war Filtered Location Pins */}
          {visiblePins.map(({ location, category }) => {
            const isSelected = selectedLocId === location.id;
            const iconKey = isSelected ? `${category}Selected` : category;
            const icon = iconCache[iconKey] || iconCache.landmark;
            const catMeta = PIN_CATEGORIES[category] || PIN_CATEGORIES.landmark;

            return (
              <Marker
                key={location.id}
                position={[location.coords.lat, location.coords.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => handleMarkerClick(location),
                }}
              >
                <Popup>
                  <div className="text-xs font-sans text-zinc-900 space-y-1 min-w-[160px]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {catMeta.label}
                    </p>
                    <p className="font-bold text-slate-900">{location.name}</p>
                    <p className="text-[11px] text-slate-600">{location.address}</p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* 5-Category Map Legend */}
      <div className="rounded-2xl bg-surface-card-dark border border-white/10 px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {Object.values(PIN_CATEGORIES).map((item) => (
            <div
              key={item.key}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${item.badgeClass}`}
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Archival Location Detail Card */}
      {activeDetailLocation && (
        <div className="rounded-2xl bg-surface-card-dark border border-gold/30 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              {activeDetailLocation.image && !failedImages[activeDetailLocation.id] ? (
                <img
                  src={activeDetailLocation.image}
                  alt={activeDetailLocation.name}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeDetailLocation.id]: true,
                    }))
                  }
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-white/10 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-brand/60 border border-gold/30 flex items-center justify-center shrink-0">
                  <Landmark className="w-7 h-7 text-gold-light" />
                </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                      PIN_CATEGORIES[activeDetailCategory]?.badgeClass || ''
                    }`}
                  >
                    {activeDetailCategory === 'locked' && <Lock className="w-3 h-3" />}
                    {activeDetailCategory === 'active' && <Sparkles className="w-3 h-3" />}
                    {activeDetailCategory === 'evidence' && <CheckCircle2 className="w-3 h-3" />}
                    {activeDetailCategory === 'business' && <Store className="w-3 h-3" />}
                    {activeDetailCategory === 'landmark' && <Landmark className="w-3 h-3" />}
                    <span>{PIN_CATEGORIES[activeDetailCategory]?.label}</span>
                  </span>

                  {activeDetailLocation.isSimulated && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                      <Store className="w-3 h-3" />
                      Szimulált állomás (vásárlás nélkül)
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white leading-snug break-words">
                  {activeDetailLocation.name}
                </h3>

                <p className="text-xs text-zinc-400 flex items-center gap-1.5 break-words">
                  <MapPin className="w-3.5 h-3.5 text-gold-light shrink-0" />
                  <span>{activeDetailLocation.address}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLocId(null)}
              aria-label="Helyszín adatlap bezárása"
              className="p-2 rounded-xl bg-surface-dark border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-surface-dark border border-white/10 p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-gold-light" />
                Környezet
              </p>
              <p className="text-xs text-zinc-200 capitalize">
                {activeDetailLocation.environment || 'Városi'}
              </p>
            </div>

            <div className="rounded-xl bg-surface-dark border border-white/10 p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gold-light" />
                Nyitvatartás
              </p>
              <p className="text-xs text-zinc-200">
                {activeDetailLocation.hours || 'Nincs megadva'}
              </p>
            </div>

            <div className="rounded-xl bg-surface-dark border border-white/10 p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Accessibility className="w-3.5 h-3.5 text-gold-light" />
                Megközelíthetőség
              </p>
              <p className="text-xs text-zinc-200">
                {activeDetailLocation.accessibility || 'Közterületről elérhető'}
              </p>
            </div>
          </div>

          {activeDetailLocation.shortHistory && (
            <div className="rounded-xl bg-surface-dark/70 border border-white/10 p-3.5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                Levéltári háttér
              </p>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {activeDetailLocation.shortHistory}
              </p>
            </div>
          )}

          {activeDetailLocation.fallbackNote && (
            <div className="rounded-xl bg-brand/35 border border-gold/25 p-3 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-gold-light shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-200 leading-relaxed">
                {activeDetailLocation.fallbackNote}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
