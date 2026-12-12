import { ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import { WHATSAPP_CHANNEL_URL } from '../utils/simulatorLogic';

interface ChannelOfferModalProps {
  open: boolean;
  username?: string;
  roleLabel?: string;
  onClose: () => void;
}

export function ChannelOfferModal({
  open,
  username,
  roleLabel,
  onClose,
}: ChannelOfferModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Penawaran Masuk Saluran WhatsApp Gojo X"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      data-testid="channel-offer-modal"
    >
      <div className="liquid-glass gojo-purple-aura w-full max-w-md rounded-3xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/gojo-avatar.png"
              alt="Gojo X Channel"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-2xl border border-[var(--accent-primary)] object-cover"
            />
            <div>
              <h2 className="font-display flex items-center gap-1.5 text-base font-bold text-white">
                <span>Saluran Resmi Gojo X</span>
                <ShieldCheck className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              </h2>
              <p className="text-xs text-violet-200/80">Powered by Jacob</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tawaran saluran"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-white/12 bg-black/35 p-4 text-xs leading-relaxed text-slate-200">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
            <span>
              Selamat datang{username ? `, ${username}` : ''}! {roleLabel ? `(${roleLabel})` : ''}
            </span>
          </p>
          <p>
            Gabung ke saluran WhatsApp resmi kami untuk update payload terbaru, fitur Gojo AI, dan pengumuman langsung dari Jacob.
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Masuk Saluran WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-white/15 bg-white/[0.05] px-4 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Nanti Saja
          </button>
        </div>
      </div>
    </div>
  );
}
