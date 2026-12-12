import type {
  ActivityLog,
  BugTargetType,
  PayloadId,
  PaymentMethodId,
  PaymentReceipt,
  RoleId,
  RolePackage,
  UserAccount,
  VpnNode,
} from '../types';

export const WHATSAPP_CHANNEL_URL =
  'https://whatsapp.com/channel/0029VbA6nfo7dmegTlzs6q0N';

export const USER_REMIX_AUDIO_SRC =
  '/assets/aistudio/vidssave.com_DJ_BUKAN_SUPERSTAR_PROJECT_POP_BREAKBEAT_REMIX_128KBPS_9f2bbc19.mp3';

function makeAvatarSvg(bg: string, hair: string, visor: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${bg}"/><circle cx="48" cy="48" r="44" fill="${bg}" stroke="${accent}" stroke-width="3"/><path d="M24 88C27 70 36 64 48 64C60 64 69 70 72 88H24Z" fill="#0f0a1e"/><path d="M32 45C32 34 39 27 48 27C57 27 64 34 64 45C64 56 57 63 48 63C39 63 32 56 32 45Z" fill="#fde7dc"/><rect x="30" y="38" width="36" height="10" rx="5" fill="${visor}"/><ellipse cx="41" cy="43" rx="3" ry="1.8" fill="${accent}"/><ellipse cx="55" cy="43" rx="3" ry="1.8" fill="${accent}"/><path d="M25 38L20 27L30 29L29 17L39 23L46 11L53 23L65 15L64 28L76 26L71 38C65 30 57 26 48 26C39 26 31 30 25 38Z" fill="${hair}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const AVATAR_PRESETS: Array<{ id: string; label: string; url: string }> = [
  { id: 'gojo-owner', label: 'Gojo X Classic', url: '/assets/gojo-avatar.png' },
  {
    id: 'gojo-violet',
    label: 'Hollow Violet',
    url: makeAvatarSvg('#2e1065', '#f8fafc', '#090612', '#c084fc'),
  },
  {
    id: 'six-eyes-cyan',
    label: 'Six Eyes Cyan',
    url: makeAvatarSvg('#083344', '#e0f2fe', '#020617', '#38bdf8'),
  },
  {
    id: 'crimson-red',
    label: 'Reversal Red',
    url: makeAvatarSvg('#4c0519', '#ffe4e6', '#1c040b', '#fb7185'),
  },
  {
    id: 'emerald-domain',
    label: 'Emerald Guard',
    url: makeAvatarSvg('#064e3b', '#ecfdf5', '#022c22', '#34d399'),
  },
  {
    id: 'gold-monarch',
    label: 'Gold Monarch',
    url: makeAvatarSvg('#451a03', '#fef3c7', '#1c0f02', '#fbbf24'),
  },
  {
    id: 'indigo-limitless',
    label: 'Limitless Indigo',
    url: makeAvatarSvg('#1e1b4b', '#e0e7ff', '#09071a', '#818cf8'),
  },
  {
    id: 'rose-shibuya',
    label: 'Shibuya Rose',
    url: makeAvatarSvg('#500724', '#fce7f3', '#1f0310', '#f472b6'),
  },
  {
    id: 'teal-infinite',
    label: 'Infinite Teal',
    url: makeAvatarSvg('#134e4a', '#ccfbf1', '#042f2e', '#2dd4bf'),
  },
];

export function getDefaultAvatarForUser(username: string, role: RoleId): string {
  const clean = username.trim().toLowerCase();
  if (clean === 'jacob') {
    return '/assets/gojo-avatar.png';
  }
  const pool = AVATAR_PRESETS.slice(1);
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const roleOffset: Record<RoleId, number> = {
    biasa: 0,
    veteran: 1,
    pollos: 2,
    admin: 3,
    mc: 4,
    owner: 0,
  };
  const idx = (hash + roleOffset[role]) % pool.length;
  return pool[idx]?.url ?? '/assets/gojo-avatar.png';
}

