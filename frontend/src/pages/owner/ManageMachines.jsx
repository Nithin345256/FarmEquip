import { useEffect, useState } from 'react';
import api from '../../services/api';
import { CROP_TYPES, FARMING_TASKS, FUEL_TYPES, getCoords } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../../components/EmptyState';

const emptyForm = {
  name: '',
  description: '',
  type: '',
  price: '',
  location: '',
  availability: true,
  suitable_crops: [],
  suitable_tasks: [],
  min_land_size: 0,
  max_land_size: 100,
  horsepower: '',
  fuel_type: 'Diesel',
  year: '',
  image_url: '',
  latitude: '',
  longitude: '',
};

const ManageMachines = () => {
  const { user } = useAuth();
  const ownerCoords = getCoords(user);
  const [machines, setMachines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ ...emptyForm, location: user?.location || '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);

  const fetchData = async () => {
    try {
      const [catRes, machRes] = await Promise.all([
        api.get('/machine-categories'),
        api.get('/machines/owner'),
      ]);
      setCategories(catRes.data);
      setMachines(machRes.data);
    } catch {
      setMsg({ type: 'error', text: 'Could not load machines.' });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const toggleList = (field, value) => {
    const current = formData[field];
    setFormData({
      ...formData,
      [field]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.type || !formData.price || !formData.location) {
      setMsg({ type: 'error', text: 'Name, category, price and location are required.' });
      return;
    }
    setLoading(true);
    setMsg({ type: '', text: '' });
    const payload = {
      ...formData,
      price: Number(formData.price),
      min_land_size: Number(formData.min_land_size),
      max_land_size: Number(formData.max_land_size),
      horsepower: formData.horsepower ? Number(formData.horsepower) : undefined,
      year: formData.year ? Number(formData.year) : undefined,
      latitude: formData.latitude || ownerCoords.lat,
      longitude: formData.longitude || ownerCoords.lng,
    };
    try {
      if (editingId) {
        await api.put(`/machines/${editingId}`, payload);
        setMsg({ type: 'success', text: 'Machine updated.' });
      } else {
        await api.post('/machines', payload);
        setMsg({ type: 'success', text: 'Machine added.' });
      }
      setFormData({ ...emptyForm, location: user?.location || '' });
      setEditingId(null);
      setShowForm(false);
      fetchData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error saving machine' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (machine) => {
    const c = getCoords(machine);
    setEditingId(machine._id);
    setShowForm(true);
    setFormData({
      name: machine.name,
      description: machine.description || '',
      type: machine.type?._id || machine.type,
      price: machine.price,
      location: machine.location,
      availability: machine.availability,
      suitable_crops: machine.suitable_crops || [],
      suitable_tasks: machine.suitable_tasks || [],
      min_land_size: machine.min_land_size ?? 0,
      max_land_size: machine.max_land_size ?? 100,
      horsepower: machine.horsepower || '',
      fuel_type: machine.fuel_type || 'Diesel',
      year: machine.year || '',
      image_url: machine.image_url || '',
      latitude: c.lat || '',
      longitude: c.lng || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this machine listing?')) return;
    try {
      await api.delete(`/machines/${id}`);
      fetchData();
    } catch {
      setMsg({ type: 'error', text: 'Error deleting machine' });
    }
  };

  const toggleAvailability = async (machine) => {
    await api.put(`/machines/${machine._id}`, { availability: !machine.availability });
    fetchData();
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Manage machines</h1>
          <p>Add specifications, images, rental price, location and availability.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setShowForm((v) => !v);
            setEditingId(null);
            setFormData({ ...emptyForm, location: user?.location || '' });
          }}
        >
          {showForm ? 'Close form' : 'Add machine'}
        </button>
      </div>

      {msg.text && (
        <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>
      )}

      {showForm && (
        <form className="analytics-card" onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
          <h2 className="section-title">{editingId ? 'Edit machine' : 'New listing'}</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={formData.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="type" value={formData.type} onChange={handleChange}>
                <option value="">Select</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price / day (₹)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input name="location" value={formData.location} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Horsepower</label>
              <input type="number" name="horsepower" value={formData.horsepower} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Fuel</label>
              <select name="fuel_type" value={formData.fuel_type} onChange={handleChange}>
                {FUEL_TYPES.map((fuel) => (
                  <option key={fuel}>{fuel}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Year</label>
              <input type="number" name="year" value={formData.year} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Image URL</label>
              <input name="image_url" value={formData.image_url} onChange={handleChange} placeholder="https://..." />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Min land (acres)</label>
              <input type="number" name="min_land_size" value={formData.min_land_size} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Max land (acres)</label>
              <input type="number" name="max_land_size" value={formData.max_land_size} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Latitude</label>
              <input name="latitude" value={formData.latitude} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input name="longitude" value={formData.longitude} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Suitable crops</label>
            <div className="tag-chips">
              {CROP_TYPES.map((crop) => (
                <button
                  type="button"
                  key={crop}
                  className={`tag-chip ${formData.suitable_crops.includes(crop) ? 'tag-chip-active' : ''}`}
                  onClick={() => toggleList('suitable_crops', crop)}
                >
                  {crop}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Suitable tasks</label>
            <div className="tag-chips">
              {FARMING_TASKS.map((task) => (
                <button
                  type="button"
                  key={task}
                  className={`tag-chip ${formData.suitable_tasks.includes(task) ? 'tag-chip-active' : ''}`}
                  onClick={() => toggleList('suitable_tasks', task)}
                >
                  {task}
                </button>
              ))}
            </div>
          </div>
          <label className="form-checkbox">
            <input type="checkbox" name="availability" checked={formData.availability} onChange={handleChange} />
            Available for rent
          </label>
          <button className="btn btn-primary form-submit" disabled={loading}>
            {loading ? 'Saving...' : editingId ? 'Update machine' : 'Publish listing'}
          </button>
        </form>
      )}

      {machines.length === 0 ? (
        <EmptyState title="No listings yet" text="Add your first machine with specs and a rental price." />
      ) : (
        <div className="content-grid">
          {machines.map((machine) => (
            <div key={machine._id} className="machine-card">
              <div className="machine-card-image">
                {machine.image_url ? <img src={machine.image_url} alt="" /> : <span>{machine.type?.icon || '🚜'}</span>}
                <span className={`machine-card-badge ${machine.availability ? 'available' : 'unavailable'}`}>
                  {machine.availability ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="machine-card-body">
                <h3 className="machine-card-title">{machine.name}</h3>
                <span className="machine-card-category">{machine.type?.name}</span>
                <p className="machine-card-price">₹{machine.price} <small>/ day</small></p>
                <p className="booking-detail">📍 {machine.location}</p>
                {machine.verified && <span className="badge badge-verified">Verified</span>}
              </div>
              <div className="machine-card-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(machine)}>Edit</button>
                <button type="button" className="btn btn-info btn-sm" onClick={() => toggleAvailability(machine)}>
                  {machine.availability ? 'Set unavailable' : 'Set available'}
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(machine._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageMachines;
