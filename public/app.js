const API = '/api/coins';

const el = id => document.getElementById(id);

const table = el('coinsTableBody');
const dialog = el('coinDialog');
const editForm = el('editForm');

let page = 1;
let timer;
let listRequest;
let statsVersion = 0;


// Format money

function money(value) {
    return value.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: Math.abs(value) < 1 ? 10 : 2
    });
}


// Messages

function message(text = '', error = false) {

    el('errorBox').classList.add('hidden');
    el('statusBox').classList.add('hidden');

    if (!text) return;

    const box = el(error ? 'errorBox' : 'statusBox');

    box.textContent = text;
    box.classList.remove('hidden');
}


// API requests

async function request(path, method = 'GET', body, signal) {

    const options = {
        method,
        signal
    };

    if (body) {
        options.headers = {
            'Content-Type': 'application/json'
        };

        options.body = JSON.stringify(body);
    }

    const response = await fetch(API + path, options);

    if (response.status === 204) {
        return;
    }

    const data = await response.json();

    if (!response.ok) {

        const details = data.details
            ?.map(item => item.message)
            .join('. ');

        throw new Error(
            details || data.message || 'Request failed'
        );
    }

    return data;
}


// Portfolio statistics

const summary = document.createElement('section');

summary.className = 'card';

summary.setAttribute('aria-live', 'polite');

document.querySelector('.header').after(summary);


async function fetchStats() {

    const version = ++statsVersion;

    summary.textContent = 'Loading statistics...';

    try {

        const s = await request('/stats');

        if (version !== statsVersion) return;

        const title = document.createElement('h2');

        title.textContent =
            `Portfolio overview · ${s.activeCoins} of ${s.totalCoins} positions active`;

        const grid = document.createElement('div');

        grid.className = 'coin-form';

        grid.style.gridTemplateColumns =
            'repeat(auto-fit, minmax(160px, 1fr))';

        const metrics = [
            ['Portfolio value', money(s.totalValue)],
            ['Total invested', money(s.totalInvested)],
            ['Profit / Loss', money(s.profit)],
            ['Return', s.profitPercent.toFixed(2) + '%']
        ];

        metrics.forEach(([label, value], index) => {

            const item = document.createElement('div');

            item.className = 'field';

            const caption = document.createElement('span');

            caption.className = 'muted';
            caption.textContent = label;

            const number = document.createElement('strong');

            number.textContent = value;
            number.style.fontSize = '22px';

            if (index >= 2 && s.profit !== 0) {

                number.style.color = s.profit > 0
                    ? 'var(--accent-green)'
                    : 'var(--accent-red)';
            }

            item.append(caption, number);

            grid.append(item);
        });

        summary.replaceChildren(title, grid);

    } catch (error) {

        if (version !== statsVersion) return;

        summary.textContent = 'Statistics unavailable. ';

        const retry = document.createElement('button');

        retry.className = 'btn btn-secondary';
        retry.textContent = 'Retry';
        retry.onclick = fetchStats;

        summary.append(retry);
    }
}


// Display coins

function renderCoins(coins) {

    table.replaceChildren();

    if (!coins.length) {

        const cell = table.insertRow().insertCell();

        cell.colSpan = 10;
        cell.className = 'muted';
        cell.textContent = 'No coins found.';

        return;
    }

    for (const coin of coins) {

        const row = table.insertRow();

        const values = [
            coin.id,
            coin.name,
            coin.symbol,
            coin.category,
            coin.quantity,
            money(coin.purchasePrice),
            money(coin.price),
            money(coin.price * coin.quantity)
        ];

        for (const value of values) {
            row.insertCell().textContent = value;
        }

        const status = document.createElement('span');

        status.className = 'status-pill ' +
            (coin.isActive
                ? 'status-active'
                : 'status-inactive');

        status.textContent = coin.isActive
            ? 'Active'
            : 'Inactive';

        row.insertCell().append(status);


        // Action buttons

        const actions = document.createElement('div');

        actions.className = 'coin-actions';

        const toggle = coin.isActive
            ? 'Deactivate'
            : 'Activate';

        const buttons = [
            'Details',
            'Edit',
            toggle,
            'Delete'
        ];

        for (const action of buttons) {

            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'btn btn-secondary';
            button.textContent = action;

            button.onclick = () => handleAction(action, coin);

            actions.append(button);
        }

        row.insertCell().append(actions);
    }
}


// Get coins from backend

