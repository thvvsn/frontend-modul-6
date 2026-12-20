const homeState = {
  currentPage: 1,
  currentSearch: '',
  currentUser: null,
  currentRole: null,
  isAuthenticated: false,
  collectionIds: new Set(),
  collectionItems: [],
  catalogItems: [],
};

function setupHomeNavigation() {
  const token = getToken();
  const userRole = getUserRole();
  const user = getStoredUser();

  homeState.isAuthenticated = Boolean(token && user && user.id);
  homeState.currentUser = homeState.isAuthenticated ? user : null;
  homeState.currentRole = homeState.isAuthenticated ? (userRole || user.role || 'user') : null;

  const creatorLink = document.getElementById('nav-creator-link');
  const guestActions = document.getElementById('nav-guest-actions');
  const authActions = document.getElementById('nav-auth-actions');
  const userAvatar = document.getElementById('nav-user-avatar');
  const userName = document.getElementById('nav-user-name');
  const userRoleBadge = document.getElementById('nav-user-role');
  const heroSecondaryCta = document.getElementById('hero-secondary-cta');
  const heroSessionText = document.getElementById('hero-session-text');
  const logoutBtn = document.getElementById('logout-btn');

  if (homeState.isAuthenticated) {
    guestActions.classList.add('hidden');
    authActions.classList.remove('hidden');

    const displayName = homeState.currentUser.name || homeState.currentUser.email || 'Pengguna';
    userName.textContent = displayName;
    userAvatar.textContent = displayName.charAt(0).toUpperCase();
    userRoleBadge.textContent = homeState.currentRole;

    if (homeState.currentRole === 'creator') {
      userRoleBadge.classList.add('role-creator');
      creatorLink.classList.remove('hidden');
      heroSecondaryCta.href = './creator-studio.html';
      heroSecondaryCta.textContent = 'Buka Creator Studio';
      heroSessionText.textContent = `Masuk sebagai ${displayName} (Creator). Akses penuh katalog, koleksi, dan Creator Studio.`;
    } else {
      userRoleBadge.classList.remove('role-creator');
      creatorLink.classList.add('hidden');
      heroSecondaryCta.href = '#koleksi-section';
      heroSecondaryCta.textContent = 'Lihat Koleksi Saya';
      heroSessionText.textContent = `Masuk sebagai ${displayName} (User). Kelola daftar koleksi media pribadi Anda.`;
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        setButtonLoading(logoutBtn, true, 'Keluar...');
        await logout();
      });
    }
  } else {
    creatorLink.classList.add('hidden');
    guestActions.classList.remove('hidden');
    authActions.classList.add('hidden');
    heroSecondaryCta.href = './register.html';
    heroSecondaryCta.textContent = 'Mulai Buat Akun';
    heroSessionText.textContent = 'Mode tamu aktif. Masuk atau daftar untuk menyimpan media ke koleksi pribadi.';
  }
}

function buildCatalogActionHtml(mediaId) {
  if (!homeState.isAuthenticated) {
    return `
      <a href="./login.html" class="btn btn-soft btn-sm">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>
        <span>Masuk untuk Koleksi</span>
      </a>
    `;
  }

  const inCollection = homeState.collectionIds.has(Number(mediaId));
  if (inCollection) {
    return `
      <button type="button" class="btn btn-danger-soft btn-sm js-remove-collection" data-media-id="${escapeHtml(mediaId)}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>Hapus dari Koleksi</span>
      </button>
    `;
  }

  return `
    <button type="button" class="btn btn-primary btn-sm js-add-collection" data-media-id="${escapeHtml(mediaId)}">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
      </svg>
      <span>Simpan ke Koleksi</span>
    </button>
  `;
}

function buildMediaCardHtml(media, index, mode = 'catalog') {
  const delay = (index % 6) * 70;
  const actionHtml =
    mode === 'collection'
      ? `
        <button type="button" class="btn btn-danger-soft btn-sm js-remove-collection" data-media-id="${escapeHtml(media.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
            <path d="M10 11v6"></path>
            <path d="M14 11v6"></path>
          </svg>
          <span>Hapus dari Koleksi</span>
        </button>
      `
      : buildCatalogActionHtml(media.id);

  return `
    <article class="media-card reveal reveal-up" data-delay="${delay}" data-card-media-id="${escapeHtml(media.id)}">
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
          ${actionHtml}
        </div>
      </div>
    </article>
  `;
}

function syncCatalogCollectionButtons() {
  const mediaGrid = document.getElementById('media-grid');
  if (!mediaGrid || !homeState.isAuthenticated) {
    return;
  }

  mediaGrid.querySelectorAll('.media-card').forEach((card) => {
    const mediaId = Number(card.dataset.cardMediaId);
    const actionsEl = card.querySelector('.media-actions');
    if (actionsEl && !Number.isNaN(mediaId)) {
      actionsEl.innerHTML = buildCatalogActionHtml(mediaId);
    }
  });
}

