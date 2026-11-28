import { useEffect, useState } from 'react';
import api from '../services/api';
import { CROP_TYPES, FARMING_TASKS, formatMoney, getCoords } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

const BookingModal = ({ machine, onClose, onBooked }) => {
  const { user } = useAuth();
  const coords = getCoords(user);
  const [form, setForm] = useState({
    farming_task: FARMING_TASKS[0],
    crop_type: user?.crop_type || '',
    required_date: '',
    num_days: 1,
  });
  const [conflict, setConflict] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const check = async () => {
      if (!form.required_date || !machine?._id) return;
      try {
        const res = await api.get(`/demand/conflicts/${machine._id}`, {
          params: { start_date: form.required_date, num_days: form.num_days },
        });
        setConflict(res.data);
      } catch {
        setConflict(null);
      }
    };
    check();
  }, [form.required_date, form.num_days, machine]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.farming_task || !form.required_date) {
      setMessage('Task and required date are needed.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await api.post('/bookings', {
        machine_id: machine._id,
        farming_task: form.farming_task,
        crop_type: form.crop_type,
        required_date: form.required_date,
        num_days: Number(form.num_days) || 1,
        price: machine.price,
        farmer_location: user?.location,
        farmer_lat: coords.lat || undefined,
        farmer_lng: coords.lng || undefined,
      });
      onBooked?.();
      onClose();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not submit booking.');
    } finally {
      setLoading(false);
    }
  };

  const days = Number(form.num_days) || 1;
  const total = machine.price * days;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h2>Book {machine.name}</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {machine.location} · {formatMoney(machine.price)} / day
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Farming task</label>
              <select name="farming_task" value={form.farming_task} onChange={handleChange}>
                {FARMING_TASKS.map((task) => (
                  <option key={task} value={task}>{task}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Crop type</label>
              <select name="crop_type" value={form.crop_type} onChange={handleChange}>
                <option value="">Select crop</option>
                {CROP_TYPES.map((crop) => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Required date</label>
              <input type="date" name="required_date" value={form.required_date} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Days</label>
              <input type="number" min="1" name="num_days" value={form.num_days} onChange={handleChange} />
            </div>
          </div>
          {conflict?.hasConflict && (
            <div className="error-msg">
              This machine already has {conflict.conflictCount} overlapping booking(s). Choose another date or machine.
            </div>
          )}
          <p style={{ fontWeight: 700, marginBottom: '1rem' }}>Total: {formatMoney(total)}</p>
          {message && <div className="error-msg">{message}</div>}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
