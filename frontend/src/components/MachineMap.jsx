import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { DEFAULT_CENTER, getCoords } from '../utils/constants';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const MachineMap = ({ machines = [], farmerLocation, onBook }) => {
  const farmer = farmerLocation || { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] };
  const center = farmer.lat && farmer.lng ? [farmer.lat, farmer.lng] : DEFAULT_CENTER;

  return (
    <div className="map-container">
      <MapContainer center={center} zoom={7} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {farmer.lat && farmer.lng ? (
          <Marker position={[farmer.lat, farmer.lng]}>
            <Popup>Your farm location</Popup>
          </Marker>
        ) : null}
        {machines.map((machine) => {
          const c = getCoords(machine);
          if (!c.lat && !c.lng) return null;
          return (
            <Marker key={machine._id} position={[c.lat, c.lng]}>
              <Popup>
                <strong>{machine.name}</strong>
                <br />
                {machine.location}
                <br />
                ₹{machine.price}/day
                {machine.distance != null && (
                  <>
                    <br />
                    {machine.distance} km
                  </>
                )}
                {onBook && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onBook(machine)}>
                      Book
                    </button>
                  </div>
                )}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MachineMap;