async function loadMediaCatalog(page = 1, search = '') {
  const mediaGrid = document.getElementById('media-grid');
  const paginationEl = document.getElementById('pagination-container');
  const metaTextEl = document.getElementById('catalog-meta-text');
  const alertEl = document.getElementById('catalog-alert');
  const statTotalMedia = document.getElementById('stat-total-media');

  homeState.currentPage = page;
  homeState.currentSearch = search;

  hideAlert(alertEl);
  metaTextEl.textContent = 'Memuat katalog media...';
  renderSkeletonCards(mediaGrid, 6);
  paginationEl.innerHTML = '';

  const params = new URLSearchParams();
  params.set('page', String(page));
  if (search) {
    params.set('search', search);
  }

  try {
    const response = await apiFetch(`/media?${params.toString()}`);
    const items = (response && Array.isArray(response.data) && response.data) || [];
    const meta = (response && response.meta) || {};
    homeState.catalogItems = items;

    if (statTotalMedia && typeof meta.total === 'number' && !search) {
      statTotalMedia.textContent = String(meta.total);
    } else if (statTotalMedia && statTotalMedia.textContent === '-') {
      statTotalMedia.textContent = String(typeof meta.total === 'number' ? meta.total : items.length);
    }

    if (items.length === 0) {
      metaTextEl.textContent = search
        ? `Tidak ditemukan media untuk kata kunci "${search}".`
        : 'Belum ada media tersedia di katalog.';

      mediaGrid.innerHTML = `
        <div class="state-panel reveal reveal-scale">
          <span class="state-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <h3>${search ? 'Media Tidak Ditemukan' : 'Katalog Masih Kosong'}</h3>
          <p>${
            search
              ? `Tidak ada judul media yang cocok dengan "${escapeHtml(search)}". Coba gunakan kata kunci lain.`
              : 'Belum ada media yang dipublikasikan ke katalog FlipPlay.'
          }</p>
          ${search ? '<button type="button" id="reset-empty-search-btn" class="btn btn-primary btn-sm">Tampilkan Semua Media</button>' : ''}
        </div>
      `;

      const resetBtn = document.getElementById('reset-empty-search-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          const searchInput = document.getElementById('search-input');
          const clearBtn = document.getElementById('search-clear-btn');
          if (searchInput) {
            searchInput.value = '';
          }
          if (clearBtn) {
            clearBtn.classList.add('hidden');
          }
          loadMediaCatalog(1, '');
        });
      }

      initScrollAnimations(mediaGrid);
      return;
    }

    const total = typeof meta.total === 'number' ? meta.total : items.length;
    const from = meta.from || 1;
    const to = meta.to || items.length;
    const currentPage = meta.current_page || 1;
    const lastPage = meta.last_page || 1;

    metaTextEl.textContent = search
      ? `Hasil pencarian "${search}": menampilkan ${from}-${to} dari ${total} media (Halaman ${currentPage} dari ${lastPage})`
      : `Menampilkan ${from}-${to} dari ${total} media (Halaman ${currentPage} dari ${lastPage})`;

    mediaGrid.innerHTML = items.map((media, index) => buildMediaCardHtml(media, index, 'catalog')).join('');
    bindImageFallbacks(mediaGrid);
    initScrollAnimations(mediaGrid);

    renderPagination(paginationEl, meta, (targetPage) => {
      loadMediaCatalog(targetPage, homeState.currentSearch);
      const katalogSection = document.getElementById('katalog-section');
      if (katalogSection) {
        katalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  } catch (error) {
    metaTextEl.textContent = 'Gagal memuat katalog media.';
    showAlert(
      alertEl,
      'Gagal mengambil katalog media dari server. Pastikan backend Laravel berjalan di http://127.0.0.1:8000.',
      'error'
    );
    mediaGrid.innerHTML = `
      <div class="state-panel">
        <span class="state-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </span>
        <h3>Koneksi ke API Terputus</h3>
        <p>${escapeHtml(error.message || 'Tidak dapat memuat data katalog media.')}</p>
        <button type="button" id="retry-catalog-btn" class="btn btn-primary btn-sm">Coba Muat Ulang</button>
      </div>
    `;
    const retryBtn = document.getElementById('retry-catalog-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => loadMediaCatalog(homeState.currentPage, homeState.currentSearch));
    }
  }
}

async function loadUserCollection() {
  const guestPanel = document.getElementById('collection-guest-panel');
  const authPanel = document.getElementById('collection-auth-panel');
  const refreshBtn = document.getElementById('collection-refresh-btn');
  const collectionGrid = document.getElementById('collection-grid');
  const countText = document.getElementById('collection-count-text');
  const alertEl = document.getElementById('collection-alert');
  const statCollection = document.getElementById('stat-total-collection');

  if (!homeState.isAuthenticated || !homeState.currentUser) {
    guestPanel.classList.remove('hidden');
    authPanel.classList.add('hidden');
    refreshBtn.classList.add('hidden');
    if (statCollection) {
      statCollection.textContent = '0';
    }
    return;
  }

  guestPanel.classList.add('hidden');
  authPanel.classList.remove('hidden');
  refreshBtn.classList.remove('hidden');
  hideAlert(alertEl);
  countText.textContent = 'Memuat koleksi pribadi Anda...';
  renderSkeletonCards(collectionGrid, 3);

  try {
    const response = await apiFetch(`/users/${homeState.currentUser.id}/collection`);
    const items = (response && response.data && Array.isArray(response.data.collection) && response.data.collection) || [];

    homeState.collectionItems = items;
    homeState.collectionIds = new Set(items.map((item) => Number(item.id)));

    if (statCollection) {
      statCollection.textContent = String(items.length);
    }

    syncCatalogCollectionButtons();

    if (items.length === 0) {
      countText.textContent = 'Koleksi Anda masih kosong. Simpan media favorit dari katalog di atas.';
      collectionGrid.innerHTML = `
        <div class="state-panel reveal reveal-scale">
          <span class="state-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
          </span>
          <h3>Belum Ada Media di Koleksi</h3>
          <p>Klik tombol Simpan ke Koleksi pada salah satu kartu katalog untuk menambahkannya ke daftar pribadi Anda.</p>
          <a href="#katalog-section" class="btn btn-primary btn-sm">Pilih dari Katalog</a>
        </div>
      `;
      initScrollAnimations(collectionGrid);
      return;
    }

    countText.textContent = `Anda menyimpan ${items.length} media di koleksi pribadi.`;
    collectionGrid.innerHTML = items.map((media, index) => buildMediaCardHtml(media, index, 'collection')).join('');
    bindImageFallbacks(collectionGrid);
    initScrollAnimations(collectionGrid);
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    countText.textContent = 'Gagal memuat koleksi pribadi.';
    showAlert(alertEl, (error && error.message) || 'Terjadi kesalahan saat memuat koleksi.', 'error');
    collectionGrid.innerHTML = '';
  }
}

async function handleAddToCollection(mediaId, buttonEl) {
  if (!homeState.isAuthenticated || !homeState.currentUser) {
    window.location.href = './login.html';
    return;
  }

  setButtonLoading(buttonEl, true, 'Menyimpan...');
  try {
    const response = await apiFetch(`/users/${homeState.currentUser.id}/collection`, {
      method: 'POST',
      body: JSON.stringify({ media_id: Number(mediaId) }),
    });
    showToast((response && response.message) || 'Media berhasil ditambahkan ke koleksi.', 'success');
    await loadUserCollection();
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    if (error && error.status === 409) {
      showToast(error.message || 'Media sudah ada di koleksi Anda.', 'info');
      await loadUserCollection();
      return;
    }
    showToast((error && error.message) || 'Gagal menambahkan media ke koleksi.', 'error');
    setButtonLoading(buttonEl, false);
  }
}

async function handleRemoveFromCollection(mediaId, buttonEl) {
  if (!homeState.isAuthenticated || !homeState.currentUser) {
    window.location.href = './login.html';
    return;
  }

  setButtonLoading(buttonEl, true, 'Menghapus...');
  try {
    const response = await apiFetch(`/users/${homeState.currentUser.id}/collection/${mediaId}`, {
      method: 'DELETE',
    });
    showToast((response && response.message) || 'Media berhasil dihapus dari koleksi.', 'success');
    await loadUserCollection();
  } catch (error) {
    if (error && error.status === 401) {
      return;
    }
    showToast((error && error.message) || 'Gagal menghapus media dari koleksi.', 'error');
    setButtonLoading(buttonEl, false);
  }
}

function setupHomeInteractions() {
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const refreshCollectionBtn = document.getElementById('collection-refresh-btn');

  if (searchInput && searchClearBtn) {
    searchInput.addEventListener('input', () => {
      searchClearBtn.classList.toggle('hidden', searchInput.value.trim() === '');
    });

    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchClearBtn.classList.add('hidden');
      loadMediaCatalog(1, '');
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      loadMediaCatalog(1, searchInput.value.trim());
    });
  }

  if (refreshCollectionBtn) {
    refreshCollectionBtn.addEventListener('click', () => {
      loadUserCollection();
    });
  }

  document.addEventListener('click', (event) => {
    const addBtn = event.target.closest('.js-add-collection');
    if (addBtn) {
      const mediaId = addBtn.dataset.mediaId;
      if (mediaId) {
        handleAddToCollection(mediaId, addBtn);
      }
      return;
    }

    const removeBtn = event.target.closest('.js-remove-collection');
    if (removeBtn) {
      const mediaId = removeBtn.dataset.mediaId;
      if (mediaId) {
        handleRemoveFromCollection(mediaId, removeBtn);
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  setupMobileNav();
  setupHomeNavigation();
  setupHomeInteractions();

  const tasks = [loadMediaCatalog(1, '')];
  if (homeState.isAuthenticated) {
    tasks.push(loadUserCollection());
  } else {
    loadUserCollection();
  }
  await Promise.all(tasks);
});
