const API_URL = '/api/coins';

const coinForm = document.getElementById('coinForm');
const filterQuery = document.getElementById('filterQuery');
const filterActive = document.getElementById('filterActive');
const resetFilterBtn = document.getElementById('resetFilterBtn');
const coinsTableBody = document.getElementById('coinsTableBody');
const coinsCount = document.getElementById('coinsCount');
const loadingBox = document.getElementById('loadingBox');
const errorBox = document.getElementById('errorBox');
const statusBox = document.getElementById('statusBox');
const submitBtn = document.getElementById('submitBtn');

let allCoins = [];

function showError(message) {
  statusBox.classList.add('hidden');
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function showSuccess(message) {
  errorBox.classList.add('hidden');
  statusBox.textContent = message;
  statusBox.classList.remove('hidden');
}

function clearMessages() {
  errorBox.classList.add('hidden');
  statusBox.classList.add('hidden');
  errorBox.textContent = '';
  statusBox.textContent = '';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderCoins(coins) {
  coinsCount.textContent = `${coins.length} ${coins.length === 1 ? 'coin' : 'coins'}`;

  if (!coins.length) {
    coinsTableBody.innerHTML = `
      <tr>
        <td colspan="9" class="muted">No coins match the selected filter.</td>
      </tr>
    `;
    return;
  }

  coinsTableBody.innerHTML = coins
    .map((coin) => {
      const category = String(coin.category || '').trim() || '—';
      const qty = Number(coin.quantity) || 0;
      const purchasePrice = Number(coin.purchasePrice) || 0;
      const rawPrice = coin.price ?? coin.currentPrice;
      const price = rawPrice !== undefined && rawPrice !== null && rawPrice !== ''
        ? Number(rawPrice) || 0
        : purchasePrice;
      const total = qty * (rawPrice !== undefined && rawPrice !== null && rawPrice !== '' ? price : purchasePrice);
      const active = Boolean(coin.isActive);

      return `
        <tr>
          <td>${escapeHtml(coin.id)}</td>
          <td>${escapeHtml(coin.name)}</td>
          <td><strong>${escapeHtml(coin.symbol)}</strong></td>
          <td>${escapeHtml(category)}</td>
          <td>${escapeHtml(qty)}</td>
          <td>$${escapeHtml(purchasePrice.toLocaleString('en-US'))}</td>
          <td>$${escapeHtml(price.toLocaleString('en-US'))}</td>
          <td>$${escapeHtml(total.toLocaleString('en-US', { maximumFractionDigits: 2 }))}</td>
          <td>
            <span class="status-pill ${active ? 'status-active' : 'status-inactive'}">
              ${active ? 'Active' : 'Inactive'}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

function applyClientFilter(coins) {
  const q = filterQuery.value.trim().toLowerCase();
  const activeMode = filterActive.value;

  return coins.filter((coin) => {
    const matchesText =
      !q ||
      String(coin.name || '').toLowerCase().includes(q) ||
      String(coin.symbol || '').toLowerCase().includes(q) ||
      String(coin.category || '').toLowerCase().includes(q);

    const matchesActive =
      activeMode === 'all' || String(Boolean(coin.isActive)) === activeMode;

    return matchesText && matchesActive;
  });
}

async function fetchCoins() {
  loadingBox.classList.remove('hidden');
  clearMessages();

  try {
    const params = new URLSearchParams();
    const q = filterQuery.value.trim();
    const activeMode = filterActive.value;

    if (q) params.set('symbol', q);
    if (activeMode !== 'all') params.set('isActive', activeMode);

    const queryString = params.toString();
    const url = queryString ? `${API_URL}?${queryString}` : API_URL;

    const response = await fetch(url);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const msg = data?.error || data?.message || `Failed to load coins (${response.status})`;
      showError(msg);
      return;
    }

    const coins = Array.isArray(data) ? data : data?.items;

    if (!Array.isArray(coins)) {
      showError('Server returned an unexpected coins list format.');
      return;
    }

    allCoins = coins;
    renderCoins(applyClientFilter(allCoins));
  } catch (err) {
    showError(`Could not connect to the server: ${err.message}`);
  } finally {
    loadingBox.classList.add('hidden');
  }
}

coinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessages();

  const categoryVal = document.getElementById('categoryInput').value.trim();
  const priceRaw = document.getElementById('priceInput').value.trim();
  const purchasePriceVal = Number(document.getElementById('purchasePriceInput').value);

  const payload = {
    name: document.getElementById('nameInput').value.trim(),
    symbol: document.getElementById('symbolInput').value.trim().toUpperCase(),
    category: categoryVal,
    quantity: Number(document.getElementById('quantityInput').value),
    purchasePrice: purchasePriceVal,
    price: priceRaw === '' ? purchasePriceVal : Number(priceRaw),
    isActive: document.getElementById('isActiveInput').checked,
  };

  submitBtn.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const msg =
        data?.error ||
        data?.message ||
        (response.status === 400
          ? 'Validation error (400). Please check your input fields.'
          : `Server error (${response.status})`);
      showError(msg);
      return;
    }

    coinForm.reset();
    document.getElementById('isActiveInput').checked = true;
    showSuccess('Coin added successfully.');
    await fetchCoins();
  } catch (err) {
    showError(`Error sending request: ${err.message}`);
  } finally {
    submitBtn.disabled = false;
  }
});

filterQuery.addEventListener('input', () => {
  renderCoins(applyClientFilter(allCoins));
});

filterActive.addEventListener('change', () => {
  renderCoins(applyClientFilter(allCoins));
});

resetFilterBtn.addEventListener('click', () => {
  filterQuery.value = '';
  filterActive.value = 'all';
  renderCoins(applyClientFilter(allCoins));
});

fetchCoins();