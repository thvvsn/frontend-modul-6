const studioState = {
  currentPage: 1,
  currentSearch: '',
  editingId: null,
  existingThumbnailUrl: null,
  previewObjectUrl: null,
  itemsById: new Map(),
};

function runCreatorRouteGuard() {
  const token = getToken();
  const userRole = getUserRole();
  const guardScreen = document.getElementById('guard-screen');
  const guardMessage = document.getElementById('guard-message');
  const studioShell = document.getElementById('studio-shell');

  if (!token || userRole !== 'creator') {
    const message = !token
      ? 'Akses ditolak. Anda harus login sebagai Creator terlebih dahulu untuk mengakses Creator Studio.'
      : 'Akses ditolak. Halaman Creator Studio hanya diperuntukkan bagi akun dengan role Creator.';

    if (studioShell) {
      studioShell.classList.add('hidden');
    }
    if (guardScreen) {
      guardScreen.classList.remove('hidden');
    }
    if (guardMessage) {
      guardMessage.textContent = `${message} Mengalihkan ke halaman login...`;
    }

    saveAuthNotice(message, 'error');
    window.setTimeout(() => {
      window.location.href = './login.html';
    }, 1500);
    return false;
  }

  if (guardScreen) {
    guardScreen.classList.add('hidden');
  }
  if (studioShell) {
    studioShell.classList.remove('hidden');
  }
  return true;
}

function setupStudioHeader() {
  const user = getStoredUser();
  const displayName = (user && (user.name || user.email)) || 'Creator FlipPlay';
  const avatarEl = document.getElementById('nav-user-avatar');
  const nameEl = document.getElementById('nav-user-name');
  const creatorHeroName = document.getElementById('studio-creator-name');
  const logoutBtn = document.getElementById('logout-btn');

  if (avatarEl) {
    avatarEl.textContent = displayName.charAt(0).toUpperCase();
  }
  if (nameEl) {
    nameEl.textContent = displayName;
  }
  if (creatorHeroName) {
    creatorHeroName.textContent = `Masuk sebagai ${displayName} (Creator)`;
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      setButtonLoading(logoutBtn, true, 'Keluar...');
      await logout();
    });
  }
}

function revokePreviewObjectUrl() {
  if (studioState.previewObjectUrl) {
    URL.revokeObjectURL(studioState.previewObjectUrl);
    studioState.previewObjectUrl = null;
  }
}

function updateThumbnailPreview(url, labelText, showClearBtn) {
  const box = document.getElementById('thumb-preview-box');
  const img = document.getElementById('thumb-preview-img');
  const nameEl = document.getElementById('thumb-preview-name');
  const clearBtn = document.getElementById('thumb-preview-clear');

  if (!box || !img || !nameEl || !clearBtn) {
    return;
  }

  if (!url) {
    box.classList.add('hidden');
    img.src = '';
    nameEl.textContent = '';
    return;
  }

  img.src = url;
  nameEl.textContent = labelText || 'Pratinjau thumbnail';
  clearBtn.classList.toggle('hidden', !showClearBtn);
  box.classList.remove('hidden');
}