export const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  name: string;
  accountNumber: string;
  accountHolder: string;
  note: string;
}> = [
  {
    id: 'dana',
    name: 'DANA',
    accountNumber: '0812-0000-0344',
    accountHolder: 'Jacob Official',
    note: 'Transfer saldo DANA sesuai nominal paket role.',
  },
  {
    id: 'gopay',
    name: 'GoPay',
    accountNumber: '0812-0000-0344',
    accountHolder: 'Jacob Official',
    note: 'Kirim GoPay ke nomor resmi di atas lalu masukkan nominal.',
  },
  {
    id: 'ovo',
    name: 'OVO',
    accountNumber: '0812-0000-0344',
    accountHolder: 'Jacob Official',
    note: 'Transfer instan OVO langsung masuk ke kas Jacob.',
  },
  {
    id: 'qris',
    name: 'QRIS',
    accountNumber: 'NMID: ID1020260344GOJOX',
    accountHolder: 'GOJO X · JACOB',
    note: 'Scan QRIS semua e-wallet & bank lalu konfirmasi nominal transfer.',
  },
];

export const ROLE_PACKAGES: RolePackage[] = [
  {
    id: 'biasa',
    name: 'Biasa',
    priceAmount: 15000,
    priceLabel: 'Rp 15.000',
    badgeColor: 'text-slate-200 border-slate-400/40 bg-slate-500/20',
    perks: ['Akses Bug Tool Dasar', 'Group Chat & Status', 'Al-Qur’an & Mini Game'],
  },
  {
    id: 'veteran',
    name: 'Veteran',
    priceAmount: 35000,
    priceLabel: 'Rp 35.000',
    badgeColor: 'text-sky-200 border-sky-400/40 bg-sky-500/20',
    perks: ['Semua Payload Bug', 'VPN Multi-Node', 'Tracking Prefix Lengkap'],
  },
  {
    id: 'pollos',
    name: 'Pollos',
    priceAmount: 55000,
    priceLabel: 'Rp 55.000',
    badgeColor: 'text-amber-200 border-amber-400/40 bg-amber-500/20',
    perks: ['Prioritas Sender', 'Bug Saluran & Komunitas', 'Paket Lagu Breakbeat'],
  },
  {
    id: 'admin',
    name: 'Admin',
    priceAmount: 85000,
    priceLabel: 'Rp 85.000',
    badgeColor: 'text-emerald-200 border-emerald-400/40 bg-emerald-500/20',
    perks: ['RAT Remote HP', 'Buka Banned WA & Ban Tool', 'Moderasi Group Chat'],
  },
  {
    id: 'mc',
    name: 'MC',
    priceAmount: 120000,
    priceLabel: 'Rp 120.000',
    badgeColor: 'text-fuchsia-200 border-fuchsia-400/40 bg-fuchsia-500/20',
    perks: ['Full Gojo 2D AI Access', 'Custom Liquid Theme', 'Nonton Bareng & Movie'],
  },
  {
    id: 'owner',
    name: 'Owner',
    priceAmount: 250000,
    priceLabel: 'Rp 250.000',
    badgeColor: 'text-violet-100 border-violet-400/60 bg-violet-600/35',
    perks: ['Akses Penuh Tanpa Batas', 'Badge Owner Eksklusif', 'Kendali Penuh Gojo X'],
  },
];

export const OWNER_CREDENTIALS = {
  username: 'Jacob',
  password: '344',
} as const;

export function verifyRolePayment(
  roleId: RoleId,
  method: PaymentMethodId,
  rawAmount: string,
  senderName: string
): { ok: boolean; receipt?: PaymentReceipt; error?: string } {
  const pkg = ROLE_PACKAGES.find((r) => r.id === roleId);
  if (!pkg) {
    return { ok: false, error: 'Paket role tidak ditemukan.' };
  }
  const cleanDigits = rawAmount.replace(/[^\d]/g, '');
  const numericAmount = Number(cleanDigits);
  if (!cleanDigits || Number.isNaN(numericAmount) || numericAmount <= 0) {
    return { ok: false, error: 'Masukkan nominal transfer yang valid.' };
  }
  if (numericAmount < pkg.priceAmount) {
    return {
      ok: false,
      error: `Nominal kurang! Paket ${pkg.name} membutuhkan transfer minimal ${pkg.priceLabel}.`,
    };
  }
  const cleanSender = senderName.trim() || 'Pengirim E-Wallet';
  return {
    ok: true,
    receipt: {
      id: `TRX-${Date.now().toString().slice(-6)}`,
      method,
      roleId,
      amountPaid: numericAmount,
      senderName: cleanSender,
      paidAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    },
  };
}

