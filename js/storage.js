/**
 * MedCare+ LocalStorage Data Layer (js/storage.js)
 * Manages services, doctors, users, demo sessions, appointments, and contact messages.
 * Uses vanilla ES6+ and persists all data cleanly in browser LocalStorage.
 */

(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    VERSION: 'medcare_schema_version',
    SERVICES: 'medcare_services',
    DOCTORS: 'medcare_doctors',
    USERS: 'medcare_users',
    SESSION: 'medcare_session',
    APPOINTMENTS: 'medcare_appointments',
    CONTACT_MESSAGES: 'medcare_contact_messages'
  };

  const CURRENT_SCHEMA_VERSION = '1.0.0';

  const STANDARD_TIME_SLOTS = [
    '09:00 AM',
    '09:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '01:00 PM',
    '01:30 PM',
    '02:00 PM',
    '02:30 PM',
    '03:00 PM',
    '03:30 PM',
    '04:00 PM',
    '04:30 PM'
  ];

  /**
   * Returns a YYYY-MM-DD date string offset by N days from today in local time.
   * @param {number} offsetDays
   * @returns {string}
   */
  function getRelativeDateISO(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Safe JSON read from LocalStorage with fallback.
   */
  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error(`Failed to parse LocalStorage key "${key}":`, err);
      return fallback;
    }
  }

  /**
   * Safe JSON write to LocalStorage.
   */
  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Failed to write LocalStorage key "${key}":`, err);
      return false;
    }
  }

  /**
   * Default realistic services dataset.
   */
  function getSeedServices() {
    return [
      {
        id: 'srv-general',
        name: 'General Consultation',
        category: 'Primary Care',
        description: 'Comprehensive primary health evaluations, acute illness diagnosis, prescription renewals, and personalized wellness guidance.',
        fee: 60,
        duration: '30 mins',
        icon: 'assets/icons/general.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-dental',
        name: 'Dental Care',
        category: 'Dental & Vision',
        description: 'Preventive oral exams, ultrasonic scaling, restorative fillings, digital X-rays, and gentle cosmetic dentistry.',
        fee: 85,
        duration: '45 mins',
        icon: 'assets/icons/dental.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-cardiology',
        name: 'Cardiology',
        category: 'Specialty',
        description: 'Heart health screening, ECG interpretation, hypertension management, cholesterol care, and cardiovascular risk assessment.',
        fee: 140,
        duration: '45 mins',
        icon: 'assets/icons/cardiology.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-dermatology',
        name: 'Dermatology',
        category: 'Specialty',
        description: 'Clinical diagnosis and treatment for acne, eczema, skin allergies, mole checks, and evidence-based skin care.',
        fee: 110,
        duration: '30 mins',
        icon: 'assets/icons/dermatology.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-eyecare',
        name: 'Eye Care',
        category: 'Dental & Vision',
        description: 'Precision vision testing, prescription lens updates, glaucoma screening, and comprehensive retinal health exams.',
        fee: 90,
        duration: '40 mins',
        icon: 'assets/icons/eyecare.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-pediatrics',
        name: 'Pediatrics',
        category: 'Family & Diagnostics',
        description: 'Compassionate infant, child, and adolescent wellness visits, growth tracking, immunizations, and fever care.',
        fee: 75,
        duration: '30 mins',
        icon: 'assets/icons/pediatrics.svg',
        image: 'assets/images/service1.jpg',
        popular: true
      },
      {
        id: 'srv-orthopedics',
        name: 'Orthopedic Care',
        category: 'Specialty',
        description: 'Joint pain evaluation, sports injury rehabilitation, posture assessment, and non-surgical musculoskeletal care.',
        fee: 130,
        duration: '45 mins',
        icon: 'assets/icons/general.svg',
        image: 'assets/images/service1.jpg',
        popular: false
      },
      {
        id: 'srv-checkup',
        name: 'Preventive Health Checkup',
        category: 'Family & Diagnostics',
        description: 'Annual full-body physical examination, metabolic panel review, vitals screening, and tailored preventive planning.',
        fee: 120,
        duration: '60 mins',
        icon: 'assets/icons/cardiology.svg',
        image: 'assets/images/service1.jpg',
        popular: false
      }
    ];
  }

  /**
   * Default realistic doctors dataset mapped to services.
   */
  function getSeedDoctors() {
    return [
      {
        id: 'doc-1',
        name: 'Dr. Elena Vance, MD',
        specialization: 'Cardiology',
        qualifications: 'MD, FACC — Johns Hopkins School of Medicine',
        experienceYears: 14,
        fee: 140,
        availabilityStatus: 'Available Today',
        rating: 4.9,
        reviewCount: 218,
        image: 'assets/images/doctor1.jpg',
        languages: ['English', 'Spanish'],
        location: 'Heart & Vascular Wing, Suite 302',
        bio: 'Board-certified cardiologist specializing in preventive cardiology, hypertension management, and non-invasive cardiac diagnostics with 14+ years of clinical excellence.',
        serviceIds: ['srv-cardiology', 'srv-general', 'srv-checkup'],
        featured: true
      },
      {
        id: 'doc-2',
        name: 'Dr. Marcus Thorne, MD',
        specialization: 'General Consultation',
        qualifications: 'MD, Internal Medicine — Columbia University',
        experienceYears: 11,
        fee: 60,
        availabilityStatus: 'Available Today',
        rating: 4.8,
        reviewCount: 184,
        image: 'assets/images/doctor2.jpg',
        languages: ['English', 'French'],
        location: 'Primary Care Pavilion, Suite 105',
        bio: 'Dedicated primary care physician focused on holistic family medicine, chronic disease prevention, and rapid diagnostics for adults and seniors.',
        serviceIds: ['srv-general', 'srv-checkup', 'srv-orthopedics'],
        featured: true
      },
      {
        id: 'doc-3',
        name: 'Dr. Sophia Chen, MD',
        specialization: 'Pediatrics',
        qualifications: 'MD, FAAP — Stanford University Medical Center',
        experienceYears: 9,
        fee: 75,
        availabilityStatus: 'Available Today',
        rating: 4.9,
        reviewCount: 196,
        image: 'assets/images/doctor3.jpg',
        languages: ['English', 'Mandarin'],
        location: 'Family & Child Center, Suite 210',
        bio: 'Warm, patient-centered pediatrician and pediatric skin specialist committed to gentle childhood care, developmental milestones, and family education.',
        serviceIds: ['srv-pediatrics', 'srv-dermatology', 'srv-general'],
        featured: true
      },
      {
        id: 'doc-4',
        name: 'Dr. Daniel Brooks, DDS',
        specialization: 'Dental Care',
        qualifications: 'DDS, MS — University of Michigan',
        experienceYears: 12,
        fee: 85,
        availabilityStatus: 'Available Tomorrow',
        rating: 4.8,
        reviewCount: 142,
        image: 'assets/images/doctor2.jpg',
        languages: ['English'],
        location: 'Dental & Oral Suite, Floor 2',
        bio: 'Restorative and preventive dental specialist utilizing painless digital imaging and modern minimally invasive techniques for healthy smiles.',
        serviceIds: ['srv-dental'],
        featured: false
      },
      {
        id: 'doc-5',
        name: 'Dr. Priya Nair, MD',
        specialization: 'Eye Care',
        qualifications: 'MD, Ophthalmology — Harvard Medical School',
        experienceYears: 10,
        fee: 90,
        availabilityStatus: 'Available Today',
        rating: 4.9,
        reviewCount: 167,
        image: 'assets/images/doctor1.jpg',
        languages: ['English', 'Hindi'],
        location: 'Vision & Eye Institute, Suite 404',
        bio: 'Comprehensive ophthalmologist offering precision refractive testing, dry-eye therapy, and early screening for retinal and optic conditions.',
        serviceIds: ['srv-eyecare', 'srv-general'],
        featured: false
      },
      {
        id: 'doc-6',
        name: 'Dr. Claire Bennett, MD',
        specialization: 'Dermatology',
        qualifications: 'MD, FAAD — University of Pennsylvania',
        experienceYears: 15,
        fee: 110,
        availabilityStatus: 'Limited Slots',
        rating: 4.8,
        reviewCount: 154,
        image: 'assets/images/doctor3.jpg',
        languages: ['English', 'German'],
        location: 'Dermatology & Rehab Clinic, Suite 318',
        bio: 'Senior clinical dermatologist and musculoskeletal consultant focusing on medical dermatology, allergy mapping, and restorative skin therapies.',
        serviceIds: ['srv-dermatology', 'srv-orthopedics', 'srv-checkup'],
        featured: false
      }
    ];
  }

  /**
   * Default demo patient user account.
   */
  function getSeedUsers() {
    return [
      {
        id: 'usr-demo-1',
        fullName: 'Alex Morgan',
        email: 'demo@medcare.com',
        phone: '+1 (555) 234-8910',
        password: 'Demo@123',
        age: 32,
        gender: 'Male',
        bloodGroup: 'O+',
        address: '420 Oakridge Avenue, Suite 4B, Boston, MA',
        emergencyContact: 'Jordan Morgan — +1 (555) 987-1204',
        createdAt: getRelativeDateISO(-45)
      }
    ];
  }

  /**
   * Default seeded appointments for immediate demo richness.
   */
  function getSeedAppointments() {
    const upcomingDate1 = getRelativeDateISO(2);
    const upcomingDate2 = getRelativeDateISO(5);
    const pastDate1 = getRelativeDateISO(-8);
    const pastDate2 = getRelativeDateISO(-3);

    return [
      {
        id: 'APT-2026-4108',
        userId: 'usr-demo-1',
        patientName: 'Alex Morgan',
        patientEmail: 'demo@medcare.com',
        patientPhone: '+1 (555) 234-8910',
        patientAge: 32,
        patientGender: 'Male',
        notes: 'Annual blood pressure & ECG follow-up consultation.',
        serviceId: 'srv-cardiology',
        serviceName: 'Cardiology',
        doctorId: 'doc-1',
        doctorName: 'Dr. Elena Vance, MD',
        fee: 140,
        date: upcomingDate1,
        time: '10:00 AM',
        bookingDate: getRelativeDateISO(-2),
        status: 'Upcoming'
      },
      {
        id: 'APT-2026-5294',
        userId: 'usr-demo-1',
        patientName: 'Alex Morgan',
        patientEmail: 'demo@medcare.com',
        patientPhone: '+1 (555) 234-8910',
        patientAge: 32,
        patientGender: 'Male',
        notes: 'Routine dental checkup and professional cleaning.',
        serviceId: 'srv-dental',
        serviceName: 'Dental Care',
        doctorId: 'doc-4',
        doctorName: 'Dr. Daniel Brooks, DDS',
        fee: 85,
        date: upcomingDate2,
        time: '02:00 PM',
        bookingDate: getRelativeDateISO(-1),
        status: 'Upcoming'
      },
      {
        id: 'APT-2026-1930',
        userId: 'usr-demo-1',
        patientName: 'Alex Morgan',
        patientEmail: 'demo@medcare.com',
        patientPhone: '+1 (555) 234-8910',
        patientAge: 32,
        patientGender: 'Male',
        notes: 'Seasonal checkup and vitamin panel review.',
        serviceId: 'srv-general',
        serviceName: 'General Consultation',
        doctorId: 'doc-2',
        doctorName: 'Dr. Marcus Thorne, MD',
        fee: 60,
        date: pastDate1,
        time: '09:30 AM',
        bookingDate: getRelativeDateISO(-14),
        status: 'Completed'
      },
      {
        id: 'APT-2026-2741',
        userId: 'usr-demo-1',
        patientName: 'Alex Morgan',
        patientEmail: 'demo@medcare.com',
        patientPhone: '+1 (555) 234-8910',
        patientAge: 32,
        patientGender: 'Male',
        notes: 'Rescheduled due to travel conflict.',
        serviceId: 'srv-eyecare',
        serviceName: 'Eye Care',
        doctorId: 'doc-5',
        doctorName: 'Dr. Priya Nair, MD',
        fee: 90,
        date: pastDate2,
        time: '11:00 AM',
        bookingDate: getRelativeDateISO(-10),
        status: 'Cancelled'
      }
    ];
  }

  /**
   * Ensures LocalStorage has initial seed data if missing.
   */
  function init() {
    const version = window.localStorage.getItem(STORAGE_KEYS.VERSION);
    if (!version || !window.localStorage.getItem(STORAGE_KEYS.SERVICES)) {
      writeJSON(STORAGE_KEYS.SERVICES, getSeedServices());
    }
    if (!version || !window.localStorage.getItem(STORAGE_KEYS.DOCTORS)) {
      writeJSON(STORAGE_KEYS.DOCTORS, getSeedDoctors());
    }
    if (!version || !window.localStorage.getItem(STORAGE_KEYS.USERS)) {
      writeJSON(STORAGE_KEYS.USERS, getSeedUsers());
    }
    if (!version || !window.localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
      writeJSON(STORAGE_KEYS.APPOINTMENTS, getSeedAppointments());
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.CONTACT_MESSAGES)) {
      writeJSON(STORAGE_KEYS.CONTACT_MESSAGES, []);
    }
    window.localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_SCHEMA_VERSION);
  }

  // ---- Services ----
  function getServices() {
    return readJSON(STORAGE_KEYS.SERVICES, []);
  }

  function getServiceById(serviceId) {
    return getServices().find((s) => s.id === serviceId) || null;
  }

  // ---- Doctors ----
  function getDoctors() {
    return readJSON(STORAGE_KEYS.DOCTORS, []);
  }

  function getDoctorById(doctorId) {
    return getDoctors().find((d) => d.id === doctorId) || null;
  }

  function getDoctorsByService(serviceId) {
    if (!serviceId) return getDoctors();
    return getDoctors().filter((doc) => Array.isArray(doc.serviceIds) && doc.serviceIds.includes(serviceId));
  }

  // ---- Users & Demo Authentication ----
  function getUsers() {
    return readJSON(STORAGE_KEYS.USERS, []);
  }

  function findUserByEmail(email) {
    if (!email) return null;
    const normalized = String(email).trim().toLowerCase();
    return getUsers().find((u) => u.email.toLowerCase() === normalized) || null;
  }

  function getUserById(userId) {
    return getUsers().find((u) => u.id === userId) || null;
  }

  function createUser({ fullName, email, phone, password }) {
    const users = getUsers();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email address already exists.' };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: String(password),
      age: '',
      gender: '',
      bloodGroup: '',
      address: '',
      emergencyContact: '',
      createdAt: getRelativeDateISO(0)
    };

    users.push(newUser);
    writeJSON(STORAGE_KEYS.USERS, users);
    return { ok: true, user: newUser };
  }

  function updateUserProfile(userId, updates) {
    const users = getUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) {
      return { ok: false, error: 'User account not found.' };
    }

    // Prevent email collision if email changed
    if (updates.email) {
      const normalizedEmail = String(updates.email).trim().toLowerCase();
      const collision = users.find((u) => u.id !== userId && u.email.toLowerCase() === normalizedEmail);
      if (collision) {
        return { ok: false, error: 'That email address is already registered to another account.' };
      }
      updates.email = normalizedEmail;
    }

    users[index] = { ...users[index], ...updates };
    writeJSON(STORAGE_KEYS.USERS, users);

    // Keep active session email synced
    const session = getSession();
    if (session && session.userId === userId) {
      setSession(users[index], session.rememberMe);
    }

    return { ok: true, user: users[index] };
  }

  function getSession() {
    return readJSON(STORAGE_KEYS.SESSION, null);
  }

  function setSession(user, rememberMe = true) {
    const session = {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      rememberMe: Boolean(rememberMe),
      loggedInAt: new Date().toISOString()
    };
    writeJSON(STORAGE_KEYS.SESSION, session);
    return session;
  }

  function clearSession() {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session || !session.userId) return null;
    return getUserById(session.userId);
  }

  // ---- Appointments ----
  function getAppointments() {
    return readJSON(STORAGE_KEYS.APPOINTMENTS, []);
  }

  function getAppointmentsForUser(userId) {
    if (!userId) return [];
    return getAppointments()
      .filter((apt) => apt.userId === userId)
      .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));
  }

  function getAppointmentById(id) {
    return getAppointments().find((apt) => apt.id === id) || null;
  }

  function generateAppointmentId() {
    const existingIds = new Set(getAppointments().map((a) => a.id));
    const year = new Date().getFullYear();
    let candidate = '';
    do {
      const rand = Math.floor(1000 + Math.random() * 9000);
      candidate = `APT-${year}-${rand}`;
    } while (existingIds.has(candidate));
    return candidate;
  }

  /**
   * Checks whether a specific doctor + date + time slot is already taken
   * by any non-cancelled appointment.
   */
  function isSlotBooked(doctorId, date, time, excludeAppointmentId = null) {
    if (!doctorId || !date || !time) return false;
    return getAppointments().some(
      (apt) =>
        apt.id !== excludeAppointmentId &&
        apt.doctorId === doctorId &&
        apt.date === date &&
        apt.time === time &&
        apt.status !== 'Cancelled'
    );
  }

  function getBookedSlots(doctorId, date, excludeAppointmentId = null) {
    if (!doctorId || !date) return [];
    return getAppointments()
      .filter(
        (apt) =>
          apt.id !== excludeAppointmentId &&
          apt.doctorId === doctorId &&
          apt.date === date &&
          apt.status !== 'Cancelled'
      )
      .map((apt) => apt.time);
  }

  function createAppointment(data) {
    if (isSlotBooked(data.doctorId, data.date, data.time)) {
      return {
        ok: false,
        error: 'This time slot has already been booked. Please choose another available slot.'
      };
    }

    const appointments = getAppointments();
    const newAppointment = {
      id: generateAppointmentId(),
      userId: data.userId,
      patientName: data.patientName,
      patientEmail: data.patientEmail,
      patientPhone: data.patientPhone,
      patientAge: data.patientAge,
      patientGender: data.patientGender,
      notes: data.notes || '',
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      doctorId: data.doctorId,
      doctorName: data.doctorName,
      fee: Number(data.fee) || 0,
      date: data.date,
      time: data.time,
      bookingDate: getRelativeDateISO(0),
      status: 'Upcoming'
    };

    appointments.unshift(newAppointment);
    writeJSON(STORAGE_KEYS.APPOINTMENTS, appointments);
    return { ok: true, appointment: newAppointment };
  }

  function updateAppointment(id, updates) {
    const appointments = getAppointments();
    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return { ok: false, error: 'Appointment not found.' };
    }
    appointments[index] = { ...appointments[index], ...updates };
    writeJSON(STORAGE_KEYS.APPOINTMENTS, appointments);
    return { ok: true, appointment: appointments[index] };
  }

  function rescheduleAppointment(id, newDate, newTime) {
    const existing = getAppointmentById(id);
    if (!existing) {
      return { ok: false, error: 'Appointment not found.' };
    }
    if (existing.status === 'Cancelled') {
      return { ok: false, error: 'Cancelled appointments cannot be rescheduled.' };
    }
    if (isSlotBooked(existing.doctorId, newDate, newTime, id)) {
      return { ok: false, error: 'Selected time slot is already booked for this doctor.' };
    }
    return updateAppointment(id, {
      date: newDate,
      time: newTime,
      status: 'Upcoming'
    });
  }

  function cancelAppointment(id) {
    const existing = getAppointmentById(id);
    if (!existing) {
      return { ok: false, error: 'Appointment not found.' };
    }
    return updateAppointment(id, { status: 'Cancelled' });
  }

  // ---- Contact Messages ----
  function saveContactMessage(payload) {
    const messages = readJSON(STORAGE_KEYS.CONTACT_MESSAGES, []);
    const entry = {
      id: `MSG-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      submittedAt: new Date().toISOString()
    };
    messages.unshift(entry);
    writeJSON(STORAGE_KEYS.CONTACT_MESSAGES, messages);
    return entry;
  }

  // ---- Platform Statistics ----
  function getPlatformStats() {
    const doctors = getDoctors();
    const services = getServices();
    const appointments = getAppointments();
    const activeAppointments = appointments.filter((a) => a.status !== 'Cancelled').length;

    return {
      totalDoctors: doctors.length,
      availableServices: services.length,
      happyPatients: 12480 + getUsers().length,
      successfulAppointments: 38920 + activeAppointments
    };
  }

  // Initialize immediately
  init();

  window.MedCareStorage = {
    STANDARD_TIME_SLOTS,
    getRelativeDateISO,
    init,
    getServices,
    getServiceById,
    getDoctors,
    getDoctorById,
    getDoctorsByService,
    getUsers,
    findUserByEmail,
    getUserById,
    createUser,
    updateUserProfile,
    getSession,
    setSession,
    clearSession,
    getCurrentUser,
    getAppointments,
    getAppointmentsForUser,
    getAppointmentById,
    isSlotBooked,
    getBookedSlots,
    createAppointment,
    updateAppointment,
    rescheduleAppointment,
    cancelAppointment,
    saveContactMessage,
    getPlatformStats
  };
})(window);
