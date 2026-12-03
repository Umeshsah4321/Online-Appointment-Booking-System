/**
 * MedCare+ Multi-Step Appointment Booking Wizard (js/booking.js)
 * Implements Steps 1-7: Service -> Doctor -> Date -> Time Slot -> Patient Info -> Summary -> Confirmation.
 * Requires a logged-in demo account and prevents duplicate doctor/date/time bookings.
 */

(function (window, document) {
  'use strict';

  const STEP_LABELS = [
    'Service',
    'Doctor',
    'Date',
    'Time Slot',
    'Patient Info',
    'Summary',
    'Confirmed'
  ];

  function initBookingWizard() {
    const wizardRoot = document.getElementById('bookingWizardRoot');
    if (!wizardRoot) return;

    const currentUser = window.MedCareStorage.getCurrentUser();
    const authGate = document.getElementById('bookingAuthGate');
    const bookingShell = document.getElementById('bookingShell');

    // Enforce logged-in demo account before booking
    if (!currentUser) {
      if (authGate) authGate.classList.remove('hidden');
      if (bookingShell) bookingShell.classList.add('hidden');
      return;
    }

    if (authGate) authGate.classList.add('hidden');
    if (bookingShell) bookingShell.classList.remove('hidden');

    const params = new URLSearchParams(window.location.search);
    const paramService = params.get('service');
    const paramDoctor = params.get('doctor');
    const paramDate = params.get('date');

    const todayISO = window.MedCareStorage.getRelativeDateISO(0);

    const state = {
      currentStep: 1,
      serviceId: '',
      doctorId: '',
      date: paramDate && paramDate >= todayISO ? paramDate : window.MedCareStorage.getRelativeDateISO(1),
      time: '',
      patientName: currentUser.fullName || '',
      patientEmail: currentUser.email || '',
      patientPhone: currentUser.phone || '',
      patientAge: currentUser.age || '',
      patientGender: currentUser.gender || '',
      notes: '',
      confirmedAppointment: null
    };

    // Pre-select doctor/service from URL parameters if valid
    if (paramDoctor) {
      const doc = window.MedCareStorage.getDoctorById(paramDoctor);
      if (doc) {
        state.doctorId = doc.id;
        state.serviceId = doc.serviceIds[0] || '';
      }
    }
    if (paramService && window.MedCareStorage.getServiceById(paramService)) {
      state.serviceId = paramService;
      if (state.doctorId) {
        const doc = window.MedCareStorage.getDoctorById(state.doctorId);
        if (!doc || !doc.serviceIds.includes(paramService)) {
          state.doctorId = '';
        }
      }
    }

    const stepperEl = document.getElementById('bookingStepper');
    const stepBodyEl = document.getElementById('bookingStepBody');
    const prevBtn = document.getElementById('bookingPrevBtn');
    const nextBtn = document.getElementById('bookingNextBtn');
    const wizardFooter = document.getElementById('bookingWizardFooter');
    const stepErrorEl = document.getElementById('bookingStepError');

    function setStepError(msg) {
      if (!stepErrorEl) return;
      if (msg) {
        stepErrorEl.textContent = msg;
        stepErrorEl.classList.remove('hidden');
      } else {
        stepErrorEl.textContent = '';
        stepErrorEl.classList.add('hidden');
      }
    }

    function renderStepper() {
      if (!stepperEl) return;
      stepperEl.innerHTML = STEP_LABELS.map((label, index) => {
        const stepNum = index + 1;
        let cls = 'stepper-item';
        if (stepNum < state.currentStep || (state.currentStep === 7 && stepNum === 7)) {
          cls += ' completed';
        } else if (stepNum === state.currentStep) {
          cls += ' active';
        }
        return `
          <div class="${cls}">
            <div class="stepper-dot">${stepNum < state.currentStep ? '&#10003;' : stepNum}</div>
            <span class="stepper-label">${label}</span>
          </div>
        `;
      }).join('');
    }

    function updateSummarySidebar() {
      const { formatDate, formatCurrency } = window.MedCareUI;
      const service = window.MedCareStorage.getServiceById(state.serviceId);
      const doctor = window.MedCareStorage.getDoctorById(state.doctorId);

      const sumService = document.getElementById('sumService');
      const sumDoctor = document.getElementById('sumDoctor');
      const sumDate = document.getElementById('sumDate');
      const sumTime = document.getElementById('sumTime');
      const sumPatient = document.getElementById('sumPatient');
      const sumFee = document.getElementById('sumFee');

      if (sumService) sumService.textContent = service ? service.name : 'Not selected';
      if (sumDoctor) sumDoctor.textContent = doctor ? doctor.name : 'Not selected';
      if (sumDate) sumDate.textContent = state.date ? formatDate(state.date) : 'Not selected';
      if (sumTime) sumTime.textContent = state.time || 'Not selected';
      if (sumPatient) sumPatient.textContent = state.patientName || currentUser.fullName;

      const fee = doctor ? doctor.fee : service ? service.fee : 0;
      if (sumFee) sumFee.textContent = fee ? formatCurrency(fee) : '$0';
    }

    function renderStepContent() {
      const { escapeHTML, formatCurrency, formatDate } = window.MedCareUI;
      setStepError('');

      if (state.currentStep === 1) {
        const services = window.MedCareStorage.getServices();
        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 1: Select Service</h2>
            <p>Choose the medical specialty or consultation type you need.</p>
          </div>
          <div class="option-grid">
            ${services
              .map(
                (srv) => `
              <div class="option-card ${state.serviceId === srv.id ? 'selected' : ''}" data-select-service="${escapeHTML(srv.id)}" tabindex="0" role="button">
                <div class="option-card-top">
                  <strong style="font-size:1.02rem;">${escapeHTML(srv.name)}</strong>
                  <span class="badge badge-primary">${formatCurrency(srv.fee)}</span>
                </div>
                <p style="font-size:0.86rem;color:var(--text-secondary);">${escapeHTML(srv.description)}</p>
                <span style="font-size:0.8rem;color:var(--text-muted);font-weight:600;">Duration: ${escapeHTML(srv.duration)} &bull; ${escapeHTML(srv.category)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `;

        stepBodyEl.querySelectorAll('[data-select-service]').forEach((card) => {
          card.addEventListener('click', () => {
            const newServiceId = card.getAttribute('data-select-service');
            if (state.serviceId !== newServiceId) {
              state.serviceId = newServiceId;
              // Reset doctor & slot if chosen doctor doesn't offer this service
              const currentDoc = window.MedCareStorage.getDoctorById(state.doctorId);
              if (!currentDoc || !currentDoc.serviceIds.includes(newServiceId)) {
                state.doctorId = '';
                state.time = '';
              }
            }
            renderStepContent();
            updateSummarySidebar();
          });
        });
      } else if (state.currentStep === 2) {
        const doctors = window.MedCareStorage.getDoctorsByService(state.serviceId);
        const service = window.MedCareStorage.getServiceById(state.serviceId);
        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 2: Select Doctor</h2>
            <p>Specialists available for <strong>${escapeHTML(service?.name || 'your selected service')}</strong>.</p>
          </div>
          <div class="option-grid">
            ${doctors
              .map(
                (doc) => `
              <div class="option-card ${state.doctorId === doc.id ? 'selected' : ''}" data-select-doctor="${escapeHTML(doc.id)}" tabindex="0" role="button">
                <div class="option-card-doctor">
                  <img src="${escapeHTML(doc.image)}" alt="${escapeHTML(doc.name)}">
                  <div>
                    <strong style="display:block;">${escapeHTML(doc.name)}</strong>
                    <span style="font-size:0.84rem;color:var(--primary);font-weight:600;">${escapeHTML(doc.specialization)}</span>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">
                  <span>${doc.experienceYears} yrs exp &bull; &#9733; ${doc.rating.toFixed(1)}</span>
                  <strong style="color:var(--text-main);">${formatCurrency(doc.fee)}</strong>
                </div>
                <span class="badge badge-info" style="align-self:flex-start;">${escapeHTML(doc.availabilityStatus)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `;

        stepBodyEl.querySelectorAll('[data-select-doctor]').forEach((card) => {
          card.addEventListener('click', () => {
            const newDocId = card.getAttribute('data-select-doctor');
            if (state.doctorId !== newDocId) {
              state.doctorId = newDocId;
              state.time = '';
            }
            renderStepContent();
            updateSummarySidebar();
          });
        });
      } else if (state.currentStep === 3) {
        const tomorrowISO = window.MedCareStorage.getRelativeDateISO(1);
        const plusTwoISO = window.MedCareStorage.getRelativeDateISO(2);
        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 3: Select Appointment Date</h2>
            <p>Choose an upcoming date. Past dates cannot be selected.</p>
          </div>
          <div class="field-group" style="max-width:340px;">
            <label for="bookingDateInput">Appointment Date</label>
            <input type="date" id="bookingDateInput" class="form-control" min="${todayISO}" value="${escapeHTML(state.date)}">
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            <button type="button" class="filter-pill ${state.date === todayISO ? 'active' : ''}" data-quick-date="${todayISO}">Today</button>
            <button type="button" class="filter-pill ${state.date === tomorrowISO ? 'active' : ''}" data-quick-date="${tomorrowISO}">Tomorrow</button>
            <button type="button" class="filter-pill ${state.date === plusTwoISO ? 'active' : ''}" data-quick-date="${plusTwoISO}">${formatDate(plusTwoISO)}</button>
          </div>
        `;

        const dateInput = document.getElementById('bookingDateInput');
        dateInput.addEventListener('change', () => {
          if (dateInput.value && dateInput.value < todayISO) {
            setStepError('Past dates are not allowed. Please choose today or a future date.');
            dateInput.value = todayISO;
          }
          state.date = dateInput.value;
          state.time = '';
          renderStepContent();
          updateSummarySidebar();
        });

        stepBodyEl.querySelectorAll('[data-quick-date]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.date = btn.getAttribute('data-quick-date');
            state.time = '';
            renderStepContent();
            updateSummarySidebar();
          });
        });
      } else if (state.currentStep === 4) {
        const bookedSlots = window.MedCareStorage.getBookedSlots(state.doctorId, state.date);
        const doctor = window.MedCareStorage.getDoctorById(state.doctorId);

        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 4: Select Available Time</h2>
            <p>Available slots for <strong>${escapeHTML(doctor?.name || '')}</strong> on <strong>${formatDate(state.date)}</strong>.</p>
          </div>
          <div class="slots-grid">
            ${window.MedCareStorage.STANDARD_TIME_SLOTS.map((slot) => {
              const isBooked = bookedSlots.includes(slot);
              const isSelected = state.time === slot && !isBooked;
              return `
                <button type="button"
                  class="slot-btn ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}"
                  data-select-slot="${escapeHTML(slot)}"
                  ${isBooked ? 'disabled title="Already booked"' : ''}>
                  ${escapeHTML(slot)}${isBooked ? ' (Booked)' : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div class="slot-legend">
            <span><i class="legend-dot" style="background:#ffffff;border:1.5px solid var(--border);"></i>Available</span>
            <span><i class="legend-dot" style="background:var(--primary);"></i>Selected</span>
            <span><i class="legend-dot" style="background:var(--bg-muted);border:1px solid var(--border);"></i>Booked / Unavailable</span>
          </div>
        `;

        stepBodyEl.querySelectorAll('[data-select-slot]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.time = btn.getAttribute('data-select-slot');
            renderStepContent();
            updateSummarySidebar();
          });
        });
      } else if (state.currentStep === 5) {
        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 5: Enter Patient Information</h2>
            <p>Verify or update patient details for this consultation.</p>
          </div>
          <div class="grid-2">
            <div class="field-group">
              <label for="ptName">Full Name *</label>
              <input type="text" id="ptName" class="form-control" value="${escapeHTML(state.patientName)}" placeholder="Alex Morgan">
              <span class="form-error" id="ptNameErr"></span>
            </div>
            <div class="field-group">
              <label for="ptEmail">Email Address *</label>
              <input type="email" id="ptEmail" class="form-control" value="${escapeHTML(state.patientEmail)}" placeholder="you@example.com">
              <span class="form-error" id="ptEmailErr"></span>
            </div>
            <div class="field-group">
              <label for="ptPhone">Phone Number *</label>
              <input type="tel" id="ptPhone" class="form-control" value="${escapeHTML(state.patientPhone)}" placeholder="+1 (555) 234-8910">
              <span class="form-error" id="ptPhoneErr"></span>
            </div>
            <div class="field-group">
              <label for="ptAge">Age *</label>
              <input type="number" id="ptAge" class="form-control" min="1" max="120" value="${escapeHTML(state.patientAge)}" placeholder="32">
              <span class="form-error" id="ptAgeErr"></span>
            </div>
            <div class="field-group">
              <label for="ptGender">Gender *</label>
              <select id="ptGender" class="form-control">
                <option value="">Select gender</option>
                <option value="Male" ${state.patientGender === 'Male' ? 'selected' : ''}>Male</option>
                <option value="Female" ${state.patientGender === 'Female' ? 'selected' : ''}>Female</option>
                <option value="Other" ${state.patientGender === 'Other' ? 'selected' : ''}>Other</option>
                <option value="Prefer not to say" ${state.patientGender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
              </select>
              <span class="form-error" id="ptGenderErr"></span>
            </div>
          </div>
          <div class="field-group" style="margin-top:14px;">
            <label for="ptNotes">Additional Message / Symptoms (Optional)</label>
            <textarea id="ptNotes" class="form-control" rows="3" placeholder="Share symptoms, allergies, or questions for the doctor...">${escapeHTML(state.notes)}</textarea>
          </div>
        `;
      } else if (state.currentStep === 6) {
        const service = window.MedCareStorage.getServiceById(state.serviceId);
        const doctor = window.MedCareStorage.getDoctorById(state.doctorId);
        const fee = doctor ? doctor.fee : service?.fee || 0;

        stepBodyEl.innerHTML = `
          <div class="step-heading">
            <h2>Step 6: Appointment Summary</h2>
            <p>Please review all details carefully before confirming your appointment.</p>
          </div>
          <div style="background:var(--bg-page);border:1px solid var(--border);border-radius:var(--radius-md);padding:20px;">
            <div class="summary-row"><span>Service Name</span><strong>${escapeHTML(service?.name || '')}</strong></div>
            <div class="summary-row"><span>Doctor Name</span><strong>${escapeHTML(doctor?.name || '')}</strong></div>
            <div class="summary-row"><span>Appointment Date</span><strong>${formatDate(state.date)}</strong></div>
            <div class="summary-row"><span>Appointment Time</span><strong>${escapeHTML(state.time)}</strong></div>
            <div class="summary-row"><span>Consultation Fee</span><strong>${formatCurrency(fee)}</strong></div>
            <div class="summary-row"><span>Patient Name</span><strong>${escapeHTML(state.patientName)}</strong></div>
            <div class="summary-row"><span>Email & Phone</span><strong>${escapeHTML(state.patientEmail)} &bull; ${escapeHTML(state.patientPhone)}</strong></div>
            <div class="summary-row"><span>Age & Gender</span><strong>${escapeHTML(state.patientAge)} yrs &bull; ${escapeHTML(state.patientGender)}</strong></div>
            ${state.notes ? `<div class="summary-row"><span>Additional Message</span><strong>${escapeHTML(state.notes)}</strong></div>` : ''}
          </div>
        `;
      } else if (state.currentStep === 7 && state.confirmedAppointment) {
        const apt = state.confirmedAppointment;
        stepBodyEl.innerHTML = `
          <div class="confirmation-card">
            <div class="confirmation-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h2 style="font-size:1.6rem;font-weight:800;margin-bottom:8px;">Appointment Confirmed!</h2>
            <p style="color:var(--text-secondary);">Your booking has been saved. Present your Appointment ID at the clinic reception or view it anytime in your dashboard.</p>
            <div class="confirmation-id-box">${escapeHTML(apt.id)}</div>
            <div style="text-align:left;max-width:460px;margin:0 auto 24px;background:var(--bg-page);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;">
              <div class="summary-row"><span>Service</span><strong>${escapeHTML(apt.serviceName)}</strong></div>
              <div class="summary-row"><span>Doctor</span><strong>${escapeHTML(apt.doctorName)}</strong></div>
              <div class="summary-row"><span>Date & Time</span><strong>${formatDate(apt.date)} at ${escapeHTML(apt.time)}</strong></div>
              <div class="summary-row"><span>Consultation Fee</span><strong>${formatCurrency(apt.fee)}</strong></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
              <a href="my-appointments.html" class="btn btn-primary">Go to My Appointments</a>
              <button type="button" class="btn btn-outline" id="bookAnotherBtn">Book Another Appointment</button>
            </div>
          </div>
        `;

        document.getElementById('bookAnotherBtn')?.addEventListener('click', () => {
          state.currentStep = 1;
          state.time = '';
          state.notes = '';
          state.confirmedAppointment = null;
          render();
        });
      }

      // Footer navigation visibility & button text
      if (wizardFooter) {
        wizardFooter.classList.toggle('hidden', state.currentStep === 7);
      }
      if (prevBtn) {
        prevBtn.disabled = state.currentStep === 1;
      }
      if (nextBtn) {
        nextBtn.textContent = state.currentStep === 6 ? 'Confirm Appointment' : 'Continue';
      }
    }

    function validateAndAdvance() {
      if (state.currentStep === 1) {
        if (!state.serviceId) {
          setStepError('Please select a medical service to continue.');
          return;
        }
      } else if (state.currentStep === 2) {
        if (!state.doctorId) {
          setStepError('Please choose a doctor for your consultation.');
          return;
        }
      } else if (state.currentStep === 3) {
        if (!state.date || state.date < todayISO) {
          setStepError('Please select today or a valid future date.');
          return;
        }
      } else if (state.currentStep === 4) {
        if (!state.time) {
          setStepError('Please pick an available time slot.');
          return;
        }
        if (window.MedCareStorage.isSlotBooked(state.doctorId, state.date, state.time)) {
          setStepError('Sorry, that slot was just booked. Please select another time.');
          renderStepContent();
          return;
        }
      } else if (state.currentStep === 5) {
        const ptName = document.getElementById('ptName');
        const ptEmail = document.getElementById('ptEmail');
        const ptPhone = document.getElementById('ptPhone');
        const ptAge = document.getElementById('ptAge');
        const ptGender = document.getElementById('ptGender');
        const ptNotes = document.getElementById('ptNotes');

        let ok = true;
        const checks = [
          [ptName, 'ptNameErr', ptName.value.trim().length >= 2, 'Please enter patient full name.'],
          [ptEmail, 'ptEmailErr', window.MedCareUI.isValidEmail(ptEmail.value), 'Please enter a valid email address.'],
          [ptPhone, 'ptPhoneErr', window.MedCareUI.isValidPhone(ptPhone.value), 'Please enter a valid phone number.'],
          [ptAge, 'ptAgeErr', Number(ptAge.value) >= 1 && Number(ptAge.value) <= 120, 'Enter a valid age (1–120).'],
          [ptGender, 'ptGenderErr', ptGender.value !== '', 'Please select a gender.']
        ];

        checks.forEach(([el, errId, valid, msg]) => {
          const errEl = document.getElementById(errId);
          if (!valid) {
            el.classList.add('is-invalid');
            if (errEl) errEl.textContent = msg;
            ok = false;
          } else {
            el.classList.remove('is-invalid');
            if (errEl) errEl.textContent = '';
          }
        });

        if (!ok) {
          setStepError('Please fix the highlighted patient information fields.');
          return;
        }

        state.patientName = ptName.value.trim();
        state.patientEmail = ptEmail.value.trim();
        state.patientPhone = ptPhone.value.trim();
        state.patientAge = Number(ptAge.value);
        state.patientGender = ptGender.value;
        state.notes = ptNotes.value.trim();
      } else if (state.currentStep === 6) {
        const service = window.MedCareStorage.getServiceById(state.serviceId);
        const doctor = window.MedCareStorage.getDoctorById(state.doctorId);

        const result = window.MedCareStorage.createAppointment({
          userId: currentUser.id,
          patientName: state.patientName,
          patientEmail: state.patientEmail,
          patientPhone: state.patientPhone,
          patientAge: state.patientAge,
          patientGender: state.patientGender,
          notes: state.notes,
          serviceId: service.id,
          serviceName: service.name,
          doctorId: doctor.id,
          doctorName: doctor.name,
          fee: doctor.fee,
          date: state.date,
          time: state.time
        });

        if (!result.ok) {
          setStepError(result.error);
          return;
        }

        state.confirmedAppointment = result.appointment;
        window.MedCareUI.showToast(`Appointment ${result.appointment.id} confirmed!`, 'success');
      }

      state.currentStep += 1;
      render();
    }

    function render() {
      renderStepper();
      renderStepContent();
      updateSummarySidebar();
    }

    prevBtn?.addEventListener('click', () => {
      if (state.currentStep > 1 && state.currentStep < 7) {
        state.currentStep -= 1;
        render();
      }
    });

    nextBtn?.addEventListener('click', validateAndAdvance);

    render();
  }

  document.addEventListener('DOMContentLoaded', initBookingWizard);
})(window, document);