function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) {
    return `${bytes || 0} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

function resetMediaForm() {
  const form = document.getElementById('media-form');
  const formCard = document.getElementById('media-form-card');
  const heading = document.getElementById('form-heading');
  const modePill = document.getElementById('form-mode-pill');
  const submitBtn = document.getElementById('media-submit-btn');
  const cancelBtn = document.getElementById('cancel-edit-btn');
  const formAlert = document.getElementById('form-alert');

  studioState.editingId = null;
  studioState.existingThumbnailUrl = null;
  revokePreviewObjectUrl();

  if (form) {
    form.reset();
    clearFormErrors(form);
  }
  hideAlert(formAlert);
  updateThumbnailPreview(null, '', false);

  if (formCard) {
    formCard.classList.remove('is-editing');
  }
  if (heading) {
    heading.textContent = 'Tambah Media Baru';
  }
  if (modePill) {
    modePill.textContent = 'Create';
    modePill.classList.remove('editing');
  }
  if (submitBtn) {
    delete submitBtn.dataset.originalHtml;
    submitBtn.textContent = 'Simpan Media';
  }
  if (cancelBtn) {
    cancelBtn.classList.add('hidden');
  }
}

function startEditMedia(media) {
  const form = document.getElementById('media-form');
  const formCard = document.getElementById('media-form-card');
  const heading = document.getElementById('form-heading');
  const modePill = document.getElementById('form-mode-pill');
  const submitBtn = document.getElementById('media-submit-btn');
  const cancelBtn = document.getElementById('cancel-edit-btn');
  const formAlert = document.getElementById('form-alert');
  const typeSelect = document.getElementById('type');
  const thumbnailInput = document.getElementById('thumbnail');

  if (!form || !media) {
    return;
  }

  studioState.editingId = media.id;
  studioState.existingThumbnailUrl = media.thumbnail_url || null;
  revokePreviewObjectUrl();
  clearFormErrors(form);
  hideAlert(formAlert);

  form.title.value = media.title || '';
  form.genre.value = media.genre || '';
  form.duration_minutes.value =
    media.duration_minutes !== null && media.duration_minutes !== undefined ? String(media.duration_minutes) : '';

  if (typeSelect) {
    const mediaType = media.type || 'movie';
    const hasOption = Array.from(typeSelect.options).some((opt) => opt.value === mediaType);
    if (!hasOption) {
      const option = document.createElement('option');
      option.value = mediaType;
      option.textContent = mediaType;
      typeSelect.appendChild(option);
    }
    typeSelect.value = mediaType;
  }

  if (thumbnailInput) {
    thumbnailInput.value = '';
  }

  if (studioState.existingThumbnailUrl) {
    updateThumbnailPreview(studioState.existingThumbnailUrl, 'Thumbnail aktif saat ini (opsional untuk diganti)', false);
  } else {
    updateThumbnailPreview(null, '', false);
  }

  if (formCard) {
    formCard.classList.add('is-editing');
  }
  if (heading) {
    heading.textContent = 'Edit Media';
  }
  if (modePill) {
    modePill.textContent = `Edit #${media.id}`;
    modePill.classList.add('editing');
  }
  if (submitBtn) {
    delete submitBtn.dataset.originalHtml;
    submitBtn.textContent = 'Perbarui Media';
  }
  if (cancelBtn) {
    cancelBtn.classList.remove('hidden');
  }

  if (formCard) {
    formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  form.title.focus();
}

