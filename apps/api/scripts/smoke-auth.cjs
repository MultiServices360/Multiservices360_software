/**
 * Local auth smoke (dev only). Prints status codes, never prints tokens.
 * Usage:
 *   SMOKE_STAFF_ID=... SMOKE_USER=... SMOKE_EMAIL=... node scripts/smoke-auth.cjs
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { PrismaClient, DatabaseFactory } = require('@ms360/database');

const STAFF_ID = process.env.SMOKE_STAFF_ID;
const USER = process.env.SMOKE_USER;
const EMAIL = process.env.SMOKE_EMAIL;
const PASS = process.env.SMOKE_PASS || 'SmokeTest1!';
const NEW_PASS = process.env.SMOKE_NEW_PASS || 'SmokeTest2!';
const base = process.env.SMOKE_API_BASE || 'http://localhost:3000/api/v1';

if (!STAFF_ID || !USER || !EMAIL) {
  console.error('Set SMOKE_STAFF_ID, SMOKE_USER, SMOKE_EMAIL');
  process.exit(1);
}

const prisma = new PrismaClient(
  DatabaseFactory.getConfig({
    connectionString: process.env.DATABASE_URL,
    isProduction: false,
    providers: 'postgresql',
    ssl: process.env.DATABASE_SSL === 'true',
  }),
);

function cookieHeaderFromResponse(res) {
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

async function main() {
  const rows = await prisma.mailOutbox.findMany({
    where: { type: 'VERIFICATION' },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  const row = rows.find(
    (r) => r.payload?.userId === STAFF_ID || r.payload?.to === EMAIL,
  );
  if (!row) throw new Error('No verification outbox row');
  console.log('OUTBOX_STATUS=' + row.status);

  const html = String(row.payload?.html || '');
  const m = html.match(/verify-email\?token=([^"'&\s]+)/);
  if (!m) throw new Error('Token not found in HTML');
  const token = decodeURIComponent(m[1]);

  let res = await fetch(base + '/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password: PASS }),
  });
  console.log('VERIFY=' + res.status);

  res = await fetch(base + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const cookies = cookieHeaderFromResponse(res);
  console.log('LOGIN=' + res.status + ' cookies=' + (cookies ? 'yes' : 'no'));

  res = await fetch(base + '/auth/me', { headers: { Cookie: cookies } });
  const me = await res.json().catch(() => ({}));
  console.log('ME=' + res.status + ' verified=' + me?.user?.isEmailVerified);

  res = await fetch(base + '/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookies },
    body: JSON.stringify({ currentPassword: PASS, newPassword: NEW_PASS }),
  });
  console.log('CHANGE_PASSWORD=' + res.status);

  res = await fetch(base + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: NEW_PASS }),
  });
  console.log('LOGIN_NEW=' + res.status);

  res = await fetch(base + '/auth/request-password-reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL }),
  });
  console.log('REQUEST_RESET=' + res.status);

  console.log('SMOKE_DONE');
}

main()
  .catch((e) => {
    console.error('SMOKE_FAIL', e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
