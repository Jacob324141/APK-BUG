import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  ImagePlus,
  KeyRound,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {
  authenticateUser,
  getDefaultAvatarForUser,
  PAYMENT_METHODS,
  ROLE_PACKAGES,
  verifyRolePayment,
} from '../utils/simulatorLogic';
import type {
  PaymentMethodId,
  PaymentReceipt,
  RoleId,
  RolePackage,
  UserAccount,
} from '../types';

interface LoginScreenProps {
  registeredAccounts: UserAccount[];
  merchantBalance: number;
  onPaymentConfirmed: (receipt: PaymentReceipt) => void;
  onLoginSuccess: (account: UserAccount) => void;
  onRegisterAccount: (account: UserAccount) => void;
}

export function LoginScreen({
  registeredAccounts,
  merchantBalance,
  onPaymentConfirmed,
  onLoginSuccess,
  onRegisterAccount,
}: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Registration & e-wallet payment state
  const [selectedRole, setSelectedRole] = useState<RolePackage>(ROLE_PACKAGES[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('dana');
  const [transferNominal, setTransferNominal] = useState(String(ROLE_PACKAGES[0].priceAmount));
  const [senderWalletName, setSenderWalletName] = useState('');
  const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [purchasedRole, setPurchasedRole] = useState<RoleId | null>(null);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [customAvatar, setCustomAvatar] = useState<string | undefined>(undefined);
  const [regError, setRegError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeWallet =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) ?? PAYMENT_METHODS[0];

  const handleSelectRole = (pkg: RolePackage) => {
    setSelectedRole(pkg);
    setTransferNominal(String(pkg.priceAmount));
    setPaymentError(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authenticateUser(username, password, registeredAccounts);
    if (!res.ok || !res.account) {
      setError(res.error ?? 'Gagal masuk.');
      return;
    }
    setError(null);
    onLoginSuccess(res.account);
  };

  const handleConfirmPayment = () => {
    const check = verifyRolePayment(
      selectedRole.id,
      paymentMethod,
      transferNominal,
      senderWalletName
    );
    if (!check.ok || !check.receipt) {
      setPaymentError(check.error ?? 'Pembayaran gagal diverifikasi.');
      return;
    }
    setPaymentError(null);
    setPaymentReceipt(check.receipt);
    setPurchasedRole(selectedRole.id);
    onPaymentConfirmed(check.receipt);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purchasedRole || !paymentReceipt) {
      setRegError('Selesaikan transfer DANA/GoPay/OVO/QRIS terlebih dahulu agar akses terbuka.');
      return;
    }
    const cleanUser = regUsername.trim();
    const cleanPass = regPassword.trim();
    if (cleanUser.length < 3) {
      setRegError('Username minimal 3 karakter.');
      return;
    }
    if (cleanPass.length < 3) {
      setRegError('Password minimal 3 karakter.');
      return;
    }
    if (
      cleanUser.toLowerCase() === 'jacob' ||
      registeredAccounts.some((a) => a.username.toLowerCase() === cleanUser.toLowerCase())
    ) {
      setRegError('Username sudah digunakan. Pilih username lain.');
      return;
    }

    const avatarUrl = customAvatar || getDefaultAvatarForUser(cleanUser, purchasedRole);
    const newAccount: UserAccount = {
      username: cleanUser,
      password: cleanPass,
      role: purchasedRole,
      purchasedAt: new Date().toLocaleDateString('id-ID'),
      avatarUrl,
      paidAmount: paymentReceipt.amountPaid,
      paymentMethod: paymentReceipt.method,
    };
    onRegisterAccount(newAccount);
    onLoginSuccess(newAccount);
  };

  const previewAvatar =
    customAvatar ||
    getDefaultAvatarForUser(regUsername || 'user-preview', purchasedRole ?? selectedRole.id);

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4"
      data-testid="login-screen"
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/assets/gojo-hero.png"
        onLoadedMetadata={(e) => {
          if (e.currentTarget.currentTime < 1.5) e.currentTarget.currentTime = 1.5;
        }}
        className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale contrast-125"
      >
        <source
          src="/assets/aistudio/vidssave.com_Gojo_Vs_Sukuna_Manga_Twixtor_Clips__4k__Jujutsu_Kaisen___720P_22c785a1.mp4"
          type="video/mp4"
        />
      </video>
      <div
        className="comic-panel-bg absolute inset-0 bg-gradient-to-br from-black/90 via-zinc-900/75 to-black/95"
        aria-hidden="true"
      />

      <div className="liquid-glass gojo-purple-aura animate-fade-slide-up relative z-10 w-full max-w-2xl rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/gojo-avatar.png"
              alt="Logo Gojo X"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-2xl border-2 border-[var(--accent-primary)] object-cover shadow-lg shadow-violet-900/50"
            />
            <div>
              <h1 className="font-display flex items-center gap-1.5 text-2xl font-extrabold tracking-tight text-white">
                <span>GOJO X</span>
                <ShieldCheck className="h-5 w-5 text-[var(--accent-bright)]" aria-hidden="true" />
              </h1>
              <p className="text-xs font-medium tracking-wider text-violet-200/80 uppercase">
                Infinite Void Domain · Powered by Jacob
              </p>
            </div>
          </div>

          <div className="flex rounded-xl border border-white/12 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition ${
                mode === 'login'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setRegError(null);
              }}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Daftar (Beli Role)
            </button>
          </div>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div className="rounded-2xl border border-violet-400/25 bg-violet-500/10 p-3.5 text-xs text-violet-100">
              <div className="flex items-center justify-between gap-2 font-semibold">
                <span className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Login Owner atau Member Terdaftar</span>
                </span>
                <span className="font-mono-num text-[11px] text-emerald-300">
                  Kas Sistem: Rp {merchantBalance.toLocaleString('id-ID')}
                </span>
              </div>
              <p className="mt-1 text-violet-200/80">
                Setiap akun memiliki foto profil berbeda dan bisa diganti kapan saja. Belum punya akun? Pilih tab <strong>Daftar (Beli Role)</strong> pakai DANA, GoPay, OVO, atau QRIS.
              </p>
            </div>

            <div>
              <label htmlFor="login-username" className="mb-1.5 block text-xs font-semibold text-slate-200">
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username (Owner: Jacob)"
                className="min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-200">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 text-sm font-bold text-white shadow-lg shadow-violet-900/50 transition hover:opacity-95"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Masuk ke Domain Gojo X</span>
            </button>
          </form>
        ) : (
          <div className="mt-5 max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            {/* Step 1: Role Selection */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  1. Pilih Paket Role
                </span>
                <span className="font-mono-num text-xs text-emerald-300">
                  Saldo Masuk Sistem: Rp {merchantBalance.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLE_PACKAGES.map((pkg) => {
                  const active = selectedRole.id === pkg.id;
                  const bought = purchasedRole === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handleSelectRole(pkg)}
                      className={`flex flex-col justify-between rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                          : 'border-white/10 bg-black/30 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-sm font-bold">{pkg.name}</span>
                        {bought && <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
                      </div>
                      <div className="font-mono-num mt-0.5 text-xs font-semibold text-[var(--accent-bright)]">
                        {pkg.priceLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Payment via DANA, GoPay, OVO, QRIS */}
            <div className="space-y-3 rounded-2xl border border-white/12 bg-black/35 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Wallet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>2. Pembayaran via DANA / GoPay / OVO / QRIS</span>
                </div>
                <span className="text-[11px] text-violet-200">
                  Paket {selectedRole.name}: {selectedRole.priceLabel}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`min-h-[38px] rounded-xl text-xs font-bold transition ${
                      paymentMethod === pm.id
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'border border-white/12 bg-black/35 text-slate-300 hover:text-white'
                    }`}
                  >
                    {pm.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-3 text-xs">
                {paymentMethod === 'qris' ? (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 text-slate-900">
                    <QrCode className="h-16 w-16" aria-hidden="true" />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 font-display text-xs font-extrabold text-emerald-300">
                    {activeWallet.name}
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-bold text-white">
                    Tujuan: {activeWallet.accountHolder} ({activeWallet.name})
                  </div>
                  <div className="font-mono-num text-emerald-300">{activeWallet.accountNumber}</div>
                  <p className="text-[11px] text-slate-400">{activeWallet.note}</p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="pay-nominal" className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Nominal Transfer Masuk (Rp)
                  </label>
                  <input
                    id="pay-nominal"
                    type="number"
                    value={transferNominal}
                    onChange={(e) => setTransferNominal(e.target.value)}
                    placeholder={String(selectedRole.priceAmount)}
                    className="font-mono-num min-h-[40px] w-full rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="pay-sender" className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Nama / Nomor E-Wallet Pengirim
                  </label>
                  <input
                    id="pay-sender"
                    type="text"
                    value={senderWalletName}
                    onChange={(e) => setSenderWalletName(e.target.value)}
                    placeholder="Contoh: Budi 0812..."
                    className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white"
                  />
                </div>
              </div>

              {paymentError && (
                <p role="alert" className="text-xs font-medium text-rose-300">
                  {paymentError}
                </p>
              )}

              <button
                type="button"
                onClick={handleConfirmPayment}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  Konfirmasi Transfer {activeWallet.name} ({selectedRole.priceLabel})
                </span>
              </button>

              {paymentReceipt && (
                <div className="rounded-xl border border-emerald-400/45 bg-emerald-500/15 p-3 text-xs text-emerald-100">
                  <div className="font-bold">
                    Uang Masuk Diterima! ({paymentReceipt.id} · {paymentReceipt.method.toUpperCase()})
                  </div>
                  <div className="mt-0.5 text-emerald-200">
                    Rp {paymentReceipt.amountPaid.toLocaleString('id-ID')} masuk ke sistem. Akses Role{' '}
                    <strong>{selectedRole.name.toUpperCase()}</strong> sekarang terbuka!
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Account Creation & Avatar */}
            <form onSubmit={handleRegisterSubmit} className="space-y-3 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
                <span className="flex items-center gap-2">
                  {purchasedRole ? (
                    <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  )}
                  <span>
                    3. Buat Akun &amp; Foto Profil{' '}
                    {purchasedRole ? `(Role: ${purchasedRole.toUpperCase()})` : '(Terkunci — Transfer Dulu)'}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 p-2.5">
                <img
                  src={previewAvatar}
                  alt="Preview Foto Profil"
                  className="h-11 w-11 rounded-full border border-[var(--accent-primary)] object-cover"
                />
                <div className="min-w-0 flex-1 text-[11px] text-slate-300">
                  Setiap login punya PP unik otomatis, atau unggah foto sendiri:
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  aria-label="Unggah foto profil pendaftaran"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={!purchasedRole}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-semibold text-white disabled:opacity-45"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pilih Foto</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Username pendaftaran"
                  disabled={!purchasedRole}
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="Username baru"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white placeholder:text-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
                <input
                  type="password"
                  aria-label="Password pendaftaran"
                  disabled={!purchasedRole}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Password baru"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white placeholder:text-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              {regError && (
                <p role="alert" className="text-xs font-medium text-rose-300">
                  {regError}
                </p>
              )}

              <button
                type="submit"
                disabled={!purchasedRole}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-sm font-bold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Daftar &amp; Masuk Sekarang</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
