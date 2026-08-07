/**
 * Smoke: login → create product → create account → assign slot.
 *
 * Env:
 *   SMOKE_USER / SMOKE_PASSWORD — staff with OPERATE/ADMIN already verified
 *   BASE_URL — default http://localhost:3000
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const username = process.env.SMOKE_USER;
const password = process.env.SMOKE_PASSWORD;

if (!username || !password) {
  console.error('Set SMOKE_USER and SMOKE_PASSWORD');
  process.exit(1);
}

function parseSetCookie(res) {
  const raw = res.headers.getSetCookie?.() ?? [];
  return raw.map((c) => c.split(';')[0]).join('; ');
}

async function main() {
  let cookie = '';

  const loginRes = await fetch(`${BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!loginRes.ok) {
    throw new Error(`login failed: ${loginRes.status} ${await loginRes.text()}`);
  }
  cookie = parseSetCookie(loginRes);

  const productRes = await fetch(`${BASE}/api/v1/gaming/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      name: `Smoke slot ${Date.now()}`,
      platform: 'pgsharp',
      costPrice: 10,
      salePrice: 25,
    }),
  });
  if (!productRes.ok) {
    throw new Error(
      `create product failed: ${productRes.status} ${await productRes.text()}`,
    );
  }
  const product = await productRes.json();

  const accountId = `smoke-${Date.now()}`;
  const accountRes = await fetch(`${BASE}/api/v1/gaming/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      accountId,
      pgsharpKey: 'SMOKE-KEY',
      email: `${accountId}@example.com`,
      password: 'GmailSecret1!',
      maxDevices: 3,
      accountStartDate: new Date().toISOString(),
      accountEndDate: new Date(Date.now() + 30 * 864e5).toISOString(),
      costPrice: 30,
      platform: 'pgsharp',
    }),
  });
  if (!accountRes.ok) {
    throw new Error(
      `create account failed: ${accountRes.status} ${await accountRes.text()}`,
    );
  }
  const account = await accountRes.json();
  if (account.password) {
    throw new Error('password leaked in account response');
  }
  if (account.devices?.length !== 3) {
    throw new Error(`expected 3 devices, got ${account.devices?.length}`);
  }

  const deviceId = account.devices[0].id;
  const assignRes = await fetch(
    `${BASE}/api/v1/gaming/devices/${deviceId}/assign`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        customerName: 'Smoke Cliente',
        customerWhatsapp: `+5917${String(Date.now()).slice(-8)}`,
        pricePaid: 25,
        productId: product.id,
      }),
    },
  );
  if (!assignRes.ok) {
    throw new Error(
      `assign failed: ${assignRes.status} ${await assignRes.text()}`,
    );
  }
  const assigned = await assignRes.json();
  if (!assigned.saleId) throw new Error('missing saleId');

  const metricsRes = await fetch(`${BASE}/api/v1/gaming/metrics`, {
    headers: { Cookie: cookie },
  });
  if (!metricsRes.ok) {
    throw new Error(`metrics failed: ${metricsRes.status}`);
  }

  console.log('smoke-gaming OK', {
    accountId: account.id,
    saleId: assigned.saleId,
    availableSlots: (await metricsRes.json()).availableSlots,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
