/**
 * MedCare+ Main Shared UI & Page Controllers (js/main.js)
 * Handles navigation, mobile menu, modals, toast notifications,
 * homepage sections, services listing, about team, and contact form.
 */

(function (window, document) {
  'use strict';

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoDate) {
    if (!isoDate) return '—';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    });
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return `$${num.toFixed(0)}`;
  }

  function getInitials(name) {
    const parts = String(name || 'User').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  /**
   * Displays a non-blocking toast notification.
   */
  function showToast(message, type = 'info', duration = 3800) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span>${escapeHTML(message)}</span>
      <button type="button" aria-label="Close notification" style="font-weight:700;color:#64748b;">&times;</button>
    `;

    const closeBtn = toast.querySelector('button');
    closeBtn.addEventListener('click', () => toast.remove());
    container.appendChild(toast);

    window.setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, duration);
  }

  /**
   * Modal open/close helpers.
   */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('open');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.style.overflow = '';
    }
  }

  /**
   * Reusable Confirmation Modal (used for cancelling appointments, etc.).
   */
  function showConfirmModal({ title, message, confirmText = 'Confirm', confirmClass = 'btn-danger', onConfirm }) {
    let modal = document.getElementById('globalConfirmModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'globalConfirmModal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle">
          <div class="modal-header">
            <h3 id="confirmModalTitle">Confirm Action</h3>
            <button type="button" class="modal-close" data-close-modal="globalConfirmModal" aria-label="Close">&times;</button>
          </div>
          <div class="modal-body">
            <p id="confirmModalMessage" style="color:var(--text-secondary);"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" data-close-modal="globalConfirmModal">Keep It</button>
            <button type="button" id="confirmModalActionBtn" class="btn btn-danger">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    modal.querySelector('#confirmModalTitle').textContent = title;
    modal.querySelector('#confirmModalMessage').textContent = message;

    const actionBtn = modal.querySelector('#confirmModalActionBtn');
    actionBtn.textContent = confirmText;
    actionBtn.className = `btn ${confirmClass}`;

    const freshBtn = actionBtn.cloneNode(true);
    actionBtn.parentNode.replaceChild(freshBtn, actionBtn);
    freshBtn.addEventListener('click', () => {
      closeModal('globalConfirmModal');
      if (typeof onConfirm === 'function') onConfirm();
    });

    openModal('globalConfirmModal');
  }

  /**
   * Updates navbar links and auth state across all pages.
   */
  function syncNavbarAuth() {
    const user = window.MedCareStorage.getCurrentUser();
    const navActions = document.getElementById('navActions');
    const mobileActions = document.getElementById('mobileNavActions');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // Highlight active nav link
    document.querySelectorAll('.nav-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (href === currentPage) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (user) {
      const initials = getInitials(user.fullName);
      const firstName = escapeHTML(user.fullName.split(' ')[0]);

      if (navActions) {
        navActions.innerHTML = `
          <a href="my-appointments.html" class="nav-user-pill" title="My Appointments & Profile">
            <span class="user-avatar-dot">${initials}</span>
            <span>${firstName}</span>
          </a>
          <button type="button" class="btn btn-outline btn-sm" data-logout-btn>Logout</button>
          <a href="booking.html" class="btn btn-primary btn-sm">Book Appointment</a>
        `;
      }

      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="my-appointments.html" class="btn btn-secondary">My Appointments (${firstName})</a>
          <a href="booking.html" class="btn btn-primary">Book Appointment</a>
          <button type="button" class="btn btn-outline" data-logout-btn>Logout</button>
        `;
      }
    } else {
      if (navActions) {
        navActions.innerHTML = `
          <a href="login.html" class="btn btn-outline btn-sm">Login</a>
          <a href="register.html" class="btn btn-secondary btn-sm">Register</a>
          <a href="booking.html" class="btn btn-primary btn-sm">Book Appointment</a>
        `;
      }

      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="login.html" class="btn btn-outline">Login</a>
          <a href="register.html" class="btn btn-secondary">Register</a>
          <a href="booking.html" class="btn btn-primary">Book Appointment</a>
        `;
      }
    }

    document.querySelectorAll('[data-logout-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.MedCareStorage.clearSession();
        showToast('You have been logged out.', 'info');
        syncNavbarAuth();
        window.setTimeout(() => {
          if (currentPage === 'my-appointments.html' || currentPage === 'booking.html') {
            window.location.reload();
          }
        }, 400);
      });
    });
  }

  /**
   * Initializes mobile hamburger drawer and modal close delegates.
   */
  function initGlobalInteractions() {
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
      });

      navMenu.addEventListener('click', (e) => {
        if (e.target.matches('a')) {
          navMenu.classList.remove('open');
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    document.addEventListener('click', (e) => {
      const closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        closeModal(closeTarget.getAttribute('data-close-modal'));
        return;
      }
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.classList.remove('open');
        if (!document.querySelector('.modal-backdrop.open')) {
          document.body.style.overflow = '';
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
        document.body.style.overflow = '';
        if (navMenu && navMenu.classList.contains('open')) {
          navMenu.classList.remove('open');
          if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  /**
   * Renders a service card HTML string.
   */
  function createServiceCardHTML(service, showImage = true) {
    return `
      <article class="service-card">
        ${
          showImage
            ? `<div class="service-card-media">
                 <img src="${escapeHTML(service.image)}" alt="${escapeHTML(service.name)}">
                 <span class="service-card-category">${escapeHTML(service.category)}</span>
               </div>`
            : `<div class="service-icon-box">
                 <img src="${escapeHTML(service.icon)}" alt="">
               </div>`
        }
        ${!showImage ? `<span class="badge badge-primary" style="align-self:flex-start;margin-bottom:10px;">${escapeHTML(service.category)}</span>` : ''}
        <h3>${escapeHTML(service.name)}</h3>
        <p>${escapeHTML(service.description)}</p>
        <div class="service-meta">
          <span>Duration: <strong>${escapeHTML(service.duration)}</strong></span>
          <span class="service-fee">${formatCurrency(service.fee)}</span>
        </div>
        <a href="booking.html?service=${encodeURIComponent(service.id)}" class="btn btn-primary">Book Appointment</a>
      </article>
    `;
  }

  /**
   * Initializes Homepage (index.html) dynamic sections.
   */
  function initHomepage() {
    const quickSearchForm = document.getElementById('heroSearchForm');
    if (quickSearchForm) {
      const serviceSelect = document.getElementById('heroServiceSelect');
      const dateInput = document.getElementById('heroDateInput');
      const services = window.MedCareStorage.getServices();

      if (serviceSelect) {
        services.forEach((srv) => {
          const opt = document.createElement('option');
          opt.value = srv.id;
          opt.textContent = `${srv.name} (${formatCurrency(srv.fee)})`;
          serviceSelect.appendChild(opt);
        });
      }

      if (dateInput) {
        const today = window.MedCareStorage.getRelativeDateISO(0);
        dateInput.min = today;
        dateInput.value = window.MedCareStorage.getRelativeDateISO(1);
      }

      quickSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedService = serviceSelect ? serviceSelect.value : '';
        const selectedDate = dateInput ? dateInput.value : '';
        const keyword = (document.getElementById('heroKeywordInput')?.value || '').trim();

        if (keyword && !selectedService) {
          window.location.href = `doctors.html?q=${encodeURIComponent(keyword)}`;
          return;
        }

        const params = new URLSearchParams();
        if (selectedService) params.set('service', selectedService);
        if (selectedDate) params.set('date', selectedDate);
        window.location.href = `booking.html?${params.toString()}`;
      });
    }

    // Live Platform Statistics
    const stats = window.MedCareStorage.getPlatformStats();
    const statEls = {
      statDoctors: `${stats.totalDoctors}+`,
      statServices: `${stats.availableServices}+`,
      statPatients: stats.happyPatients.toLocaleString(),
      statAppointments: stats.successfulAppointments.toLocaleString()
    };
    Object.entries(statEls).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });

    // Popular Services (6 items)
    const popularContainer = document.getElementById('popularServicesGrid');
    if (popularContainer) {
      const popular = window.MedCareStorage.getServices().filter((s) => s.popular).slice(0, 6);
      popularContainer.innerHTML = popular.map((s) => createServiceCardHTML(s, false)).join('');
    }

    // Featured Doctors (3 items)
    const featuredContainer = document.getElementById('featuredDoctorsGrid');
    if (featuredContainer && window.MedCareDoctors) {
      const featured = window.MedCareStorage.getDoctors().filter((d) => d.featured).slice(0, 3);
      featuredContainer.innerHTML = featured.map((d) => window.MedCareDoctors.createDoctorCardHTML(d)).join('');
    }
  }

  /**
   * Initializes Services Page (services.html).
   */
  function initServicesPage() {
    const grid = document.getElementById('servicesCatalogGrid');
    if (!grid) return;

    const searchInput = document.getElementById('serviceSearchInput');
    const filterContainer = document.getElementById('serviceCategoryFilters');
    const countLabel = document.getElementById('servicesResultCount');
    const services = window.MedCareStorage.getServices();

    const categories = ['All', ...new Set(services.map((s) => s.category))];
    let activeCategory = 'All';

    if (filterContainer) {
      filterContainer.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="filter-pill ${cat === 'All' ? 'active' : ''}" data-category="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`
        )
        .join('');

      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-pill');
        if (!btn) return;
        activeCategory = btn.getAttribute('data-category');
        filterContainer.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        renderServices();
      });
    }

    function renderServices() {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const filtered = services.filter((srv) => {
        const matchesCat = activeCategory === 'All' || srv.category === activeCategory;
        const matchesQuery =
          !query ||
          srv.name.toLowerCase().includes(query) ||
          srv.category.toLowerCase().includes(query) ||
          srv.description.toLowerCase().includes(query);
        return matchesCat && matchesQuery;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${services.length} services`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1 / -1;">
            <h3>No matching services found</h3>
            <p>Try clearing your search term or selecting "All" categories.</p>
            <button type="button" class="btn btn-primary" id="resetServicesFilterBtn">Reset Filters</button>
          </div>
        `;
        const resetBtn = document.getElementById('resetServicesFilterBtn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            activeCategory = 'All';
            filterContainer?.querySelectorAll('.filter-pill').forEach((p, idx) => p.classList.toggle('active', idx === 0));
            renderServices();
          });
        }
        return;
      }

      grid.innerHTML = filtered.map((srv) => createServiceCardHTML(srv, true)).join('');
    }

    if (searchInput) {
      searchInput.addEventListener('input', renderServices);
    }

    renderServices();
  }

  /**
   * Initializes About Page dynamic team & metrics.
   */
  function initAboutPage() {
    const teamGrid = document.getElementById('aboutTeamGrid');
    if (teamGrid && window.MedCareDoctors) {
      const doctors = window.MedCareStorage.getDoctors().slice(0, 3);
      teamGrid.innerHTML = doctors.map((d) => window.MedCareDoctors.createDoctorCardHTML(d)).join('');
    }
  }

  /**
   * Initializes Contact Page form validation and LocalStorage persistence.
   */
  function initContactPage() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const statusBanner = document.getElementById('contactFormAlert');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const nameInput = document.getElementById('contactName');
      const emailInput = document.getElementById('contactEmail');
      const subjectInput = document.getElementById('contactSubject');
      const messageInput = document.getElementById('contactMessage');

      const fields = [
        { input: nameInput, errId: 'contactNameErr', check: (v) => v.trim().length >= 2, msg: 'Please enter your full name.' },
        { input: emailInput, errId: 'contactEmailErr', check: (v) => isValidEmail(v), msg: 'Please enter a valid email address.' },
        { input: subjectInput, errId: 'contactSubjectErr', check: (v) => v.trim().length >= 3, msg: 'Please enter a subject (min 3 characters).' },
        { input: messageInput, errId: 'contactMessageErr', check: (v) => v.trim().length >= 10, msg: 'Please enter a message of at least 10 characters.' }
      ];

      fields.forEach(({ input, errId, check, msg }) => {
        const errEl = document.getElementById(errId);
        if (!check(input.value)) {
          input.classList.add('is-invalid');
          if (errEl) errEl.textContent = msg;
          isValid = false;
        } else {
          input.classList.remove('is-invalid');
          if (errEl) errEl.textContent = '';
        }
      });

      if (!isValid) return;

      const saved = window.MedCareStorage.saveContactMessage({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim()
      });

      form.reset();
      if (statusBanner) {
        statusBanner.className = 'auth-alert auth-alert-success';
        statusBanner.textContent = `Thank you! Your inquiry (${saved.id}) has been received. Our patient support team will reply within 24 hours.`;
        statusBanner.classList.remove('hidden');
      }
      showToast('Message sent successfully!', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.MedCareStorage.init();
    syncNavbarAuth();
    initGlobalInteractions();
    initHomepage();
    initServicesPage();
    initAboutPage();
    initContactPage();
  });

  window.MedCareUI = {
    escapeHTML,
    formatDate,
    formatCurrency,
    getInitials,
    isValidEmail,
    isValidPhone,
    showToast,
    openModal,
    closeModal,
    showConfirmModal,
    syncNavbarAuth
  };
})(window, document);
