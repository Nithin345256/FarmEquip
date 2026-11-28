import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL
  || `http://${window.location.hostname}:5000/api`;
const apiUrl = new URL(configuredApiUrl, window.location.origin);
const loopbackHosts = ['localhost', '127.0.0.1', '::1'];

// If the UI is opened from another device, localhost points to that device.
// Reuse the computer's LAN hostname for the API in local development.
if (!loopbackHosts.includes(window.location.hostname) && loopbackHosts.includes(apiUrl.hostname)) {
  apiUrl.hostname = window.location.hostname;
}

const api = axios.create({
  baseURL: apiUrl.toString().replace(/\/$/, ''),
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
