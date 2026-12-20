function setupPasswordToggle() {
  const toggleBtn = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('password');
  if (!toggleBtn || !passwordInput) {
    return;
  }

  toggleBtn.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    toggleBtn.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
  });
}

function setupDemoAccountButtons(form) {
  const buttons = document.querySelectorAll('.demo-account-btn');
  if (!buttons.length || !form) {
    return;
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const emailInput = form.querySelector('#email');
      const passwordInput = form.querySelector('#password');
      if (emailInput) {
        emailInput.value = btn.dataset.email || '';
      }
      if (passwordInput) {
        passwordInput.value = btn.dataset.password || '';
      }
      clearFormErrors(form);
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.focus();
      }
    });
  });
}

function initLoginPage(loginForm) {
  const alertEl = document.getElementById('auth-alert');
  const submitBtn = document.getElementById('login-submit-btn');

  const notice = consumeAuthNotice();
  if (notice && notice.message) {
    showAlert(alertEl, notice.message, notice.type || 'warning');
  }

  setupDemoAccountButtons(loginForm);

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(loginForm);
    hideAlert(alertEl);

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;

    setButtonLoading(submitBtn, true, 'Memproses masuk...');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await parseJsonSafely(response);

      if (!response.ok) {
        if (response.status === 422 && result && result.errors) {
          applyValidationErrors(loginForm, result.errors);
          showAlert(alertEl, result.message || 'Periksa kembali data login yang Anda masukkan.', 'error');
        } else {
          showAlert(alertEl, (result && result.message) || 'Email atau password salah.', 'error');
        }
        return;
      }

      if (!result || !result.access_token || !result.user) {
        showAlert(alertEl, 'Respons server tidak valid. Pastikan backend FlipPlay berjalan dengan benar.', 'error');
        return;
      }

      setAuthSession(result.access_token, result.user);
      window.location.href = './index.html';
    } catch (error) {
      showAlert(
        alertEl,
        'Tidak dapat terhubung ke server FlipPlay. Pastikan backend berjalan di http://127.0.0.1:8000.',
        'error'
      );
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}

function initRegisterPage(registerForm) {
  const alertEl = document.getElementById('auth-alert');
  const submitBtn = document.getElementById('register-submit-btn');

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(registerForm);
    hideAlert(alertEl);

    const name = registerForm.name.value.trim();
    const email = registerForm.email.value.trim();
    const password = registerForm.password.value;

    setButtonLoading(submitBtn, true, 'Mendaftarkan akun...');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const result = await parseJsonSafely(response);

      if (!response.ok) {
        if (response.status === 422 && result && result.errors) {
          applyValidationErrors(registerForm, result.errors);
          showAlert(alertEl, result.message || 'Mohon periksa kembali isian formulir pendaftaran.', 'error');
        } else {
          showAlert(alertEl, (result && result.message) || 'Registrasi gagal diproses.', 'error');
        }
        return;
      }

      saveAuthNotice('Registrasi berhasil! Silakan masuk menggunakan akun baru Anda.', 'success');
      showAlert(alertEl, 'Registrasi berhasil! Mengalihkan ke halaman masuk...', 'success');
      window.setTimeout(() => {
        window.location.href = './login.html';
      }, 900);
    } catch (error) {
      showAlert(
        alertEl,
        'Tidak dapat terhubung ke server FlipPlay. Pastikan backend berjalan di http://127.0.0.1:8000.',
        'error'
      );
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupPasswordToggle();

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    initLoginPage(loginForm);
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    initRegisterPage(registerForm);
  }
});
