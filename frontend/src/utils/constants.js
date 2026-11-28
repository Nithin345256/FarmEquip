export const FARMING_TASKS = [
  'Plowing',
  'Tilling',
  'Harvesting',
  'Sowing',
  'Spraying',
  'Threshing',
  'Hauling',
  'Land Preparation',
  'Fertilizer Application',
];

export const CROP_TYPES = [
  'Rice',
  'Wheat',
  'Maize',
  'Cotton',
  'Sugarcane',
  'Vegetables',
  'Pulses',
  'Soybean',
  'Groundnut',
];

export const FUEL_TYPES = ['Diesel', 'Petrol', 'Electric', 'Hybrid'];

export const DEFAULT_CENTER = [20.5937, 78.9629];

export const getCoords = (entity) => {
  const coords = entity?.coordinates?.coordinates;
  if (!coords || coords.length < 2) return { lng: 0, lat: 0 };
  return { lng: coords[0], lat: coords[1] };
};

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatMoney = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;
