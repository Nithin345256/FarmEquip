import { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const distanceInMeters = (a, b) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLng = radians(b.longitude - a.longitude);
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const FollowLocation = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(position, map.getZoom(), { animate: true });
  }, [map, position[0], position[1]]);
  return null;
};

const RefreshMapSize = () => {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => window.clearTimeout(timer);
  }, [map]);
  return null;
};

const BookingTrackingMap = ({ booking }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const previousFix = useRef(null);
  const movementTimeout = useRef(null);
  const [longitude, latitude] = booking.machine_coordinates || [];
  const hasLocation = Number.isFinite(latitude) && Number.isFinite(longitude)
    && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
    && (latitude !== 0 || longitude !== 0);
  const position = hasLocation ? [latitude, longitude] : null;
  const moving = Boolean(booking.tracking_active && isMoving);

  useEffect(() => {
    if (!booking.tracking_active) {
      setIsMoving(false);
      previousFix.current = null;
      window.clearTimeout(movementTimeout.current);
      return undefined;
    }
    if (!hasLocation || !booking.location_updated_at) return undefined;

    const nextFix = { latitude, longitude, timestamp: booking.location_updated_at };
    const prior = previousFix.current;
    if (prior && prior.timestamp !== nextFix.timestamp) {
      const moved = distanceInMeters(prior, nextFix) >= 8;
      setIsMoving(moved);
      window.clearTimeout(movementTimeout.current);
      if (moved) movementTimeout.current = window.setTimeout(() => setIsMoving(false), 20000);
    }
    previousFix.current = nextFix;
    return undefined;
  }, [booking.tracking_active, booking.location_updated_at, hasLocation, latitude, longitude]);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.classList.add('tracking-map-open');
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('tracking-map-open');
    };
  }, [isFullscreen]);

  const icon = L.divIcon({
    className: 'live-machine-marker-wrap',
    html: `<span class="live-machine-marker ${moving ? 'is-moving' : 'is-stationary'}"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  const statusText = !booking.tracking_active
    ? 'Sharing stopped'
    : moving ? 'Machine moving' : 'Machine stationary';

  const map = position && (
    <MapContainer center={position} zoom={15} scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FollowLocation position={position} />
      <RefreshMapSize />
      <Marker position={position} icon={icon}>
        <Popup>{booking.machine_id?.name || 'Rental machine'} · {statusText.toLowerCase()}</Popup>
      </Marker>
    </MapContainer>
  );

  return (
    <div className="booking-tracking">
      <div className="booking-tracking-status">
        <span className={`tracking-dot ${moving ? 'is-moving' : 'is-stationary'}`} />
        <strong>{statusText}</strong>
        {booking.location_updated_at && (
          <span>Updated {new Date(booking.location_updated_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>
        )}
        {hasLocation && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsFullscreen(true)}>
            View full map
          </button>
        )}
      </div>
      {!hasLocation && (
        <p className="tracking-empty">{booking.tracking_active ? 'Waiting for the machine GPS location…' : 'The owner has not shared a location yet.'}</p>
      )}
      {isFullscreen && (
        <div className="tracking-map-fullscreen" role="dialog" aria-modal="true" aria-label="Live machine location">
          <header className="tracking-map-header">
            <div className="tracking-map-title">
              <span className={`tracking-dot ${moving ? 'is-moving' : 'is-stationary'}`} />
              <div>
                <strong>{booking.machine_id?.name || 'Rental machine'}</strong>
                <span>{statusText}{booking.location_updated_at ? ` · Updated ${new Date(booking.location_updated_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}` : ''}</span>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsFullscreen(false)}>Close map</button>
          </header>
          <div className="tracking-map-canvas">{map}</div>
        </div>
      )}
    </div>
  );
};

export default BookingTrackingMap;
