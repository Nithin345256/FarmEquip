import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import MachineCard from '../../components/MachineCard';
import MachineMap from '../../components/MachineMap';
import BookingModal from '../../components/BookingModal';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { CROP_TYPES, FARMING_TASKS, getCoords } from '../../utils/constants';

const FindMachines = () => {
  const { user } = useAuth();
  const farmerCoords = getCoords(user);
  const [categories, setCategories] = useState([]);
  const [machines, setMachines] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    minPrice: '',
    maxPrice: '',
    task: '',
    crop: user?.crop_type || '',
    radius: 100,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingMachine, setBookingMachine] = useState(null);
  const [success, setSuccess] = useState('');
  const [detail, setDetail] = useState(null);

  const coordsReady = farmerCoords.lat && farmerCoords.lng;

  const search = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters };
      if (coordsReady) {
        params.lat = farmerCoords.lat;
        params.lng = farmerCoords.lng;
      }
      Object.keys(params).forEach((key) => {
        if (params[key] === '' || params[key] == null) delete params[key];
      });
      const res = await api.get('/machines/search', { params });
      setMachines(res.data);
    } catch {
      setError('Could not load machines.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/machine-categories').then((res) => setCategories(res.data)).catch(() => {});
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Find machines</h1>
          <p>Search and filter nearby listings, then submit a booking request.</p>
        </div>
      </div>

      {!coordsReady && (
        <div className="error-msg">
          Add GPS coordinates in your profile to enable nearby map search. Showing all matching listings for now.
        </div>
      )}
      {success && <div className="success-msg">{success}</div>}
      {error && <div className="error-msg">{error}</div>}

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <span className="filter-label">Filters</span>
        <select name="type" value={filters.type} onChange={handleFilter}>
          <option value="">All types</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.icon} {cat.name}</option>
          ))}
        </select>
        <select name="task" value={filters.task} onChange={handleFilter}>
          <option value="">Any task</option>
          {FARMING_TASKS.map((task) => (
            <option key={task} value={task}>{task}</option>
          ))}
        </select>
        <select name="crop" value={filters.crop} onChange={handleFilter}>
          <option value="">Any crop</option>
          {CROP_TYPES.map((crop) => (
            <option key={crop} value={crop}>{crop}</option>
          ))}
        </select>
        <input name="minPrice" type="number" placeholder="Min ₹" value={filters.minPrice} onChange={handleFilter} />
        <input name="maxPrice" type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={handleFilter} />
        <input name="radius" type="number" placeholder="Radius km" value={filters.radius} onChange={handleFilter} />
        <button type="submit" className="btn btn-primary btn-sm">Search</button>
      </form>

      <MachineMap
        machines={machines}
        farmerLocation={coordsReady ? farmerCoords : null}
        onBook={setBookingMachine}
      />

      {loading ? (
        <Loader text="Searching machines..." />
      ) : machines.length === 0 ? (
        <EmptyState title="No machines found" text="Widen the radius or clear a filter." />
      ) : (
        <div className="content-grid">
          {machines.map((machine) => (
            <MachineCard
              key={machine._id}
              machine={machine}
              onBook={setBookingMachine}
              onSelect={setDetail}
            />
          ))}
        </div>
      )}

      {bookingMachine && (
        <BookingModal
          machine={bookingMachine}
          onClose={() => setBookingMachine(null)}
          onBooked={() => setSuccess('Booking request submitted. Track it under My bookings.')}
        />
      )}

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
            <button type="button" className="modal-close" onClick={() => setDetail(null)}>×</button>
            <h2>{detail.name}</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '1rem' }}>{detail.description || 'No description provided.'}</p>
            <p className="booking-detail">Owner: <strong>{detail.owner_id?.name}</strong> · {detail.owner_id?.contact}</p>
            <p className="booking-detail">Land range: {detail.min_land_size}–{detail.max_land_size} acres</p>
            <p className="booking-detail">Crops: {(detail.suitable_crops || []).join(', ') || '—'}</p>
            <p className="booking-detail">Tasks: {(detail.suitable_tasks || []).join(', ') || '—'}</p>
            <button type="button" className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => { setBookingMachine(detail); setDetail(null); }}>
              Request booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindMachines;