export function authenticateUser(
  usernameInput: string,
  passwordInput: string,
  registeredAccounts: UserAccount[]
): { ok: boolean; account?: UserAccount; error?: string } {
  const username = usernameInput.trim();
  const password = passwordInput.trim();

  if (!username || !password) {
    return { ok: false, error: 'Username dan password wajib diisi.' };
  }

  if (
    username === OWNER_CREDENTIALS.username &&
    password === OWNER_CREDENTIALS.password
  ) {
    return {
      ok: true,
      account: {
        username: 'Jacob',
        password: '344',
        role: 'owner',
        purchasedAt: 'Owner Official',
        avatarUrl: '/assets/gojo-avatar.png',
      },
    };
  }

  const found = registeredAccounts.find(
    (acc) => acc.username.toLowerCase() === username.toLowerCase() && acc.password === password
  );
  if (!found) {
    return {
      ok: false,
      error: 'Username atau password salah. Pastikan kamu sudah beli role & daftar dulu.',
    };
  }

  return {
    ok: true,
    account: {
      ...found,
      avatarUrl: found.avatarUrl || getDefaultAvatarForUser(found.username, found.role),
    },
  };
}

export function getRoleDisplayLabel(role: RoleId): string {
  const pkg = ROLE_PACKAGES.find((r) => r.id === role);
  return pkg ? pkg.name.toUpperCase() : 'BIASA';
}

export interface TargetValidationResult {
  valid: boolean;
  normalized: string;
  masked: string;
  error?: string;
}

export interface PayloadSpec {
  id: PayloadId;
  category: 'Crash & Layar' | 'Media & Chat' | 'Akun & Sesi';
  label: string;
  shortDesc: string;
  durationSec: number;
  simulatedFps: number;
  simulatedRamMb: number;
  stages: string[];
}

export interface PhoneAnalysisResult {
  valid: boolean;
  normalized: string;
  country: string;
  countryCode: string;
  carrier: string;
  networkType: string;
  regionHint: string;
  timezone: string;
  error?: string;
}

export const PAYLOAD_CATALOG: Record<PayloadId, PayloadSpec> = {
  'force-close': {
    id: 'force-close',
    category: 'Crash & Layar',
    label: 'Force Close',
    shortDesc: 'Memicu dialog crash & restart aktivitas aplikasi pada target.',
    durationSec: 5,
    simulatedFps: 14,
    simulatedRamMb: 480,
    stages: [
      'Memverifikasi sesi Sender aktif...',
      'Mengirim payload exception ke target...',
      'Memicu layar Force Close pada perangkat...',
      'Proses selesai & sesi aman dipulihkan.',
    ],
  },
  'freeze-blank': {
    id: 'freeze-blank',
    category: 'Crash & Layar',
    label: 'Freeze / Blank Screen',
    shortDesc: 'Mengunci frame 0 FPS hingga layar target menjadi blank screen.',
    durationSec: 6,
    simulatedFps: 0,
    simulatedRamMb: 720,
    stages: [
      'Menahan render frame queue pada target...',
      'Mengaktifkan efek Freeze & Blank Screen...',
      'Memantau lock watchdog layar target...',
      'Melepas lock & memulihkan tampilan normal.',
    ],
  },
  'pending-media': {
    id: 'pending-media',
    category: 'Media & Chat',
    label: 'Pending Media',
    shortDesc: 'Membuat antrean media tertunda terus-menerus pada chat target.',
    durationSec: 5,
    simulatedFps: 28,
    simulatedRamMb: 390,
    stages: [
      'Menyiapkan paket media terenkripsi...',
      'Mengaktifkan status Pending Media (jam pasir)...',
      'Menguji timeout buffer transfer...',
      'Antrean media selesai diproses.',
    ],
  },
  'failed-download': {
    id: 'failed-download',
    category: 'Media & Chat',
    label: 'Failed to Download',
    shortDesc: 'Memicu kegagalan unduhan media dengan status Coba Lagi.',
    durationSec: 5,
    simulatedFps: 30,
    simulatedRamMb: 360,
    stages: [
      'Mengirim header paket media...',
      'Memicu status Failed to Download pada pratinjau...',
      'Mengunci respons unduhan target...',
      'Eksekusi modul selesai.',
    ],
  },
  'temp-ban': {
    id: 'temp-ban',
    category: 'Akun & Sesi',
    label: 'Akun Diblokir Sementara',
    shortDesc: 'Memunculkan layar peringatan Akun Diblokir Sementara dengan timer.',
    durationSec: 6,
    simulatedFps: 45,
    simulatedRamMb: 340,
    stages: [
      'Mengevaluasi batas rate pada target...',
      'Menampilkan status Akun Diblokir Sementara...',
      'Mengaktifkan countdown timer pemulihan...',
      'Sesi selesai dijalankan.',
    ],
  },
  'session-expired': {
    id: 'session-expired',
    category: 'Akun & Sesi',
    label: 'Session Expired',
    shortDesc: 'Mencabut token sesi & memicu layar login ulang pada target.',
    durationSec: 5,
    simulatedFps: 50,
    simulatedRamMb: 310,
    stages: [
      'Mencabut token sesi sementara...',
      'Memicu dialog Session Expired...',
      'Memverifikasi layar login ulang...',
      'Token sesi selesai diperbarui.',
    ],
  },
};

