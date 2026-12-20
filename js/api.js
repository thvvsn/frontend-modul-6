const AUTH_NOTICE_KEY = 'authNotice';

function getToken() {
  return localStorage.getItem('token');
}

function getUserRole() {
  return localStorage.getItem('userRole');
}

function getStoredUser() {
  const raw = localStorage.getItem('user');
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function setAuthSession(token, user) {
  localStorage.setItem('token', token);
  if (user && user.role) {
    localStorage.setItem('userRole', user.role);
  }
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  }
}

function clearAuthSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('user');
}

function saveAuthNotice(message, type = 'warning') {
  localStorage.setItem(AUTH_NOTICE_KEY, JSON.stringify({ message, type }));
}

function consumeAuthNotice() {
  const raw = localStorage.getItem(AUTH_NOTICE_KEY);
  if (!raw) {
    return null;
  }
  localStorage.removeItem(AUTH_NOTICE_KEY);
  try {
    return JSON.parse(raw);
  } catch (error) {
    return { message: raw, type: 'warning' };
  }
}

function handleExpiredSession(customMessage) {
  clearAuthSession();
  saveAuthNotice(
    customMessage || 'Sesi Anda telah berakhir atau token tidak valid. Silakan login kembali.',
    'warning'
  );
  window.location.href = './login.html';
}

async function parseJsonSafely(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    return { message: text };
  }
}

async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (hasBody && !isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const errorBody = await parseJsonSafely(response);
    handleExpiredSession();
    const error = new Error((errorBody && errorBody.message) || 'Sesi berakhir. Silakan login kembali.');
    error.status = 401;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const error = new Error((data && data.message) || `Permintaan gagal dengan status ${response.status}.`);
    error.status = response.status;
    error.body = data;
    throw error;
  }

  return data;
}

async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
    saveAuthNotice('Anda telah berhasil keluar dari FlipPlay.', 'success');
  } catch (error) {
    if (!error || error.status !== 401) {
      saveAuthNotice('Sesi lokal telah dibersihkan. Silakan login kembali.', 'info');
    }
  } finally {
    clearAuthSession();
    window.location.href = './login.html';
  }
}

function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDuration(minutes) {
  if (minutes === null || minutes === undefined || minutes === '') {
    return 'Durasi belum diatur';
  }
  const num = Number(minutes);
  if (Number.isNaN(num) || num <= 0) {
    return 'Durasi belum diatur';
  }
  return `${num} menit`;
}

function getFallbackToneClass(id) {
  const numericId = Number(id) || 0;
  return `fallback-tone-${Math.abs(numericId) % 4}`;
}

function buildFallbackMarkup(media) {
  const toneClass = getFallbackToneClass(media.id);
  const typeText = escapeHtml(media.type || 'media');
  return `
    <div class="media-thumb-fallback ${toneClass}">
      <span class="fallback-icon-ring" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="3"></rect>
          <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none"></path>
        </svg>
      </span>
      <span class="fallback-label">${typeText}</span>
    </div>
  `;
}

function buildThumbnailMarkup(media) {
  const typeChip = `<span class="media-type-chip">${escapeHtml(media.type || 'media')}</span>`;
  if (media.thumbnail_url) {
    return `
      <div class="media-thumb-wrap" data-media-id="${escapeHtml(media.id)}" data-media-type="${escapeHtml(media.type || 'media')}">
        <img class="media-thumb-img" src="${escapeHtml(media.thumbnail_url)}" alt="${escapeHtml(media.title)}" loading="lazy">
        ${typeChip}
      </div>
    `;
  }
  return `
    <div class="media-thumb-wrap">
      ${buildFallbackMarkup(media)}
      ${typeChip}
    </div>
  `;
}

function bindImageFallbacks(container) {
  if (!container) {
    return;
  }
  const images = container.querySelectorAll('.media-thumb-img');
  images.forEach((img) => {
    img.addEventListener('error', () => {
      const wrap = img.closest('.media-thumb-wrap');
      if (!wrap) {
        return;
      }
      const mediaId = wrap.dataset.mediaId || 0;
      const mediaType = wrap.dataset.mediaType || 'media';
      img.remove();
      wrap.insertAdjacentHTML('afterbegin', buildFallbackMarkup({ id: mediaId, type: mediaType }));
    });
  });
}

