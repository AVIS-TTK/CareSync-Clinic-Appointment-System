import { create } from 'zustand';
import { clinicApi } from '../api/clinicApi';

const SESSION_USER_KEY = 'caresync_authenticated_user';

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const useClinicStore = create((set, get) => ({
  currentUser: getStoredUser(),
  doctors: [],
  appointments: [],
  notifications: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  registerUser: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await clinicApi.post('/auth/register', payload);
      set({ isLoading: false });
      return { ok: true, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      set({ isLoading: false, error: message });
      return { ok: false, message };
    }
  },

  loginUser: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await clinicApi.post('/auth/login', { email, password });
      const { user, token } = res.data;
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      localStorage.setItem('caresync_session_token', token);
      set({ currentUser: user, isLoading: false });
      await get().fetchInitialData();
      return { ok: true, user };
    } catch (err) {
      const message = err.response?.data?.message || 'Invalid credentials.';
      set({ isLoading: false, error: message });
      return { ok: false, message };
    }
  },

  logoutUser: () => {
    localStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem('caresync_session_token');
    set({ currentUser: null, error: null });
  },

  fetchInitialData: async () => {
    set({ isLoading: true });
    try {
      const [docRes, aptRes, notifRes] = await Promise.all([
        clinicApi.get('/doctors'),
        clinicApi.get('/appointments'),
        clinicApi.get('/notifications'),
      ]);
      set({
        doctors: docRes.data,
        appointments: aptRes.data,
        notifications: notifRes.data,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err.response?.data?.message || 'Unable to load clinic records.',
      });
    }
  },

  checkScheduleAvailability: async ({ doctorId, date, timeSlot }) => {
    const res = await clinicApi.post('/appointments/check-availability', {
      doctorId,
      date,
      timeSlot,
    });
    return res.data;
  },

  bookAppointment: async (bookingData) => {
    set({ isLoading: true, error: null });
    try {
      const res = await clinicApi.post('/appointments', bookingData);
      set((state) => ({
        appointments: [res.data, ...state.appointments],
        isLoading: false,
      }));
      return { ok: true, appointment: res.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Unable to submit booking.';
      set({ isLoading: false, error: message });
      return { ok: false, message };
    }
  },

  reviewAppointment: async (appointmentId, decision, staffNote) => {
    set({ isLoading: true, error: null });
    try {
      const res = await clinicApi.patch(`/appointments/${appointmentId}/review`, {
        decision,
        staffNote,
      });
      const notifRes = await clinicApi.get('/notifications');
      set((state) => ({
        appointments: state.appointments.map((a) =>
          a.id === appointmentId ? res.data : a
        ),
        notifications: notifRes.data,
        isLoading: false,
      }));
      return { ok: true };
    } catch (err) {
      set({ isLoading: false, error: err.response?.data?.message || 'Failed to update status.' });
      return { ok: false };
    }
  },

  completeConsultation: async (appointmentId, doctorNote) => {
    set({ isLoading: true, error: null });
    try {
      const res = await clinicApi.patch(`/appointments/${appointmentId}/complete`, {
        doctorNote,
      });
      const notifRes = await clinicApi.get('/notifications');
      set((state) => ({
        appointments: state.appointments.map((a) =>
          a.id === appointmentId ? res.data : a
        ),
        notifications: notifRes.data,
        isLoading: false,
      }));
      return { ok: true };
    } catch (err) {
      set({ isLoading: false, error: err.response?.data?.message || 'Failed to complete visit.' });
      return { ok: false };
    }
  },

  markNotificationsRead: async (userId) => {
    const res = await clinicApi.patch('/notifications/mark-read', { userId });
    set({ notifications: res.data });
  },
}));
