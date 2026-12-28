const COINS_API = '/api/coins';
const CATEGORIES_API = '/api/categories';

const coinForm = document.getElementById('coinForm');
const coinDialog = document.getElementById('coinDialog');
const editForm = document.getElementById('editForm');
const dialogTitle = document.getElementById('dialogTitle');
const closeDialogBtn = document.getElementById('closeDialog');
const editError = document.getElementById('editError');

const categorySelect = document.getElementById('categorySelect');
const editCategorySelect = document.getElementById('editCategorySelect');
const fetchPriceBtn = document.getElementById('fetchPriceBtn');

const filterQuery = document.getElementById('filterQuery');
const filterActive = document.getElementById('filterActive');
const sortCoins = document.getElementById('sortCoins');
const resetFilterBtn = document.getElementById('resetFilterBtn');

const coinsTableBody = document.getElementById('coinsTableBody');
const coinsCount = document.getElementById('coinsCount');
const loadingBox = document.getElementById('loadingBox');
const errorBox = document.getElementById('errorBox');
const statusBox = document.getElementById('statusBox');
const submitBtn = document.getElementById('submitBtn');

const pageSizeSelect = document.getElementById('pageSize');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');

let allCoins = [];
let currentPage = 1;
let editingCoinId = null;
const categoriesMap = new Map();

function showError(message) {
  statusBox?.classList.add('hidden');
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
  }
}

function showSuccess(message) {
  errorBox?.classList.add('hidden');
  if (statusBox) {
    statusBox.textContent = message;
    statusBox.classList.remove('hidden');
  }
}

function clearMessages() {
  errorBox?.classList.add('hidden');
  statusBox?.classList.add('hidden');
  if (errorBox) errorBox.textContent = '';
  if (statusBox) statusBox.textContent = '';
}

function showEditError(message) {
  if (editError) {
    editError.textContent = message;
    editError.classList.remove('hidden');
  }
}

