import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import MachineCard from '../../components/MachineCard';
import BookingModal from '../../components/BookingModal';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { CROP_TYPES, FARMING_TASKS, getCoords } from '../../utils/constants';

const scoreLabels = {
  distance: 'Distance',
  availability: 'Availability',
  cropSuitability: 'Crop fit',
  taskCompatibility: 'Task fit',
  landSizeCompatibility: 'Land size',
  price: 'Price',
};

const Recommendations = () => {
  const { user } = useAuth();
  const coords = getCoords(user);
  const [form, setForm] = useState({
    crop_type: user?.crop_type || '',
    farming_task: FARMING_TASKS[0],
    land_size: user?.farm_size || '',
    required_date: '',
    num_days: 1,
    radius: 100,
    latitude: coords.lat || '',
    longitude: coords.lng || '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingMachine, setBookingMachine] = useState(null);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) {
      setError('Latitude and longitude are required. Save them on your profile or paste GPS here.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/recommendations', {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        land_size: Number(form.land_size) || undefined,
        num_days: Number(form.num_days) || 1,
        radius: Number(form.radius) || 100,
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not compute recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const ScorePanel = ({ scores }) => (
    <div className="score-breakdown">
      {Object.entries(scoreLabels).map(([key, label]) => (
        <div className="score-item" key={key}>
          <span className="score-item-label">{label}</span>
          <span className="score-item-value">{Math.round((scores?.[key] || 0) * 100)}%</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Smart recommendations</h1>
          <p>The engine scores candidates on distance, availability, crop, task, land size and price.</p>
        </div>
      </div>

      {success && <div className="success-msg">{success}</div>}
      {error && <div className="error-msg">{error}</div>}

      <form className="analytics-card" onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
        <div className="form-row">
          <div className="form-group">
            <label>Crop</label>
            <select name="crop_type" value={form.crop_type} onChange={handleChange}>
              <option value="">Any</option>
              {CROP_TYPES.map((crop) => (
                <option key={crop} value={crop}>{crop}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Farming task</label>
            <select name="farming_task" value={form.farming_task} onChange={handleChange}>
              {FARMING_TASKS.map((task) => (
                <option key={task} value={task}>{task}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Land size (acres)</label>
            <input name="land_size" type="number" value={form.land_size} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Required date</label>
            <input name="required_date" type="date" value={form.required_date} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Days</label>
            <input name="num_days" type="number" min="1" value={form.num_days} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Radius (km)</label>
            <input name="radius" type="number" value={form.radius} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          {/* <div className="form-group">
            <label>Latitude</label>
            <input name="latitude" value={form.latitude} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input name="longitude" value={form.longitude} onChange={handleChange} />
          </div> */}
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Scoring...' : 'Recommend machines'}
        </button>
      </form>

      {loading && <Loader text="Evaluating candidate machines..." />}

      {result && !result.best && (
        <EmptyState title="No match" text={result.message || 'No machines found in this radius.'} />
      )}

      {result?.best && (
        <>
          <h2 className="section-title">Highest scoring machine</h2>
          <div className="content-grid" style={{ marginBottom: '2rem' }}>
            <div>
              <MachineCard highlight machine={result.best} onBook={setBookingMachine} />
              <div className="analytics-card" style={{ marginTop: '1rem' }}>
                <ScorePanel scores={result.best.scores} />
              </div>
            </div>
          </div>
          <h2 className="section-title">Alternatives ({result.alternatives?.length || 0})</h2>
          {result.alternatives?.length ? (
            <div className="content-grid">
              {result.alternatives.map((machine) => (
                <div key={machine._id}>
                  <MachineCard machine={machine} onBook={setBookingMachine} />
                  <div className="analytics-card" style={{ marginTop: '0.75rem' }}>
                    <ScorePanel scores={machine.scores} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-light)' }}>No additional alternatives in range.</p>
          )}
        </>
      )}

      {bookingMachine && (
        <BookingModal
          machine={bookingMachine}
          onClose={() => setBookingMachine(null)}
          onBooked={() => setSuccess('Booking request sent from the recommendation list.')}
        />
      )}
    </div>
  );
};

export default Recommendations;
