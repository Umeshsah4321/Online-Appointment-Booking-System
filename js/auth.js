/**
 * MedCare+ Frontend Demo Authentication (js/auth.js)
 * Handles login, registration, validation, password toggles, and forgot-password demo helper.
 * Note: Frontend-only demonstration authentication stored in LocalStorage.
 */

(function (window, document) {
  'use strict';

  function bindPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.textContent = isHidden ? 'Hide' : 'Show';
      });
    });
  }

  function showAlert(el, message, isSuccess = false) {
    if (!el) return;
    el.className = `auth-alert ${isSuccess ? 'auth-alert-success' : 'auth-alert-error'}`;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function setFieldError(input, errId, message) {
    const errEl = document.getElementById(errId);
    if (message) {
      input.classList.add('is-invalid');
      if (errEl) errEl.textContent = message;
      return false;
    }
    input.classList.remove('is-invalid');
    if (errEl) errEl.textContent = '';
    return true;
  }

  function getRedirectTarget(defaultTarget) {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');
    if (redirect && /^[a-zA-Z0-9_-]+\.html(\?.*)?$/.test(redirect)) {
      return redirect;
    }
    return defaultTarget;
  }

  function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const alertEl = document.getElementById('loginAlert');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const rememberCheck = document.getElementById('rememberMe');
    const fillDemoBtn = document.getElementById('fillDemoAccountBtn');
    const forgotLink = document.getElementById('forgotPasswordLink');

    // Pre-fill demo account button
    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        emailInput.value = 'demo@medcare.com';
        passwordInput.value = 'Demo@123';
        setFieldError(emailInput, 'loginEmailErr', '');
        setFieldError(passwordInput, 'loginPasswordErr', '');
        window.MedCareUI.showToast('Demo credentials filled. Click Sign In to continue.', 'info');
      });
    }

    // Forgot password modal
    if (forgotLink) {
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.MedCareUI.openModal('forgotPasswordModal');
      });
    }

    const forgotForm = document.getElementById('forgotPasswordForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const resetEmail = document.getElementById('resetEmailInput').value.trim();
        const resetMsg = document.getElementById('forgotResetAlert');

        if (!window.MedCareUI.isValidEmail(resetEmail)) {
          showAlert(resetMsg, 'Please enter a valid email address.', false);
          return;
        }

        const user = window.MedCareStorage.findUserByEmail(resetEmail);
        if (!user) {
          showAlert(resetMsg, 'No demo account found with that email address.', false);
          return;
        }

        showAlert(
          resetMsg,
          `Demo Account Hint: Your registered password is "${user.password}". (Frontend demo only)`,
          true
        );
      });
    }

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (alertEl) alertEl.classList.add('hidden');

      const emailValid = setFieldError(
        emailInput,
        'loginEmailErr',
        window.MedCareUI.isValidEmail(emailInput.value) ? '' : 'Please enter a valid email address.'
      );
      const passValid = setFieldError(
        passwordInput,
        'loginPasswordErr',
        passwordInput.value.length >= 6 ? '' : 'Password must be at least 6 characters.'
      );

      if (!emailValid || !passValid) return;

      const user = window.MedCareStorage.findUserByEmail(emailInput.value);
      if (!user || user.password !== passwordInput.value) {
        showAlert(alertEl, 'Invalid email or password. You can use the demo account (demo@medcare.com / Demo@123) or register a new account.', false);
        return;
      }

      window.MedCareStorage.setSession(user, rememberCheck?.checked ?? true);
      showAlert(alertEl, `Welcome back, ${user.fullName}! Redirecting to your dashboard...`, true);
      window.MedCareUI.showToast(`Signed in as ${user.fullName}`, 'success');

      const destination = getRedirectTarget('my-appointments.html');
      window.setTimeout(() => {
        window.location.href = destination;
      }, 850);
    });
  }

  function initRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    const alertEl = document.getElementById('registerAlert');
    const nameInput = document.getElementById('regFullName');
    const emailInput = document.getElementById('regEmail');
    const phoneInput = document.getElementById('regPhone');
    const passInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regConfirmPassword');

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (alertEl) alertEl.classList.add('hidden');

      const v1 = setFieldError(
        nameInput,
        'regFullNameErr',
        nameInput.value.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'
      );
      const v2 = setFieldError(
        emailInput,
        'regEmailErr',
        window.MedCareUI.isValidEmail(emailInput.value) ? '' : 'Please enter a valid email address.'
      );
      const v3 = setFieldError(
        phoneInput,
        'regPhoneErr',
        window.MedCareUI.isValidPhone(phoneInput.value) ? '' : 'Please enter a valid phone number (7–15 digits).'
      );
      const v4 = setFieldError(
        passInput,
        'regPasswordErr',
        passInput.value.length >= 6 ? '' : 'Password must be at least 6 characters.'
      );
      const v5 = setFieldError(
        confirmInput,
        'regConfirmPasswordErr',
        confirmInput.value === passInput.value && confirmInput.value.length > 0
          ? ''
          : 'Passwords do not match.'
      );

      if (!v1 || !v2 || !v3 || !v4 || !v5) return;

      const result = window.MedCareStorage.createUser({
        fullName: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        password: passInput.value
      });

      if (!result.ok) {
        showAlert(alertEl, result.error, false);
        return;
      }

      window.MedCareStorage.setSession(result.user, true);
      showAlert(alertEl, 'Demo account created successfully! Redirecting...', true);
      window.MedCareUI.showToast('Account created and signed in!', 'success');

      const destination = getRedirectTarget('booking.html');
      window.setTimeout(() => {
        window.location.href = destination;
      }, 900);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindPasswordToggles();
    initLoginPage();
    initRegisterPage();
  });
})(window, document);
