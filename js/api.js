/**
 * TutorLink API Client
 * Talks to the Node.js backend. Falls back to LocalStorage if API is unreachable.
 */
const API_BASE = window.location.port === '3001' || window.location.hostname === 'localhost'
  ? `${window.location.protocol}//${window.location.hostname}:3001/api`
  : '/api';

let _useApi = null; // null = unknown, true/false after probe

async function apiAvailable() {
  if (_useApi !== null) return _useApi;
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(1500) });
    _useApi = res.ok;
  } catch {
    _useApi = false;
  }
  return _useApi;
}

function getToken() {
  return localStorage.getItem('tl_token');
}

function setToken(token) {
  if (token) localStorage.setItem('tl_token', token);
  else localStorage.removeItem('tl_token');
}

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

/* ---------- Public API helpers used by app.js ---------- */

const ApiClient = {
  async register(payload) {
    if (!(await apiAvailable())) return null; // signal fallback
    const data = await api('POST', '/auth/register', payload);
    setToken(data.token);
    setCurrentUser(data.user);
    return data;
  },

  async login(email, password) {
    if (!(await apiAvailable())) return null;
    const data = await api('POST', '/auth/login', { email, password });
    setToken(data.token);
    setCurrentUser(data.user);
    return data;
  },

  logout() {
    setToken(null);
    setCurrentUser(null);
  },

  async getTutors(filters = {}) {
    if (!(await apiAvailable())) return null;
    const qs = new URLSearchParams(filters).toString();
    return api('GET', `/tutors${qs ? '?' + qs : ''}`);
  },

  async getTutor(id) {
    if (!(await apiAvailable())) return null;
    return api('GET', `/tutors/${id}`);
  },

  async getSubjects() {
    if (!(await apiAvailable())) return null;
    return api('GET', '/subjects');
  },

  async getJobs(filters = {}) {
    if (!(await apiAvailable())) return null;
    const qs = new URLSearchParams(filters).toString();
    return api('GET', `/jobs${qs ? '?' + qs : ''}`);
  },

  async postJob(payload) {
    if (!(await apiAvailable())) return null;
    return api('POST', '/jobs', payload);
  },

  async requestBooking(tutorId, availabilityId) {
    if (!(await apiAvailable())) return null;
    return api('POST', '/bookings', { tutorId, availabilityId });
  },

  async getMyBookings() {
    if (!(await apiAvailable())) return null;
    return api('GET', '/bookings/mine');
  },

  async respondBooking(id, action) {
    if (!(await apiAvailable())) return null;
    return api('PATCH', `/bookings/${id}`, { action });
  },

  async addAvailability(day, time) {
    if (!(await apiAvailable())) return null;
    return api('POST', '/tutors/me/availability', { day, time });
  },

  async updateTutorProfile(payload) {
    if (!(await apiAvailable())) return null;
    return api('PUT', '/tutors/me', payload);
  },

  async getMyJobs() {
    if (!(await apiAvailable())) return null;
    return api('GET', '/jobs/mine');
  },

  async closeJob(id, status = 'closed') {
    if (!(await apiAvailable())) return null;
    return api('PATCH', `/jobs/${id}`, { status });
  },

  // Admin
  async adminStats() {
    if (!(await apiAvailable())) return null;
    return api('GET', '/admin/stats');
  },
  async adminTutors(status) {
    if (!(await apiAvailable())) return null;
    return api('GET', `/admin/tutors${status ? '?status=' + status : ''}`);
  },
  async adminApproveTutor(id, status) {
    return api('PATCH', `/admin/tutors/${id}`, { status });
  },
  async adminDeleteTutor(id) {
    return api('DELETE', `/admin/tutors/${id}`);
  },
  async adminJobs(status) {
    return api('GET', `/admin/jobs${status ? '?status=' + status : ''}`);
  },
  async adminApproveJob(id, status) {
    return api('PATCH', `/admin/jobs/${id}`, { status });
  },
  async adminDeleteJob(id) {
    return api('DELETE', `/admin/jobs/${id}`);
  },
  async adminBookings() {
    return api('GET', '/admin/bookings');
  },
  async adminUsers() {
    return api('GET', '/admin/users');
  },
  async adminDeleteUser(id) {
    return api('DELETE', `/admin/users/${id}`);
  },
  async adminSubjects() {
    return api('GET', '/admin/subjects');
  },
  async adminAddSubject(name) {
    return api('POST', '/admin/subjects', { name });
  },
  async adminRemoveSubject(id) {
    return api('DELETE', `/admin/subjects/${id}`);
  },
};

window.ApiClient = ApiClient;