async function fetchCoins(nextPage = page) {

    clearTimeout(timer);

    listRequest?.abort();

    const controller = new AbortController();

    listRequest = controller;

    el('loadingBox').classList.remove('hidden');

    el('prevPage').disabled = true;
    el('nextPage').disabled = true;

    const params = new URLSearchParams({
        page: nextPage,
        limit: el('pageSize').value
    });

    const search = el('filterQuery').value.trim();

    const active = el('filterActive').value;

    const [sort, order] = el('sortCoins').value.split(':');


    // Search

    if (search) {
        params.set('search', search);
    }


    // Filter

    if (active !== 'all') {
        params.set('isActive', active);
    }


    // Sorting

    if (sort) {
        params.set('sort', sort);
        params.set('order', order);
    }

    try {

        const result = await request(
            '?' + params,
            'GET',
            null,
            controller.signal
        );

        if (controller.signal.aborted) return;

        const { totalItems, totalPages } = result.pagination;

        if (nextPage > 1 && nextPage > totalPages) {
            return fetchCoins(Math.max(1, totalPages));
        }

        page = result.pagination.page;

        renderCoins(result.data);


        // Pagination

        el('coinsCount').textContent =
            totalItems + ' coins';

        el('pageInfo').textContent =
            `Page ${page} of ${totalPages}`;

        el('prevPage').disabled = page <= 1;

        el('nextPage').disabled = page >= totalPages;

    } catch (error) {

        if (controller.signal.aborted) return;

        table.replaceChildren();

        el('coinsCount').textContent = 'Unavailable';

        el('pageInfo').textContent = '';

        message(error.message, true);

    } finally {

        if (!controller.signal.aborted) {
            el('loadingBox').classList.add('hidden');
        }
    }
}


// Refresh table and statistics

function refresh() {
    return Promise.all([
        fetchCoins(),
        fetchStats()
    ]);
}


// Read form data

function readCoin(editing) {

    const field = name => editing
        ? editForm.elements.namedItem(name)
        : el(name + 'Input');

    const purchasePrice =
        field('purchasePrice').valueAsNumber;

    return {

        name: field('name').value.trim(),

        symbol: field('symbol').value.trim().toUpperCase(),

        category: field('category').value.trim(),

        quantity: field('quantity').valueAsNumber,

        purchasePrice: purchasePrice,

        price: field('price').value === ''
            ? purchasePrice
            : field('price').valueAsNumber,

        isActive: field('isActive').checked
    };
}


// Handle coin actions

async function handleAction(action, coin) {

    if (action === 'Delete') {

        const confirmed = confirm(
            `Delete ${coin.symbol}?`
        );

        if (!confirmed) return;
    }

    message();

    table.inert = true;

    const path = '/' + coin.id;

    try {

        // GET - Details and Edit

        if (action === 'Details' || action === 'Edit') {

            const data = await request(path);

            editForm.dataset.id = data.id;

            el('dialogTitle').textContent =
                `${action} · ${data.symbol} (#${data.id})`;

            el('editError').textContent = '';

            const inputs =
                el('coinFields').querySelectorAll('input');

            for (const input of inputs) {

                if (input.type === 'checkbox') {
                    input.checked = data.isActive;
                } else {
                    input.value = data[input.name];
                }
            }

            el('coinFields').disabled =
                action === 'Details';

            el('saveCoin').hidden =
                action === 'Details';

            dialog.showModal();

            return;
        }


        // DELETE - Remove coin

        if (action === 'Delete') {

            await request(path, 'DELETE');

            message(coin.symbol + ' deleted.');

        } else {

            // PATCH - Change activity

            await request(path, 'PATCH', {
                isActive: !coin.isActive
            });

            message(coin.symbol + ' status updated.');
        }

        await refresh();

    } catch (error) {

        message(error.message, true);

    } finally {

        table.inert = false;
    }
}


// POST - Add coin

el('coinForm').onsubmit = async event => {

    event.preventDefault();

    el('submitBtn').disabled = true;

    try {

        const coin = await request(
            '',
            'POST',
            readCoin(false)
        );

        el('coinForm').reset();

        message(coin.symbol + ' added.');

        await refresh();

    } catch (error) {

        message(error.message, true);

    } finally {

        el('submitBtn').disabled = false;
    }
};


// Close modal

el('closeDialog').onclick = () => {

    dialog.close();
};

dialog.oncancel = event => {

    if (el('saveCoin').disabled) {
        event.preventDefault();
    }
};


// PUT - Edit coin

editForm.onsubmit = async event => {

    event.preventDefault();

    if (
        el('coinFields').disabled ||
        el('saveCoin').disabled
    ) {
        return;
    }

    el('saveCoin').disabled = true;
    el('closeDialog').disabled = true;

    el('editError').textContent = '';

    try {

        const coin = await request(
            '/' + editForm.dataset.id,
            'PUT',
            readCoin(true)
        );

        dialog.close();

        message(coin.symbol + ' updated.');

        await refresh();

    } catch (error) {

        el('editError').textContent = error.message;

    } finally {

        el('saveCoin').disabled = false;
        el('closeDialog').disabled = false;
    }
};


// Search

el('filterQuery').oninput = () => {

    clearTimeout(timer);

    listRequest?.abort();

    page = 1;

    el('prevPage').disabled = true;
    el('nextPage').disabled = true;

    timer = setTimeout(() => {
        fetchCoins(1);
    }, 300);
};


// Filter, sorting and page size

for (const id of ['filterActive', 'sortCoins', 'pageSize']) {

    el(id).onchange = () => fetchCoins(1);
}


// Pagination

el('prevPage').onclick = () => {
    fetchCoins(page - 1);
};

el('nextPage').onclick = () => {
    fetchCoins(page + 1);
};


// Reset filters

el('resetFilterBtn').onclick = () => {

    el('filterQuery').value = '';

    el('filterActive').value = 'all';

    el('sortCoins').value = '';

    el('pageSize').value = '10';

    message();

    fetchCoins(1);
};


// Initial loading

refresh();