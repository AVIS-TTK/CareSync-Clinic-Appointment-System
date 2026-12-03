import axios from 'axios';

const STORAGE_KEY = 'caresync_clinic_records_v1';

const EMPTY_DB = {
  users: [],
  doctors: [],
  appointments: [],
  notifications: [],
};

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY_DB));
      return JSON.parse(JSON.stringify(EMPTY_DB));
    }
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      doctors: Array.isArray(parsed.doctors) ? parsed.doctors : [],
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch {
    return JSON.parse(JSON.stringify(EMPTY_DB));
  }
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const clinicRestAdapter = async (config) => {
  await delay(200);
  const db = loadDB();
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};

  const ok = (data, status = 200) => ({
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  });

  const fail = (message, status = 400) => {
    const error = new Error(message);
    error.response = { data: { message }, status };
    return Promise.reject(error);
  };

  if (url === '/auth/register' && method === 'post') {
    const {
      fullName,
      email,
      password,
      role,
      phone,
      department,
      specialty,
      room,
      fee,
      bio,
      availableSlots,
    } = body;

    if (!fullName || fullName.trim().length < 2) {
      return fail('Please enter your full name (at least 2 characters).', 422);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail('Please enter a valid email address.', 422);
    }
    if (!password || password.length < 6) {
      return fail('Password must be at least 6 characters long.', 422);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = db.users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return fail('An account with this email address is already registered.', 409);
    }

    const userRole = role || 'patient';
    const newUser = {
      id: `usr-${userRole}-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role: userRole,
      phone: phone?.trim() || '',
      department: department?.trim() || 'Outpatient Front Desk',
      specialty: specialty?.trim() || 'General Medicine',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);

    if (userRole === 'doctor') {
      const formattedName = newUser.fullName.startsWith('Dr.')
        ? newUser.fullName
        : `Dr. ${newUser.fullName}`;
      newUser.fullName = formattedName;

      db.doctors.push({
        id: newUser.id,
        name: formattedName,
        specialty: specialty?.trim() || 'General Medicine',
        room: room?.trim() || 'Consultation Room 101',
        fee: fee?.trim() || '₱600',
        bio:
          bio?.trim() ||
          'Accredited outpatient physician providing comprehensive medical consultations and follow-up care.',
        availableSlots:
          Array.isArray(availableSlots) && availableSlots.length > 0
            ? availableSlots
            : ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM', '04:30 PM'],
      });
    }

    saveDB(db);
    const { password: _, ...safeUser } = newUser;
    return ok(
      { user: safeUser, message: 'Registration complete. You may now sign in to your account.' },
      201
    );
  }

  if (url === '/auth/login' && method === 'post') {
    const { email, password } = body;
    if (!email || !password) {
      return fail('Please enter both your email address and password.', 400);
    }

    const matched = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );

    if (!matched) {
      return fail('Invalid email address or password. Please check your credentials and try again.', 401);
    }

    const { password: _, ...safeUser } = matched;
    return ok({ user: safeUser, token: `session-${matched.id}-${Date.now()}` }, 200);
  }

  if (url === '/doctors' && method === 'get') {
    return ok(db.doctors, 200);
  }

  if (url === '/appointments/check-availability' && method === 'post') {
    const { doctorId, date, timeSlot } = body;
    const conflict = db.appointments.find(
      (apt) =>
        apt.doctorId === doctorId &&
        apt.date === date &&
        apt.timeSlot === timeSlot &&
        (apt.status === 'Approved' || apt.status === 'Pending')
    );

    return ok({
      available: !conflict,
      conflictReason: conflict
        ? `The ${timeSlot} slot on ${date} is already reserved (${conflict.status}). Please choose another schedule.`
        : 'Schedule slot is available.',
    });
  }

  if (url === '/appointments' && method === 'get') {
    return ok(db.appointments, 200);
  }

  if (url === '/appointments' && method === 'post') {
    const { patientId, patientName, patientEmail, patientPhone, doctorId, date, timeSlot, reason } = body;
    const doctor = db.doctors.find((d) => d.id === doctorId);
    if (!doctor) {
      return fail('Selected physician could not be found.', 404);
    }

    const conflict = db.appointments.find(
      (apt) =>
        apt.doctorId === doctorId &&
        apt.date === date &&
        apt.timeSlot === timeSlot &&
        (apt.status === 'Approved' || apt.status === 'Pending')
    );
    if (conflict) {
      return fail('This time slot was just reserved. Please select another schedule.', 409);
    }

    const nextNumber = 1001 + db.appointments.length;
    const newApt = {
      id: `APT-${nextNumber}`,
      patientId,
      patientName,
      patientEmail,
      patientPhone: patientPhone || '',
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      room: doctor.room,
      date,
      timeSlot,
      reason: reason.trim(),
      status: 'Pending',
      staffNote: '',
      doctorNote: '',
      createdAt: new Date().toISOString(),
    };

    db.appointments.unshift(newApt);
    saveDB(db);
    return ok(newApt, 201);
  }

  if (url.startsWith('/appointments/') && url.endsWith('/review') && method === 'patch') {
    const id = url.split('/')[2];
    const { decision, staffNote } = body;
    const idx = db.appointments.findIndex((a) => a.id === id);
    if (idx === -1) return fail('Appointment record not found.', 404);

    db.appointments[idx] = {
      ...db.appointments[idx],
      status: decision,
      staffNote:
        staffNote?.trim() ||
        (decision === 'Approved'
          ? `Schedule confirmed for ${db.appointments[idx].room}. Please arrive 15 minutes prior.`
          : 'Requested schedule could not be accommodated. Please select another available time slot.'),
    };

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: db.appointments[idx].patientId,
      title: `Appointment ${decision}`,
      message: `Your appointment ${db.appointments[idx].id} with ${db.appointments[idx].doctorName} on ${db.appointments[idx].date} at ${db.appointments[idx].timeSlot} has been ${decision.toLowerCase()}.`,
      type: decision === 'Approved' ? 'success' : 'warning',
      read: false,
      createdAt: new Date().toISOString(),
    });

    saveDB(db);
    return ok(db.appointments[idx], 200);
  }

  if (url.startsWith('/appointments/') && url.endsWith('/complete') && method === 'patch') {
    const id = url.split('/')[2];
    const { doctorNote } = body;
    const idx = db.appointments.findIndex((a) => a.id === id);
    if (idx === -1) return fail('Appointment record not found.', 404);

    db.appointments[idx] = {
      ...db.appointments[idx],
      status: 'Completed',
      doctorNote:
        doctorNote?.trim() || 'Consultation completed. Follow-up instructions provided to patient.',
    };

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: db.appointments[idx].patientId,
      title: 'Consultation Completed',
      message: `${db.appointments[idx].doctorName} marked your visit (${db.appointments[idx].id}) as Completed.`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });

    saveDB(db);
    return ok(db.appointments[idx], 200);
  }

  if (url === '/notifications' && method === 'get') {
    return ok(db.notifications, 200);
  }

  if (url === '/notifications/mark-read' && method === 'patch') {
    const { userId } = body;
    db.notifications = db.notifications.map((n) =>
      n.userId === userId ? { ...n, read: true } : n
    );
    saveDB(db);
    return ok(db.notifications, 200);
  }

  return fail(`Endpoint ${method.toUpperCase()} ${url} not found`, 404);
};

export const clinicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 8000,
  adapter: clinicRestAdapter,
});

clinicApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('caresync_session_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