export const VPN_NODES: VpnNode[] = [
  {
    id: 'tokyo-jjk',
    city: 'Tokyo',
    country: 'Japan',
    code: 'JP',
    baseLatencyMs: 24,
    loadPercent: 31,
    virtualIp: '10.88.140.22',
  },
  {
    id: 'sg-nexus',
    city: 'Singapore',
    country: 'Singapore',
    code: 'SG',
    baseLatencyMs: 12,
    loadPercent: 39,
    virtualIp: '10.88.204.19',
  },
  {
    id: 'fra-void',
    city: 'Frankfurt',
    country: 'Germany',
    code: 'DE',
    baseLatencyMs: 108,
    loadPercent: 25,
    virtualIp: '10.88.78.91',
  },
  {
    id: 'nyc-prism',
    city: 'New York',
    country: 'United States',
    code: 'US',
    baseLatencyMs: 142,
    loadPercent: 48,
    virtualIp: '10.88.33.105',
  },
];

export function maskPhoneNumber(normalized: string): string {
  if (normalized.length <= 7) {
    return normalized;
  }
  const head = normalized.slice(0, 6);
  const tail = normalized.slice(-3);
  return `${head}••••${tail}`;
}

export function validateTargetNumber(rawInput: string): TargetValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      masked: '',
      error: 'Masukkan nomor target terlebih dahulu (contoh: +6281234567890).',
    };
  }

  const cleaned = trimmed.replace(/[\s\-().]/g, '');
  if (!/^\+?\d+$/.test(cleaned)) {
    return {
      valid: false,
      normalized: '',
      masked: '',
      error: 'Nomor hanya boleh berisi angka dan awalan +.',
    };
  }

  let normalized = cleaned;
  if (normalized.startsWith('08')) {
    normalized = `+62${normalized.slice(1)}`;
  } else if (normalized.startsWith('62')) {
    normalized = `+${normalized}`;
  } else if (!normalized.startsWith('+')) {
    normalized = `+${normalized}`;
  }

  const digitsOnly = normalized.slice(1);
  if (digitsOnly.length < 9 || digitsOnly.length > 15) {
    return {
      valid: false,
      normalized,
      masked: maskPhoneNumber(normalized),
      error: 'Panjang nomor harus antara 9 hingga 15 digit.',
    };
  }

  return {
    valid: true,
    normalized,
    masked: maskPhoneNumber(normalized),
  };
}

export function validateBugTarget(
  rawInput: string,
  targetType: BugTargetType
): TargetValidationResult {
  if (targetType === 'nomor') {
    return validateTargetNumber(rawInput);
  }
  const trimmed = rawInput.trim();
  if (trimmed.length < 5) {
    const labelMap: Record<Exclude<BugTargetType, 'nomor'>, string> = {
      saluran: 'link/ID Saluran',
      komunitas: 'link/ID Komunitas',
      grup: 'link/ID Grup',
    };
    return {
      valid: false,
      normalized: '',
      masked: '',
      error: `Masukkan ${labelMap[targetType]} yang valid (minimal 5 karakter).`,
    };
  }
  const masked =
    trimmed.length > 14 ? `${trimmed.slice(0, 10)}••••${trimmed.slice(-4)}` : trimmed;
  return {
    valid: true,
    normalized: trimmed,
    masked,
  };
}