function showAlert(element, message, type = 'error') {
  if (!element) {
    return;
  }
  element.className = `alert alert-${type}`;
  element.innerHTML = `
    <span class="alert-icon" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
    </span>
    <span>${escapeHtml(message)}</span>
  `;
}

function hideAlert(element) {
  if (!element) {
    return;
  }
  element.className = 'hidden';
  element.innerHTML = '';
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) {
    return;
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-dot" aria-hidden="true"></span>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    window.setTimeout(() => {
      toast.remove();
    }, 260);
  }, 3400);
}

function clearFormErrors(form) {
  if (!form) {
    return;
  }
  form.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll('.is-invalid').forEach((el) => {
    el.classList.remove('is-invalid');
  });
}

function applyValidationErrors(form, errors) {
  if (!form || !errors || typeof errors !== 'object') {
    return;
  }
  Object.entries(errors).forEach(([field, messages]) => {
    const message = Array.isArray(messages) ? messages[0] : String(messages);
    const errorEl = form.querySelector(`#error-${field}`);
    if (errorEl) {
      errorEl.textContent = message;
    }
    const inputEl = form.querySelector(`#${field}`);
    if (inputEl) {
      if (field === 'thumbnail') {
        const dropzone = form.querySelector('#thumbnail-dropzone');
        if (dropzone) {
          dropzone.classList.add('is-invalid');
        }
      } else {
        inputEl.classList.add('is-invalid');
      }
    }
  });
}

function setButtonLoading(button, isLoading, loadingText) {
  if (!button) {
    return;
  }
  if (isLoading) {
    if (!button.dataset.originalHtml) {
      button.dataset.originalHtml = button.innerHTML;
    }
    button.disabled = true;
    const isLightBg = button.classList.contains('btn-secondary') || button.classList.contains('btn-danger-soft') || button.classList.contains('btn-success-soft');
    const spinnerClass = isLightBg ? 'spinner spinner-dark' : 'spinner';
    button.innerHTML = `<span class="${spinnerClass}" aria-hidden="true"></span><span>${escapeHtml(loadingText)}</span>`;
  } else {
    button.disabled = false;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
      delete button.dataset.originalHtml;
    }
  }
}

function setupMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const collapseEl = document.getElementById('nav-collapse');
  if (!toggleBtn || !collapseEl) {
    return;
  }
  toggleBtn.addEventListener('click', () => {
    const isOpen = collapseEl.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}

function renderSkeletonCards(container, count = 6) {
  if (!container) {
    return;
  }
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push(`
      <article class="skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-thumb"></div>
        <div class="skeleton-body">
          <div class="skeleton-box skeleton-line skeleton-line-sm"></div>
          <div class="skeleton-box skeleton-line skeleton-line-lg"></div>
          <div class="skeleton-box skeleton-line"></div>
          <div class="skeleton-box skeleton-btn"></div>
        </div>
      </article>
    `);
  }
  container.innerHTML = items.join('');
}

function renderPagination(container, meta, onPageChange) {
  if (!container) {
    return;
  }
  if (!meta || !meta.last_page || meta.last_page <= 1) {
    container.innerHTML = '';
    return;
  }

  const currentPage = Number(meta.current_page) || 1;
  const lastPage = Number(meta.last_page) || 1;
  const buttons = [];

  buttons.push(`
    <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>
      Sebelumnya
    </button>
  `);

  for (let page = 1; page <= lastPage; page += 1) {
    const activeClass = page === currentPage ? ' active' : '';
    buttons.push(`
      <button type="button" class="page-btn${activeClass}" data-page="${page}" ${page === currentPage ? 'aria-current="page"' : ''}>
        ${page}
      </button>
    `);
  }

  buttons.push(`
    <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage >= lastPage ? 'disabled' : ''}>
      Berikutnya
    </button>
  `);

  container.innerHTML = buttons.join('');
  container.querySelectorAll('.page-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.dataset.page);
      if (targetPage >= 1 && targetPage <= lastPage && targetPage !== currentPage) {
        onPageChange(targetPage);
      }
    });
  });
}
