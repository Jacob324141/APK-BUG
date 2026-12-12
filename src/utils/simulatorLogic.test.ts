import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePhoneNumber,
  authenticateUser,
  encodePayloadText,
  formatGroupWelcomeMessage,
  generateUnbanAppeal,
  getDefaultAvatarForUser,
  getRatRoastMessage,
  maskPhoneNumber,
  PAYLOAD_CATALOG,
  ROLE_PACKAGES,
  validateBugTarget,
  validateTargetNumber,
  verifyRatUnlockCode,
  verifyRolePayment,
} from './simulatorLogic';

test('authenticateUser verifies Jacob/344 as Owner and assigns distinct avatars', () => {
  const owner = authenticateUser('Jacob', '344', []);
  assert.equal(owner.ok, true);
  assert.equal(owner.account?.role, 'owner');
  assert.equal(owner.account?.avatarUrl, '/assets/gojo-avatar.png');

  const bad = authenticateUser('Jacob', 'wrong', []);
  assert.equal(bad.ok, false);

  const buyerAvatar = getDefaultAvatarForUser('gojoUser', 'veteran');
  const anotherAvatar = getDefaultAvatarForUser('kento88', 'admin');
  assert.ok(buyerAvatar.startsWith('data:image/svg+xml'));
  assert.notEqual(buyerAvatar, '/assets/gojo-avatar.png');
  assert.notEqual(buyerAvatar, anotherAvatar);

  const buyer = authenticateUser('gojoUser', 'pass123', [
    {
      username: 'gojoUser',
      password: 'pass123',
      role: 'veteran',
      purchasedAt: '2026-12-12',
      avatarUrl: buyerAvatar,
    },
  ]);
  assert.equal(buyer.ok, true);
  assert.equal(buyer.account?.role, 'veteran');
  assert.equal(buyer.account?.avatarUrl, buyerAvatar);
});

test('verifyRolePayment checks transfer amount against role price for DANA/GoPay/OVO/QRIS', () => {
  const underpaid = verifyRolePayment('veteran', 'dana', '10000', 'Budi');
  assert.equal(underpaid.ok, false);

  const exact = verifyRolePayment('veteran', 'qris', '35000', 'Budi');
  assert.equal(exact.ok, true);
  assert.equal(exact.receipt?.amountPaid, 35000);
  assert.equal(exact.receipt?.method, 'qris');
});

test('ROLE_PACKAGES and PAYLOAD_CATALOG contain all required roles and payloads without Simulation text', () => {
  const roleIds = ROLE_PACKAGES.map((r) => r.id);
  assert.deepEqual(roleIds, ['biasa', 'veteran', 'pollos', 'admin', 'mc', 'owner']);

  const payloadIds = Object.keys(PAYLOAD_CATALOG);
  assert.deepEqual(payloadIds, [
    'force-close',
    'freeze-blank',
    'pending-media',
    'failed-download',
    'temp-ban',
    'session-expired',
  ]);

  for (const spec of Object.values(PAYLOAD_CATALOG)) {
    assert.equal(/simul/i.test(spec.label + spec.shortDesc), false);
  }
});

test('validateBugTarget and generateUnbanAppeal work cleanly', () => {
  assert.equal(validateBugTarget('081234567890', 'nomor').valid, true);
  assert.equal(validateBugTarget('https://whatsapp.com/channel/abc123', 'saluran').valid, true);
  assert.equal(validateBugTarget('abc', 'grup').valid, false);

  const appeal = generateUnbanAppeal('+6281234567890', 'permanen');
  assert.ok(appeal.includes('+6281234567890'));
});

test('validateTargetNumber and analyzePhoneNumber work deterministically', () => {
  const intl = validateTargetNumber('+62 857 1122 3344');
  assert.equal(intl.valid, true);
  assert.equal(maskPhoneNumber(intl.normalized), '+62857••••344');

  const tsel = analyzePhoneNumber('081234567890');
  assert.equal(tsel.carrier, 'Telkomsel');
  assert.equal(encodePayloadText('Gojo', 'base64'), 'R29qbw==');
});

test('formatGroupWelcomeMessage and self-test RAT code verification work properly', () => {
  assert.equal(formatGroupWelcomeMessage('Budi'), 'Welcome to GOJO BUG Budi');
  assert.equal(formatGroupWelcomeMessage('  Jacob  '), 'Welcome to GOJO BUG Jacob');

  assert.equal(verifyRatUnlockCode('GOJO344', 'WRONG').unlocked, false);
  const unlockedRes = verifyRatUnlockCode('GOJO344', 'GOJO344');
  assert.equal(unlockedRes.unlocked, true);
  assert.equal(/simul/i.test(unlockedRes.message), false);
  assert.ok(getRatRoastMessage(1).length > 10);
  assert.notEqual(getRatRoastMessage(1), getRatRoastMessage(2));
});
