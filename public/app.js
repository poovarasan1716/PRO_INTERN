const API = '/api';
let authToken = '';


document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function () {
        const tabName = this.getAttribute('data-tab');
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        this.classList.add('active');
        document.getElementById(tabName).classList.add('active');
        if (tabName === 'history' && authToken) loadHistory();
    });
});

// Register
document.getElementById('btn-register').addEventListener('click', async () => {
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    if (!email || !password) {
        showResponse('reg-response', { error: 'Please fill in all fields' }, true);
        return;
    }

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        showResponse('reg-response', data, !res.ok);
    } catch (e) {
        showResponse('reg-response', { error: e.message }, true);
    }
});

// Login
document.getElementById('btn-login').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        showResponse('login-response', { error: 'Please fill in all fields' }, true);
        return;
    }

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        showResponse('login-response', data, !res.ok);
        if (data.token) {
            authToken = data.token;
            document.getElementById('token-text').textContent = authToken;
            document.getElementById('token-display').classList.add('show');
        }
    } catch (e) {
        showResponse('login-response', { error: e.message }, true);
    }
});

// Payment
document.getElementById('btn-payment').addEventListener('click', async () => {
    if (!authToken) {
        showResponse('pay-response', { error: 'Please login first!' }, true);
        return;
    }

    const amount = parseFloat(document.getElementById('pay-amount').value);
    const currency = document.getElementById('pay-currency').value;
    const merchant_id = document.getElementById('pay-merchant').value;

    if (!amount || !currency || !merchant_id) {
        showResponse('pay-response', { error: 'Please fill in all fields' }, true);
        return;
    }

    try {
        const res = await fetch(`${API}/payment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ amount, currency, merchant_id })
        });
        const data = await res.json();
        showResponse('pay-response', data, !res.ok);
    } catch (e) {
        showResponse('pay-response', { error: e.message }, true);
    }
});

// History
document.getElementById('btn-history').addEventListener('click', loadHistory);

async function loadHistory() {
    if (!authToken) {
        document.getElementById('tx-list').innerHTML = '<div class="empty-state">Please login first</div>';
        return;
    }
    try {
        const res = await fetch(`${API}/payment/history`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await res.json();
        const list = document.getElementById('tx-list');

        if (!data.length) {
            list.innerHTML = '<div class="empty-state">No transactions yet</div>';
            return;
        }

        list.innerHTML = data.map(tx => `
      <div class="tx-item">
        <div>
          <div class="tx-amount">${tx.currency} ${tx.amount.toFixed(2)}</div>
          <div class="tx-details">Merchant: ${tx.merchant_id} &bull; ${new Date(tx.timestamp).toLocaleString()}</div>
        </div>
        <div class="tx-status">${tx.status}</div>
      </div>
    `).join('');
    } catch (e) {
        document.getElementById('tx-list').innerHTML = '<div class="empty-state">Error loading transactions</div>';
    }
}

function showResponse(id, data, isError) {
    const el = document.getElementById(id);
    el.textContent = JSON.stringify(data, null, 2);
    el.className = 'response-box show' + (isError ? ' error' : '');
}