export function generateUnbanAppeal(
  normalizedPhone: string,
  banType: 'permanen' | 'spam' | 'mod'
): string {
  const reasonMap = {
    permanen:
      'Akun saya diblokir permanen secara tiba-tiba padahal hanya digunakan untuk komunikasi pribadi dan pekerjaan sehari-hari.',
    spam:
      'Sistem mendeteksi aktivitas saya sebagai spam secara tidak sengaja. Saya berkomitmen mengikuti seluruh Ketentuan Layanan resmi.',
    mod:
      'Saya telah beralih penuh ke aplikasi WhatsApp resmi dari Play Store / App Store dan menghapus aplikasi pihak ketiga.',
  };
  return (
    `Halo Tim Dukungan WhatsApp,\n\n` +
    `Saya mengajukan permohonan peninjauan ulang dan pemulihan untuk nomor ${normalizedPhone}.\n` +
    `${reasonMap[banType]}\n\n` +
    `Mohon bantuannya untuk membuka blokir akun WhatsApp saya. Terima kasih.`
  );
}

const INDONESIA_PREFIX_MAP: Array<{ prefixes: string[]; carrier: string; region: string }> = [
  {
    prefixes: ['811', '812', '813', '821', '822', '823', '851', '852', '853'],
    carrier: 'Telkomsel',
    region: 'Nasional (Jabodetabek / Jawa / Sumatera)',
  },
  {
    prefixes: ['814', '815', '816', '855', '856', '857', '858'],
    carrier: 'Indosat Ooredoo Hutchison',
    region: 'Jawa, Bali & Sumatera',
  },
  {
    prefixes: ['817', '818', '819', '859', '877', '878'],
    carrier: 'XL Axiata',
    region: 'Jabodetabek, Jawa Barat & Timur',
  },
  {
    prefixes: ['831', '832', '833', '838'],
    carrier: 'AXIS (XL Axiata)',
    region: 'Nasional (Mobile Broadband)',
  },
  {
    prefixes: ['895', '896', '897', '898', '899'],
    carrier: 'Tri (3 Indonesia)',
    region: 'Jawa, Sumatera & Kalimantan',
  },
  {
    prefixes: ['881', '882', '883', '884', '885', '886', '887', '888', '889'],
    carrier: 'Smartfren',
    region: 'Jawa, Sumatera & Sulawesi (4G LTE Only)',
  },
];

export function analyzePhoneNumber(rawInput: string): PhoneAnalysisResult {
  const validation = validateTargetNumber(rawInput);
  if (!validation.valid) {
    return {
      valid: false,
      normalized: validation.normalized,
      country: '-',
      countryCode: '-',
      carrier: '-',
      networkType: '-',
      regionHint: '-',
      timezone: '-',
      error: validation.error,
    };
  }

  const normalized = validation.normalized;
  if (normalized.startsWith('+62')) {
    const localBody = normalized.slice(3);
    const prefix3 = localBody.slice(0, 3);
    const matched = INDONESIA_PREFIX_MAP.find((entry) => entry.prefixes.includes(prefix3));
    return {
      valid: true,
      normalized,
      country: 'Indonesia',
      countryCode: '+62',
      carrier: matched ? matched.carrier : 'Operator Seluler Indonesia',
      networkType: matched?.carrier === 'Smartfren' ? '4G LTE / VoLTE' : '4G LTE / 5G Ready',
      regionHint: matched ? matched.region : 'Nasional (HLR Umum)',
      timezone: 'WIB / WITA / WIT (UTC+7..+9)',
    };
  }

  if (normalized.startsWith('+60')) {
    return {
      valid: true,
      normalized,
      country: 'Malaysia',
      countryCode: '+60',
      carrier: 'Maxis / CelcomDigi / U Mobile',
      networkType: '4G LTE / 5G',
      regionHint: 'Semenanjung Malaysia & Sabah/Sarawak',
      timezone: 'MYT (UTC+8)',
    };
  }

  if (normalized.startsWith('+65')) {
    return {
      valid: true,
      normalized,
      country: 'Singapura',
      countryCode: '+65',
      carrier: 'Singtel / StarHub / M1',
      networkType: '5G Standalone / LTE',
      regionHint: 'Singapore Island',
      timezone: 'SGT (UTC+8)',
    };
  }

  if (normalized.startsWith('+81')) {
    return {
      valid: true,
      normalized,
      country: 'Jepang',
      countryCode: '+81',
      carrier: 'NTT Docomo / au / SoftBank',
      networkType: '5G / LTE',
      regionHint: 'Tokyo / Kansai Metro',
      timezone: 'JST (UTC+9)',
    };
  }

  if (normalized.startsWith('+1')) {
    return {
      valid: true,
      normalized,
      country: 'Amerika Serikat / Kanada',
      countryCode: '+1',
      carrier: 'NANP Carrier Block',
      networkType: '5G / LTE',
      regionHint: 'North America Numbering Plan',
      timezone: 'UTC-5 .. UTC-8',
    };
  }

  return {
    valid: true,
    normalized,
    country: 'Internasional',
    countryCode: normalized.slice(0, 3),
    carrier: 'Global GSM / Roaming Prefix',
    networkType: 'GSM / LTE',
    regionHint: 'Zona Telekomunikasi Global',
    timezone: 'UTC',
  };
}

