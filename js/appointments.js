/**
 * MedCare+ My Appointments Dashboard & Profile Management (js/appointments.js)
 * Manages viewing, searching, filtering, rescheduling, cancelling appointments, and updating user profile.
 */

(function (window, document) {
  'use strict';

  function getStatusBadgeClass(status) {
    if (status === 'Upcoming') return 'badge-info';
    if (status === 'Completed') return 'badge-success';
    return 'badge-danger';
  }

  function initAppointmentsDashboard() {
    const dashboardRoot = document.getElementById('appointmentsDashboardRoot');
    if (!dashboardRoot) return;

    const currentUser = window.MedCareStorage.getCurrentUser();
    const authPrompt = document.getElementById('dashboardAuthPrompt');
    const dashboardContent = document.getElementById('dashboardContent');

    if (!currentUser) {
      authPrompt?.classList.remove('hidden');
      dashboardContent?.classList.add('hidden');
      return;
    }

    authPrompt?.classList.add('hidden');
    dashboardContent?.classList.remove('hidden');

    const searchInput = document.getElementById('aptSearchInput');
    const statusPills = document.getElementById('aptStatusFilters');
    const listContainer = document.getElementById('appointmentsList');
    let activeStatus = 'All';

    // Tab switching (Appointments vs Personal Profile)
    const tabButtons = document.querySelectorAll('.dashboard-tab-btn');
    const tabPanels = document.querySelectorAll('.dashboard-tab-panel');
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        tabButtons.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('hidden', p.id !== target));
      });
    });

    function updateKPIs(appointments) {
      const total = appointments.length;
      const upcoming = appointments.filter((a) => a.status === 'Upcoming').length;
      const completed = appointments.filter((a) => a.status === 'Completed').length;
      const cancelled = appointments.filter((a) => a.status === 'Cancelled').length;

      document.getElementById('kpiTotal').textContent = total;
      document.getElementById('kpiUpcoming').textContent = upcoming;
      document.getElementById('kpiCompleted').textContent = completed;
      document.getElementById('kpiCancelled').textContent = cancelled;
    }

    function renderAppointments() {
      const { escapeHTML, formatDate, formatCurrency } = window.MedCareUI;
      const allAppointments = window.MedCareStorage.getAppointmentsForUser(currentUser.id);
      updateKPIs(allAppointments);

      const query = (searchInput?.value || '').trim().toLowerCase();
      const filtered = allAppointments.filter((apt) => {
        const matchesStatus = activeStatus === 'All' || apt.status === activeStatus;
        const matchesQuery =
          !query ||
          apt.id.toLowerCase().includes(query) ||
          apt.doctorName.toLowerCase().includes(query) ||
          apt.serviceName.toLowerCase().includes(query) ||
          apt.patientName.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      });

      if (filtered.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state">
            <h3>No appointments found</h3>
            <p>${allAppointments.length === 0 ? "You haven't booked any appointments yet." : 'No appointments match your current search or status filter.'}</p>
            <a href="booking.html" class="btn btn-primary">Book New Appointment</a>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = filtered
        .map((apt) => {
          const badgeCls = getStatusBadgeClass(apt.status);
          const isUpcoming = apt.status === 'Upcoming';
          return `
            <article class="appointment-card">
              <div>
                <span class="appointment-id">${escapeHTML(apt.id)}</span>
                <span class="badge ${badgeCls}" style="margin-left:8px;">${escapeHTML(apt.status)}</span>
                <h3 style="font-size:1.15rem;font-weight:800;margin:4px 0 6px;">${escapeHTML(apt.serviceName)}</h3>
                <p style="color:var(--primary);font-weight:600;font-size:0.94rem;">${escapeHTML(apt.doctorName)}</p>
              </div>
              <div class="appointment-meta-grid">
                <div><strong>Patient:</strong> ${escapeHTML(apt.patientName)}</div>
                <div><strong>Fee:</strong> ${formatCurrency(apt.fee)}</div>
                <div><strong>Appt Date:</strong> ${formatDate(apt.date)}</div>
                <div><strong>Time:</strong> ${escapeHTML(apt.time)}</div>
                <div><strong>Booked On:</strong> ${formatDate(apt.bookingDate)}</div>
              </div>
              <div class="appointment-actions">
                <button type="button" class="btn btn-outline btn-sm" data-view-apt="${escapeHTML(apt.id)}">Details</button>
                ${
                  isUpcoming
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-reschedule-apt="${escapeHTML(apt.id)}">Reschedule</button>
                       <button type="button" class="btn btn-danger-soft btn-sm" data-cancel-apt="${escapeHTML(apt.id)}">Cancel</button>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('');
    }

    // Status filter clicks
    statusPills?.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      activeStatus = btn.getAttribute('data-status');
      statusPills.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      renderAppointments();
    });

    searchInput?.addEventListener('input', renderAppointments);

    // Appointment Details Modal
    function openDetailsModal(aptId) {
      const apt = window.MedCareStorage.getAppointmentById(aptId);
      if (!apt) return;
      const { escapeHTML, formatDate, formatCurrency } = window.MedCareUI;
      const body = document.getElementById('aptDetailsModalBody');
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <span class="appointment-id" style="margin:0;">${escapeHTML(apt.id)}</span>
          <span class="badge ${getStatusBadgeClass(apt.status)}">${escapeHTML(apt.status)}</span>
        </div>
        <div style="background:var(--bg-page);border:1px solid var(--border);border-radius:12px;padding:16px;">
          <div class="summary-row"><span>Service</span><strong>${escapeHTML(apt.serviceName)}</strong></div>
          <div class="summary-row"><span>Doctor</span><strong>${escapeHTML(apt.doctorName)}</strong></div>
          <div class="summary-row"><span>Appointment Date</span><strong>${formatDate(apt.date)}</strong></div>
          <div class="summary-row"><span>Appointment Time</span><strong>${escapeHTML(apt.time)}</strong></div>
          <div class="summary-row"><span>Booked On</span><strong>${formatDate(apt.bookingDate)}</strong></div>
          <div class="summary-row"><span>Consultation Fee</span><strong>${formatCurrency(apt.fee)}</strong></div>
          <div class="summary-row"><span>Patient Name</span><strong>${escapeHTML(apt.patientName)}</strong></div>
          <div class="summary-row"><span>Email</span><strong>${escapeHTML(apt.patientEmail)}</strong></div>
          <div class="summary-row"><span>Phone</span><strong>${escapeHTML(apt.patientPhone)}</strong></div>
          <div class="summary-row"><span>Notes</span><strong>${escapeHTML(apt.notes || 'None provided')}</strong></div>
        </div>
      `;
      window.MedCareUI.openModal('aptDetailsModal');
    }

    // Reschedule Modal
    let reschedulingAptId = null;
    let selectedRescheduleTime = '';

    function renderRescheduleSlots(apt, targetDate) {
      const slotsBox = document.getElementById('rescheduleSlotsGrid');
      const bookedSlots = window.MedCareStorage.getBookedSlots(apt.doctorId, targetDate, apt.id);
      slotsBox.innerHTML = window.MedCareStorage.STANDARD_TIME_SLOTS.map((slot) => {
        const isBooked = bookedSlots.includes(slot);
        const isSelected = selectedRescheduleTime === slot && !isBooked;
        return `
          <button type="button"
            class="slot-btn ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}"
            data-resched-slot="${window.MedCareUI.escapeHTML(slot)}"
            ${isBooked ? 'disabled' : ''}>
            ${window.MedCareUI.escapeHTML(slot)}${isBooked ? ' (Booked)' : ''}
          </button>
        `;
      }).join('');
    }

    function openRescheduleModal(aptId) {
      const apt = window.MedCareStorage.getAppointmentById(aptId);
      if (!apt) return;

      reschedulingAptId = apt.id;
      selectedRescheduleTime = apt.time;
      const todayISO = window.MedCareStorage.getRelativeDateISO(0);
      const dateInput = document.getElementById('rescheduleDateInput');
      document.getElementById('rescheduleDoctorInfo').textContent = `${apt.serviceName} with ${apt.doctorName}`;
      dateInput.min = todayISO;
      dateInput.value = apt.date >= todayISO ? apt.date : todayISO;
      document.getElementById('rescheduleError').textContent = '';

      renderRescheduleSlots(apt, dateInput.value);
      window.MedCareUI.openModal('rescheduleModal');
    }

    document.getElementById('rescheduleDateInput')?.addEventListener('change', (e) => {
      if (!reschedulingAptId) return;
      const apt = window.MedCareStorage.getAppointmentById(reschedulingAptId);
      selectedRescheduleTime = '';
      renderRescheduleSlots(apt, e.target.value);
    });

    document.getElementById('rescheduleSlotsGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-resched-slot]');
      if (!btn || !reschedulingAptId) return;
      selectedRescheduleTime = btn.getAttribute('data-resched-slot');
      const apt = window.MedCareStorage.getAppointmentById(reschedulingAptId);
      renderRescheduleSlots(apt, document.getElementById('rescheduleDateInput').value);
    });

    document.getElementById('rescheduleForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!reschedulingAptId) return;
      const newDate = document.getElementById('rescheduleDateInput').value;
      const todayISO = window.MedCareStorage.getRelativeDateISO(0);
      const errEl = document.getElementById('rescheduleError');

      if (!newDate || newDate < todayISO) {
        errEl.textContent = 'Please select today or a future date.';
        return;
      }
      if (!selectedRescheduleTime) {
        errEl.textContent = 'Please select an available time slot.';
        return;
      }

      const result = window.MedCareStorage.rescheduleAppointment(reschedulingAptId, newDate, selectedRescheduleTime);
      if (!result.ok) {
        errEl.textContent = result.error;
        return;
      }

      window.MedCareUI.closeModal('rescheduleModal');
      window.MedCareUI.showToast(`Appointment ${reschedulingAptId} rescheduled!`, 'success');
      renderAppointments();
    });

    // Delegate actions inside appointment cards
    listContainer.addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-view-apt]');
      if (viewBtn) {
        openDetailsModal(viewBtn.getAttribute('data-view-apt'));
        return;
      }

      const reschedBtn = e.target.closest('[data-reschedule-apt]');
      if (reschedBtn) {
        openRescheduleModal(reschedBtn.getAttribute('data-reschedule-apt'));
        return;
      }

      const cancelBtn = e.target.closest('[data-cancel-apt]');
      if (cancelBtn) {
        const aptId = cancelBtn.getAttribute('data-cancel-apt');
        window.MedCareUI.showConfirmModal({
          title: 'Cancel Appointment',
          message: `Are you sure you want to cancel appointment ${aptId}? This will release your reserved time slot.`,
          confirmText: 'Yes, Cancel Appointment',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            const res = window.MedCareStorage.cancelAppointment(aptId);
            if (res.ok) {
              window.MedCareUI.showToast(`Appointment ${aptId} has been cancelled.`, 'warning');
              renderAppointments();
            }
          }
        });
      }
    });

    // ---- Personal Profile Management ----
    function initProfileSection() {
      const profileForm = document.getElementById('profileForm');
      if (!profileForm) return;

      const user = window.MedCareStorage.getCurrentUser();
      if (!user) return;

      const syncProfileBanner = (u) => {
        document.getElementById('profileAvatarInitials').textContent = window.MedCareUI.getInitials(u.fullName);
        document.getElementById('profileDisplayName').textContent = u.fullName;
        document.getElementById('profileDisplayMeta').textContent = `${u.email} • Member since ${window.MedCareUI.formatDate(u.createdAt)}`;
      };

      syncProfileBanner(user);
      document.getElementById('profFullName').value = user.fullName || '';
      document.getElementById('profEmail').value = user.email || '';
      document.getElementById('profPhone').value = user.phone || '';
      document.getElementById('profAge').value = user.age || '';
      document.getElementById('profGender').value = user.gender || '';
      document.getElementById('profBloodGroup').value = user.bloodGroup || '';
      document.getElementById('profAddress').value = user.address || '';
      document.getElementById('profEmergency').value = user.emergencyContact || '';

      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = document.getElementById('profFullName');
        const emailEl = document.getElementById('profEmail');
        const phoneEl = document.getElementById('profPhone');
        const alertEl = document.getElementById('profileSaveAlert');

        let valid = true;
        if (nameEl.value.trim().length < 2) {
          nameEl.classList.add('is-invalid');
          valid = false;
        } else {
          nameEl.classList.remove('is-invalid');
        }
        if (!window.MedCareUI.isValidEmail(emailEl.value)) {
          emailEl.classList.add('is-invalid');
          valid = false;
        } else {
          emailEl.classList.remove('is-invalid');
        }
        if (!window.MedCareUI.isValidPhone(phoneEl.value)) {
          phoneEl.classList.add('is-invalid');
          valid = false;
        } else {
          phoneEl.classList.remove('is-invalid');
        }

        if (!valid) {
          alertEl.className = 'auth-alert auth-alert-error';
          alertEl.textContent = 'Please provide a valid name, email address, and phone number.';
          alertEl.classList.remove('hidden');
          return;
        }

        const result = window.MedCareStorage.updateUserProfile(user.id, {
          fullName: nameEl.value.trim(),
          email: emailEl.value.trim(),
          phone: phoneEl.value.trim(),
          age: document.getElementById('profAge').value.trim(),
          gender: document.getElementById('profGender').value,
          bloodGroup: document.getElementById('profBloodGroup').value,
          address: document.getElementById('profAddress').value.trim(),
          emergencyContact: document.getElementById('profEmergency').value.trim()
        });

        if (!result.ok) {
          alertEl.className = 'auth-alert auth-alert-error';
          alertEl.textContent = result.error;
          alertEl.classList.remove('hidden');
          return;
        }

        syncProfileBanner(result.user);
        window.MedCareUI.syncNavbarAuth();
        alertEl.className = 'auth-alert auth-alert-success';
        alertEl.textContent = 'Your personal profile has been updated and saved.';
        alertEl.classList.remove('hidden');
        window.MedCareUI.showToast('Profile saved successfully!', 'success');
      });
    }

    renderAppointments();
    initProfileSection();
  }

  document.addEventListener('DOMContentLoaded', initAppointmentsDashboard);
})(window, document);
