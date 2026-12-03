/**
 * MedCare+ Doctors Directory & Profile Modal (js/doctors.js)
 * Renders doctor cards, handles search & specialization filtering, and displays full doctor profiles.
 */

(function (window, document) {
  'use strict';

  function getAvailabilityBadgeClass(status) {
    if (status === 'Available Today') return 'badge-success';
    if (status === 'Available Tomorrow') return 'badge-info';
    return 'badge-warning';
  }

  function createDoctorCardHTML(doctor) {
    const { escapeHTML, formatCurrency } = window.MedCareUI;
    const badgeClass = getAvailabilityBadgeClass(doctor.availabilityStatus);

    return `
      <article class="doctor-card">
        <div class="doctor-image-wrap">
          <img src="${escapeHTML(doctor.image)}" alt="${escapeHTML(doctor.name)}">
          <span class="doctor-availability-pill badge ${badgeClass}">${escapeHTML(doctor.availabilityStatus)}</span>
        </div>
        <div class="doctor-card-body">
          <span class="doctor-spec">${escapeHTML(doctor.specialization)}</span>
          <h3 class="doctor-name">${escapeHTML(doctor.name)}</h3>
          <div class="doctor-stats-row">
            <span>${doctor.experienceYears} yrs experience</span>
            <span class="rating-chip" aria-label="Rated ${doctor.rating} out of 5">
              &#9733; ${doctor.rating.toFixed(1)} (${doctor.reviewCount})
            </span>
          </div>
          <div class="doctor-meta-list">
            <div><strong>Fee:</strong> ${formatCurrency(doctor.fee)} / visit</div>
            <div><strong>Clinic:</strong> ${escapeHTML(doctor.location)}</div>
          </div>
          <div class="doctor-card-actions">
            <button type="button" class="btn btn-outline btn-sm" data-view-doctor="${escapeHTML(doctor.id)}">View Profile</button>
            <a href="booking.html?doctor=${encodeURIComponent(doctor.id)}" class="btn btn-primary btn-sm">Book Now</a>
          </div>
        </div>
      </article>
    `;
  }

  function ensureProfileModal() {
    let modal = document.getElementById('doctorProfileModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'doctorProfileModal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="docModalTitle">
          <div class="modal-header">
            <h3 id="docModalTitle">Doctor Profile</h3>
            <button type="button" class="modal-close" data-close-modal="doctorProfileModal" aria-label="Close">&times;</button>
          </div>
          <div class="modal-body" id="docModalBody"></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" data-close-modal="doctorProfileModal">Close</button>
            <a href="booking.html" id="docModalBookBtn" class="btn btn-primary">Book Appointment</a>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function openProfileModal(doctorId) {
    const doctor = window.MedCareStorage.getDoctorById(doctorId);
    if (!doctor) return;

    const modal = ensureProfileModal();
    const { escapeHTML, formatCurrency } = window.MedCareUI;
    const services = (doctor.serviceIds || [])
      .map((id) => window.MedCareStorage.getServiceById(id))
      .filter(Boolean);

    const body = modal.querySelector('#docModalBody');
    const bookBtn = modal.querySelector('#docModalBookBtn');
    const badgeClass = getAvailabilityBadgeClass(doctor.availabilityStatus);

    body.innerHTML = `
      <div style="display:flex;gap:18px;align-items:center;margin-bottom:20px;flex-wrap:wrap;">
        <img src="${escapeHTML(doctor.image)}" alt="${escapeHTML(doctor.name)}"
             style="width:92px;height:92px;border-radius:14px;object-fit:cover;object-position:center 15%;border:2px solid var(--border);">
        <div>
          <span class="badge ${badgeClass}" style="margin-bottom:6px;">${escapeHTML(doctor.availabilityStatus)}</span>
          <h4 style="font-size:1.25rem;font-weight:800;">${escapeHTML(doctor.name)}</h4>
          <p style="color:var(--primary);font-weight:700;font-size:0.92rem;">${escapeHTML(doctor.specialization)}</p>
          <p style="color:var(--text-muted);font-size:0.86rem;">${escapeHTML(doctor.qualifications)}</p>
        </div>
      </div>

      <p style="color:var(--text-secondary);margin-bottom:18px;line-height:1.65;">${escapeHTML(doctor.bio)}</p>

      <div class="appointment-meta-grid" style="background:var(--bg-page);padding:16px;border-radius:12px;border:1px solid var(--border);margin-bottom:18px;">
        <div><strong>Experience:</strong> ${doctor.experienceYears} years</div>
        <div><strong>Rating:</strong> &#9733; ${doctor.rating.toFixed(1)} (${doctor.reviewCount} reviews)</div>
        <div><strong>Consultation Fee:</strong> ${formatCurrency(doctor.fee)}</div>
        <div><strong>Languages:</strong> ${escapeHTML((doctor.languages || []).join(', '))}</div>
        <div style="grid-column:1 / -1;"><strong>Location:</strong> ${escapeHTML(doctor.location)}</div>
      </div>

      <div>
        <strong style="display:block;margin-bottom:8px;font-size:0.9rem;">Services Provided:</strong>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${services.map((s) => `<span class="badge badge-primary">${escapeHTML(s.name)}</span>`).join('')}
        </div>
      </div>
    `;

    bookBtn.href = `booking.html?doctor=${encodeURIComponent(doctor.id)}`;
    window.MedCareUI.openModal('doctorProfileModal');
  }

  function initDoctorsDirectory() {
    const grid = document.getElementById('doctorsCatalogGrid');
    if (!grid) return;

    const searchInput = document.getElementById('doctorSearchInput');
    const specSelect = document.getElementById('doctorSpecFilter');
    const availSelect = document.getElementById('doctorAvailabilityFilter');
    const countLabel = document.getElementById('doctorsResultCount');
    const doctors = window.MedCareStorage.getDoctors();

    // Populate specialization dropdown
    if (specSelect) {
      const specs = [...new Set(doctors.map((d) => d.specialization))];
      specs.forEach((spec) => {
        const opt = document.createElement('option');
        opt.value = spec;
        opt.textContent = spec;
        specSelect.appendChild(opt);
      });
    }

    // Apply URL ?q= parameter if coming from homepage quick search
    const params = new URLSearchParams(window.location.search);
    if (params.get('q') && searchInput) {
      searchInput.value = params.get('q');
    }

    function renderDoctors() {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const spec = specSelect ? specSelect.value : 'All';
      const avail = availSelect ? availSelect.value : 'All';

      const filtered = doctors.filter((doc) => {
        const matchesQuery =
          !query ||
          doc.name.toLowerCase().includes(query) ||
          doc.specialization.toLowerCase().includes(query) ||
          doc.qualifications.toLowerCase().includes(query) ||
          doc.bio.toLowerCase().includes(query);
        const matchesSpec = spec === 'All' || doc.specialization === spec;
        const matchesAvail = avail === 'All' || doc.availabilityStatus === avail;
        return matchesQuery && matchesSpec && matchesAvail;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${doctors.length} specialists`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1 / -1;">
            <h3>No doctors match your search criteria</h3>
            <p>Try adjusting your specialization filter or search keywords.</p>
            <button type="button" class="btn btn-primary" id="resetDoctorsFilterBtn">Show All Doctors</button>
          </div>
        `;
        document.getElementById('resetDoctorsFilterBtn')?.addEventListener('click', () => {
          if (searchInput) searchInput.value = '';
          if (specSelect) specSelect.value = 'All';
          if (availSelect) availSelect.value = 'All';
          renderDoctors();
        });
        return;
      }

      grid.innerHTML = filtered.map((d) => createDoctorCardHTML(d)).join('');
    }

    searchInput?.addEventListener('input', renderDoctors);
    specSelect?.addEventListener('change', renderDoctors);
    availSelect?.addEventListener('change', renderDoctors);

    renderDoctors();
  }

  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view-doctor]');
    if (viewBtn) {
      openProfileModal(viewBtn.getAttribute('data-view-doctor'));
    }
  });

  document.addEventListener('DOMContentLoaded', initDoctorsDirectory);

  window.MedCareDoctors = {
    createDoctorCardHTML,
    openProfileModal
  };
})(window, document);