export function encodePayloadText(
  text: string,
  mode: 'base64' | 'hex' | 'reverse' | 'url'
): string {
  if (!text) return '';
  switch (mode) {
    case 'base64': {
      const bytes = new TextEncoder().encode(text);
      let binary = '';
      for (const b of bytes) {
        binary += String.fromCharCode(b);
      }
      return btoa(binary);
    }
    case 'hex': {
      const bytes = new TextEncoder().encode(text);
      return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(' ');
    }
    case 'reverse':
      return Array.from(text).reverse().join('');
    case 'url':
      return encodeURIComponent(text);
  }
}

export function summarizeLogs(logs: ActivityLog[]): {
  totalRuns: number;
  bugRuns: number;
  lookupRuns: number;
} {
  return {
    totalRuns: logs.length,
    bugRuns: logs.filter((l) => l.tool === 'bug' || l.tool === 'banned' || l.tool === 'unban').length,
    lookupRuns: logs.filter((l) => l.tool === 'tracking').length,
  };
}

export function formatGroupWelcomeMessage(username: string): string {
  const clean = username.trim() || 'Member';
  return `Welcome to GOJO BUG ${clean}`;
}

export const RAT_ROAST_LINES = [
  'HAHAHA KODE SALAH! OTAKNYA LAGI LAG APA GIMANA SIH?!',
  'ADUH KASIAN BANGET, KODE SENDIRI AJA LUPA! HP LU MASIH KE-LOCK NIH!',
  'SKILL ISSUE PARAH! COBA BACA KODE YANG BENER SEBELUM LAYARNYA MAKIN GLITCH!',
  'WKWKWK SALAH LAGI! TENGKORAK AJA KETAWAK LIAT KELAKUAN LO!',
  'MAU LEPASIN RAT TAPI KODE NGASAL? MIMPI DULU SANA BOS!',
] as const;

export function getRatRoastMessage(wrongAttempts: number): string {
  const idx = Math.max(0, wrongAttempts - 1) % RAT_ROAST_LINES.length;
  return RAT_ROAST_LINES[idx];
}

export function verifyRatUnlockCode(
  expectedCode: string,
  enteredCode: string
): { unlocked: boolean; message: string } {
  const expected = expectedCode.trim();
  const entered = enteredCode.trim();
  if (!expected) {
    return { unlocked: false, message: 'Setel kode kunci terlebih dahulu.' };
  }
  if (!entered) {
    return { unlocked: false, message: 'Masukin kodenya dulu woy, jangan dikosongin!' };
  }
  if (entered === expected) {
    return {
      unlocked: true,
      message: 'KODE BENAR! RAT berhasil dilepas & sistem HP kembali aman.',
    };
  }
  return {
    unlocked: false,
    message: 'KODE SALAH!',
  };
}
