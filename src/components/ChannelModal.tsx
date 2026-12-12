import { ShieldCheck, Sparkles, X } from 'lucide-react';

interface ChannelModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChannelModal({ open, onClose }: ChannelModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gojo X Channel Resmi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[var(--surface-elevated)] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/gojo-avatar.png"
              alt="Gojo X Channel"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full border border-[var(--accent-primary)] object-cover"
            />
            <div>
              <h2 className="font-display flex items-center gap-1.5 text-base font-bold text-white">
                <span>Gojo X Immortal</span>
                <ShieldCheck className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              </h2>
              <p className="text-xs text-slate-400">Powered by Jacob</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela channel"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-3.5 text-xs leading-relaxed text-slate-300">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-bright)]" aria-hidden="true" />
            <span>Catatan Rilis Gojo X Pro</span>
          </p>
          <p>
            Seluruh modul Bug Tool, Buka Banned WA, VPN Connect, Sender Message, Rat Tool (Remote), Tracking Number, dan Gojo AI aktif dan terintegrasi langsung di panel kontrol Gojo X.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-[44px] w-full rounded-xl bg-[var(--accent-primary)] text-sm font-semibold text-white"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