function clearEditError() {
  if (editError) {
    editError.textContent = '';
    editError.classList.add('hidden');
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getCategoryName(coin) {
  if (coin.categoryName) return coin.categoryName;
  if (coin.category && typeof coin.category === 'object' && coin.category.name) {
    return coin.category.name;
  }
  const catId = coin.categoryId ?? coin.category_id;
  if (catId !== undefined && catId !== null && categoriesMap.has(String(catId))) {
    return categoriesMap.get(String(catId));
  }
  if (typeof coin.category === 'string' && coin.category.trim()) {
    return coin.category.trim();
  }
  return '—';
}

function populateCategorySelects(categories) {
  categoriesMap.clear();
  const optionsHtml = [
    '<option value="">Select category</option>',
    ...categories.map((cat) => {
      const id = String(cat.id);
      const name = String(cat.name ?? id);
      categoriesMap.set(id, name);
      return `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`;
    }),
  ].join('');

  if (categorySelect) categorySelect.innerHTML = optionsHtml;
  if (editCategorySelect) editCategorySelect.innerHTML = optionsHtml;
}

async function fetchCategories() {
  try {
    const response = await fetch(CATEGORIES_API);
    if (!response.ok) {
      throw new Error(`GET /api/categories returned ${response.status}`);
    }
    const data = await response.json().catch(() => null);
    const list = Array.isArray(data) ? data : data?.items ?? data?.data ?? [];
    populateCategorySelects(list);
  } catch (err) {
    populateCategorySelects([]);
    showError(`Failed to load categories (${err.message}). Check GET /api/categories.`);
  }
}

function getFilteredAndSortedCoins() {
  const q = (filterQuery?.value || '').trim().toLowerCase();
  const activeMode = filterActive?.value || 'all';
  const sortValue = sortCoins?.value || '';

  let result = allCoins.filter((coin) => {
    const catName = getCategoryName(coin).toLowerCase();
    const matchesText =
      !q ||
      String(coin.name || '').toLowerCase().includes(q) ||
      String(coin.symbol || '').toLowerCase().includes(q) ||
      catName.includes(q);

    const active = Boolean(coin.isActive ?? coin.is_active);
    const matchesActive = activeMode === 'all' || String(active) === activeMode;
    return matchesText && matchesActive;
  });

  if (sortValue) {
    const [field, dir] = sortValue.split(':');
    const factor = dir === 'desc' ? -1 : 1;
    result = [...result].sort((a, b) => {
      if (field === 'price') {
        const pa = Number(a.price ?? a.currentPrice ?? a.purchasePrice ?? 0);
        const pb = Number(b.price ?? b.currentPrice ?? b.purchasePrice ?? 0);
        return (pa - pb) * factor;
      }
      if (field === 'name') {
        return String(a.name || '').localeCompare(String(b.name || '')) * factor;
      }
      return 0;
    });
  }

  return result;
}

function renderCoins() {
  const filtered = getFilteredAndSortedCoins();
  const pageSize = Math.max(1, Number(pageSizeSelect?.value) || 10);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * pageSize;
  const pageCoins = filtered.slice(start, start + pageSize);

  if (coinsCount) {
    coinsCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'coin' : 'coins'}`;
  }
  if (pageInfo) {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  }
  if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
  if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

  if (!pageCoins.length) {
    coinsTableBody.innerHTML =
      '<tr><td colspan="10" class="muted">No coins match the current filter.</td></tr>';
    return;
  }

  coinsTableBody.innerHTML = pageCoins
    .map((coin) => {
      const categoryLabel = getCategoryName(coin);
      const qty = Number(coin.quantity) || 0;
      const purchasePrice = Number(coin.purchasePrice ?? coin.purchase_price) || 0;
      const rawPrice = coin.price ?? coin.currentPrice;
      const price =
        rawPrice !== undefined && rawPrice !== null && rawPrice !== ''
          ? Number(rawPrice) || 0
          : purchasePrice;
      const total = qty * price;
      const active = Boolean(coin.isActive ?? coin.is_active);

      return `
        <tr>
          <td>${escapeHtml(coin.id)}</td>
          <td>${escapeHtml(coin.name)}</td>
          <td><strong>${escapeHtml(coin.symbol)}</strong></td>
          <td>${escapeHtml(categoryLabel)}</td>
          <td>${escapeHtml(qty)}</td>
          <td>$${escapeHtml(purchasePrice.toLocaleString('en-US'))}</td>
          <td>$${escapeHtml(price.toLocaleString('en-US'))}</td>
          <td>$${escapeHtml(total.toLocaleString('en-US', { maximumFractionDigits: 2 }))}</td>
          <td>
            <span class="status-pill ${active ? 'status-active' : 'status-inactive'}">
              ${active ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td>
            <button type="button" class="btn btn-secondary edit-btn" data-id="${escapeHtml(coin.id)}">Edit</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function fetchCoins() {
  loadingBox?.classList.remove('hidden');
  try {
    const response = await fetch(COINS_API);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      showError(data?.message || data?.error || `Failed to load coins (${response.status})`);
      return;
    }

    const coins = Array.isArray(data) ? data : data?.items ?? data?.data;
    if (!Array.isArray(coins)) {
      showError('Unexpected coins response format.');
      return;
    }

    allCoins = coins;
    renderCoins();
  } catch (err) {
    showError(`Network error while loading coins: ${err.message}`);
  } finally {
    loadingBox?.classList.add('hidden');
  }
}

fetchPriceBtn?.addEventListener('click', async () => {
  clearMessages();
  const symbol = (document.getElementById('symbolInput')?.value || '').trim().toLowerCase();
  if (!symbol) {
    showError('Enter a symbol (e.g. BTC or ETH) before fetching the price.');
    return;
  }

  const symbolToId = {
    btc: 'bitcoin',
    eth: 'ethereum',
    sol: 'solana',
    ada: 'cardano',
    avax: 'avalanche-2',
    dot: 'polkadot',
    link: 'chainlink',
    doge: 'dogecoin',
    near: 'near',
    sui: 'sui',
    uni: 'uniswap',
    aave: 'aave',
  };
  const coinId = symbolToId[symbol] || symbol;

  fetchPriceBtn.disabled = true;
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=usd`
    );
    if (!res.ok) throw new Error(`External API status ${res.status}`);
    const json = await res.json();
    const usdPrice = json?.[coinId]?.usd;
    if (typeof usdPrice !== 'number') {
      throw new Error(`Price not found for "${symbol.toUpperCase()}"`);
    }
    const priceInput = document.getElementById('priceInput');
    if (priceInput) priceInput.value = String(usdPrice);
    showSuccess(`Fetched ${symbol.toUpperCase()} price: $${usdPrice}`);
  } catch (err) {
    showError(`Failed to fetch price: ${err.message}`);
  } finally {
    fetchPriceBtn.disabled = false;
  }
});

coinForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessages();

  const categoryIdRaw = categorySelect?.value || '';
  const purchasePriceVal = Number(document.getElementById('purchasePriceInput')?.value);
  const priceRaw = (document.getElementById('priceInput')?.value || '').trim();

  const payload = {
    name: (document.getElementById('nameInput')?.value || '').trim(),
    symbol: (document.getElementById('symbolInput')?.value || '').trim().toUpperCase(),
    categoryId: categoryIdRaw ? Number(categoryIdRaw) : null,
    quantity: Number(document.getElementById('quantityInput')?.value),
    purchasePrice: purchasePriceVal,
    price: priceRaw === '' ? purchasePriceVal : Number(priceRaw),
    isActive: Boolean(document.getElementById('isActiveInput')?.checked),
  };

  if (submitBtn) submitBtn.disabled = true;
  try {
    const response = await fetch(COINS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      showError(data?.message || data?.error || `Failed to create coin (${response.status})`);
      return;
    }

    coinForm.reset();
    const activeCheckbox = document.getElementById('isActiveInput');
    if (activeCheckbox) activeCheckbox.checked = true;
    await fetchCoins();
    showSuccess('Coin added.');
  } catch (err) {
    showError(`Request error: ${err.message}`);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

coinsTableBody?.addEventListener('click', (event) => {
  const btn = event.target.closest('.edit-btn');
  if (!btn || !coinDialog || !editForm) return;
  const coin = allCoins.find((item) => String(item.id) === String(btn.dataset.id));
  if (!coin) return;

  editingCoinId = coin.id;
  clearEditError();
  if (dialogTitle) dialogTitle.textContent = `Edit Coin #${coin.id}`;

  document.getElementById('editNameInput').value = coin.name ?? '';
  document.getElementById('editSymbolInput').value = coin.symbol ?? '';
  document.getElementById('editQuantityInput').value = coin.quantity ?? 0;
  document.getElementById('editPurchasePriceInput').value =
    coin.purchasePrice ?? coin.purchase_price ?? 0;
  document.getElementById('editPriceInput').value =
    coin.price ?? coin.currentPrice ?? coin.purchasePrice ?? 0;
  document.getElementById('editIsActiveInput').checked = Boolean(
    coin.isActive ?? coin.is_active
  );

  if (editCategorySelect) {
    const catId = coin.categoryId ?? coin.category_id ?? '';
    editCategorySelect.value = String(catId);
  }

  coinDialog.showModal();
});

closeDialogBtn?.addEventListener('click', () => {
  coinDialog?.close();
});

editForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (editingCoinId === null || editingCoinId === undefined) return;
  clearEditError();

  const payload = {
    name: (document.getElementById('editNameInput')?.value || '').trim(),
    symbol: (document.getElementById('editSymbolInput')?.value || '').trim().toUpperCase(),
    categoryId: editCategorySelect?.value ? Number(editCategorySelect.value) : null,
    quantity: Number(document.getElementById('editQuantityInput')?.value),
    purchasePrice: Number(document.getElementById('editPurchasePriceInput')?.value),
    price: Number(document.getElementById('editPriceInput')?.value),
    isActive: Boolean(document.getElementById('editIsActiveInput')?.checked),
  };

  try {
    const response = await fetch(`${COINS_API}/${encodeURIComponent(editingCoinId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      showEditError(data?.message || data?.error || `Failed to update coin (${response.status})`);
      return;
    }

    coinDialog?.close();
    await fetchCoins();
    showSuccess('Coin updated.');
  } catch (err) {
    showEditError(`Request error: ${err.message}`);
  }
});

filterQuery?.addEventListener('input', () => {
  currentPage = 1;
  renderCoins();
});
filterActive?.addEventListener('change', () => {
  currentPage = 1;
  renderCoins();
});
sortCoins?.addEventListener('change', () => {
  currentPage = 1;
  renderCoins();
});
pageSizeSelect?.addEventListener('change', () => {
  currentPage = 1;
  renderCoins();
});
prevPageBtn?.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage -= 1;
    renderCoins();
  }
});
nextPageBtn?.addEventListener('click', () => {
  currentPage += 1;
  renderCoins();
});
resetFilterBtn?.addEventListener('click', () => {
  if (filterQuery) filterQuery.value = '';
  if (filterActive) filterActive.value = 'all';
  if (sortCoins) sortCoins.value = '';
  currentPage = 1;
  renderCoins();
});

(async function init() {
  await fetchCategories();
  await fetchCoins();
})();