function buildStudioMediaCard(media, index) {
  const delay = (index % 6) * 70;
  return `
    <article class="media-card reveal reveal-up" data-delay="${delay}">
      ${buildThumbnailMarkup(media)}
      <div class="media-body">
        <div class="media-badges">
          <span class="genre-badge">${escapeHtml(media.genre || 'Umum')}</span>
          <span class="duration-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>${escapeHtml(formatDuration(media.duration_minutes))}</span>
          </span>
        </div>
        <h3 class="media-title">${escapeHtml(media.title)}</h3>
        <div class="media-actions">
          <button type="button" class="btn btn-secondary btn-sm js-edit-media" data-media-id="${escapeHtml(media.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            <span>Edit</span>
          </button>
          <button type="button" class="btn btn-danger-soft btn-sm js-delete-media" data-media-id="${escapeHtml(media.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
            </svg>
            <span>Hapus</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

async function loadCreatorMedia(page = 1, search = '') {
  const grid = document.getElementById('studio-media-grid');
  const paginationEl = document.getElementById('studio-pagination');
  const metaTextEl = document.getElementById('studio-meta-text');
  const globalAlert = document.getElementById('studio-global-alert');
  const totalCountEl = document.getElementById('studio-total-count');

  studioState.currentPage = page;
  studioState.currentSearch = search;

  hideAlert(globalAlert);
  metaTextEl.textContent = 'Memuat daftar media Creator Studio...';
  renderSkeletonCards(grid, 4);
  paginationEl.innerHTML = '';

  const params = new URLSearchParams();
  params.set('page', String(page));
  if (search) {
    params.set('search', search);
  }

  try {
    const response = await apiFetch(`/creator-studio/media?${params.toString()}`);
    const items = (response && Array.isArray(response.data) && response.data) || [];
    const meta = (response && response.meta) || {};

    studioState.itemsById.clear();
    items.forEach((item) => studioState.itemsById.set(Number(item.id), item));

    if (totalCountEl && typeof meta.total === 'number' && !search) {
      totalCountEl.textContent = String(meta.total);
    } else if (totalCountEl && totalCountEl.textContent === '-') {
      totalCountEl.textContent = String(typeof meta.total === 'number' ? meta.total : items.length);
    }

    if (items.length === 0) {
      metaTextEl.textContent = search
        ? `Tidak ada media cocok dengan "${search}".`
        : 'Belum ada media terdaftar di Creator Studio.';

      grid.innerHTML = `
        <div class="state-panel reveal reveal-scale">
          <span class="state-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="3"></rect>
              <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none"></path>
            </svg>
          </span>
          <h3>${search ? 'Media Tidak Ditemukan' : 'Belum Ada Media'}</h3>
          <p>${
            search
              ? `Tidak ditemukan media dengan judul "${escapeHtml(search)}".`
              : 'Gunakan formulir di samping untuk menambahkan media pertama Anda ke katalog FlipPlay.'
          }</p>
        </div>
      `;
      initScrollAnimations(grid);
      return;
    }

    const total = typeof meta.total === 'number' ? meta.total : items.length;
    const from = meta.from || 1;
    const to = meta.to || items.length;
    const currentPage = meta.current_page || 1;
    const lastPage = meta.last_page || 1;

    metaTextEl.textContent = `Menampilkan ${from}-${to} dari ${total} media (Halaman ${currentPage} dari ${lastPage})`;

    grid.innerHTML = items.map((media, index) => buildStudioMediaCard(media, index)).join('');
    bindImageFallbacks(grid);
    initScrollAnimations(grid);

    renderPagination(paginationEl, meta, (targetPage) => {
      loadCreatorMedia(targetPage, studioState.currentSearch);
    });
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    const statusPrefix = error && error.status === 403 ? 'Akses ditolak (403): ' : '';
    const message = `${statusPrefix}${(error && error.message) || 'Gagal memuat daftar media Creator Studio.'}`;
    metaTextEl.textContent = 'Gagal memuat media studio.';
    showAlert(globalAlert, message, 'error');
    grid.innerHTML = `
      <div class="state-panel">
        <span class="state-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </span>
        <h3>${error && error.status === 403 ? 'Izin Akses Ditolak (403)' : 'Gagal Memuat Data'}</h3>
        <p>${escapeHtml(message)}</p>
        <button type="button" id="retry-studio-btn" class="btn btn-primary btn-sm">Coba Lagi</button>
      </div>
    `;
    const retryBtn = document.getElementById('retry-studio-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => loadCreatorMedia(studioState.currentPage, studioState.currentSearch));
    }
  }
}

async function handleMediaFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = document.getElementById('media-submit-btn');
  const formAlert = document.getElementById('form-alert');
  const globalAlert = document.getElementById('studio-global-alert');

  clearFormErrors(form);
  hideAlert(formAlert);
  hideAlert(globalAlert);

  const isEditing = studioState.editingId !== null;
  const formData = new FormData();
  formData.append('title', form.title.value.trim());
  formData.append('type', form.type.value.trim());
  formData.append('genre', form.genre.value.trim());

  const durationValue = form.duration_minutes.value.trim();
  if (durationValue !== '' || isEditing) {
    formData.append('duration_minutes', durationValue);
  }

  const thumbnailFile = form.thumbnail.files && form.thumbnail.files[0];
  if (thumbnailFile) {
    formData.append('thumbnail', thumbnailFile);
  }

  if (isEditing) {
    formData.append('_method', 'PATCH');
  }

  const endpoint = isEditing ? `/creator-studio/media/${studioState.editingId}` : '/creator-studio/media';
  const loadingText = isEditing ? 'Memperbarui...' : 'Menyimpan...';

  setButtonLoading(submitBtn, true, loadingText);

  try {
    await apiFetch(endpoint, {
      method: 'POST',
      body: formData,
    });

    const successText = isEditing ? 'Media berhasil diperbarui.' : 'Media baru berhasil ditambahkan ke katalog.';
    resetMediaForm();
    showAlert(formAlert, successText, 'success');
    showToast(successText, 'success');
    await loadCreatorMedia(isEditing ? studioState.currentPage : 1, studioState.currentSearch);
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    if (error && error.status === 422 && error.body && error.body.errors) {
      applyValidationErrors(form, error.body.errors);
      showAlert(formAlert, error.body.message || 'Terdapat kesalahan validasi. Periksa kembali isian Anda.', 'error');
      return;
    }
    if (error && error.status === 403) {
      const forbiddenMsg = `Akses ditolak (403): ${error.message || 'Anda tidak memiliki izin untuk aksi ini.'}`;
      showAlert(formAlert, forbiddenMsg, 'error');
      showAlert(globalAlert, forbiddenMsg, 'error');
      return;
    }
    showAlert(formAlert, (error && error.message) || 'Terjadi kesalahan saat menyimpan media.', 'error');
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

async function handleDeleteMedia(mediaId, buttonEl) {
  const media = studioState.itemsById.get(Number(mediaId));
  const title = (media && media.title) || `Media #${mediaId}`;
  const confirmed = confirm(`Apakah Anda yakin ingin menghapus media "${title}"? Tindakan ini tidak dapat dibatalkan.`);
  if (!confirmed) {
    return;
  }

  const globalAlert = document.getElementById('studio-global-alert');
  hideAlert(globalAlert);
  setButtonLoading(buttonEl, true, 'Menghapus...');

  try {
    const response = await apiFetch(`/creator-studio/media/${mediaId}`, {
      method: 'DELETE',
    });

    if (studioState.editingId === Number(mediaId)) {
      resetMediaForm();
    }

    showToast((response && response.message) || 'Media berhasil dihapus.', 'success');

    const shouldStepBack = studioState.itemsById.size === 1 && studioState.currentPage > 1;
    const nextPage = shouldStepBack ? studioState.currentPage - 1 : studioState.currentPage;
    await loadCreatorMedia(nextPage, studioState.currentSearch);
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    if (error && error.status === 403) {
      const forbiddenMsg = `Akses ditolak (403): ${error.message || 'Anda tidak memiliki izin menghapus media.'}`;
      showAlert(globalAlert, forbiddenMsg, 'error');
      showToast(forbiddenMsg, 'error');
    } else {
      const errMsg = (error && error.message) || 'Gagal menghapus media.';
      showAlert(globalAlert, errMsg, 'error');
      showToast(errMsg, 'error');
    }
    setButtonLoading(buttonEl, false);
  }
}

function setupStudioEvents() {
  const form = document.getElementById('media-form');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const thumbnailInput = document.getElementById('thumbnail');
  const clearThumbBtn = document.getElementById('thumb-preview-clear');
  const searchForm = document.getElementById('studio-search-form');
  const searchInput = document.getElementById('studio-search-input');
  const searchClearBtn = document.getElementById('studio-search-clear-btn');
  const refreshBtn = document.getElementById('studio-refresh-btn');
  const grid = document.getElementById('studio-media-grid');

  if (form) {
    form.addEventListener('submit', handleMediaFormSubmit);
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', resetMediaForm);
  }

  if (thumbnailInput) {
    thumbnailInput.addEventListener('change', () => {
      const dropzone = document.getElementById('thumbnail-dropzone');
      const errEl = document.getElementById('error-thumbnail');
      if (dropzone) {
        dropzone.classList.remove('is-invalid');
      }
      if (errEl) {
        errEl.textContent = '';
      }

      const file = thumbnailInput.files && thumbnailInput.files[0];
      revokePreviewObjectUrl();

      if (file) {
        studioState.previewObjectUrl = URL.createObjectURL(file);
        updateThumbnailPreview(studioState.previewObjectUrl, `${file.name} (${formatFileSize(file.size)})`, true);
      } else if (studioState.existingThumbnailUrl) {
        updateThumbnailPreview(studioState.existingThumbnailUrl, 'Thumbnail aktif saat ini (opsional untuk diganti)', false);
      } else {
        updateThumbnailPreview(null, '', false);
      }
    });
  }

  if (clearThumbBtn && thumbnailInput) {
    clearThumbBtn.addEventListener('click', () => {
      thumbnailInput.value = '';
      revokePreviewObjectUrl();
      if (studioState.existingThumbnailUrl) {
        updateThumbnailPreview(studioState.existingThumbnailUrl, 'Thumbnail aktif saat ini (opsional untuk diganti)', false);
      } else {
        updateThumbnailPreview(null, '', false);
      }
    });
  }

  if (searchInput && searchClearBtn) {
    searchInput.addEventListener('input', () => {
      searchClearBtn.classList.toggle('hidden', searchInput.value.trim() === '');
    });

    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchClearBtn.classList.add('hidden');
      loadCreatorMedia(1, '');
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      loadCreatorMedia(1, searchInput.value.trim());
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadCreatorMedia(studioState.currentPage, studioState.currentSearch);
    });
  }

  if (grid) {
    grid.addEventListener('click', (event) => {
      const editBtn = event.target.closest('.js-edit-media');
      if (editBtn) {
        const mediaId = Number(editBtn.dataset.mediaId);
        const media = studioState.itemsById.get(mediaId);
        if (media) {
          startEditMedia(media);
        }
        return;
      }

      const deleteBtn = event.target.closest('.js-delete-media');
      if (deleteBtn) {
        const mediaId = Number(deleteBtn.dataset.mediaId);
        if (!Number.isNaN(mediaId)) {
          handleDeleteMedia(mediaId, deleteBtn);
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!runCreatorRouteGuard()) {
    return;
  }

  setupMobileNav();
  setupStudioHeader();
  setupStudioEvents();
  initScrollAnimations(document);
  loadCreatorMedia(1, '');
});
