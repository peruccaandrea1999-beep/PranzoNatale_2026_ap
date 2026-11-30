import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Download,
  LogOut,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { initialOf } from '../constants/menuSeed';
import type { PWAInstallState } from '../hooks/usePWAInstall';
import type { Dish } from '../types';

interface SettingsTabProps {
  user: User;
  dishes: Dish[];
  pwa: PWAInstallState;
  onSyncSeed: () => Promise<void>;
  onCopySummary: () => Promise<void>;
  onLogout: () => Promise<void>;
  onNotify: (message: string, variant?: 'info' | 'success' | 'error') => void;
}

export function SettingsTab({
  user,
  dishes,
  pwa,
  onSyncSeed,
  onCopySummary,
  onLogout,
  onNotify,
}: SettingsTabProps) {
  const [syncing, setSyncing] = useState(false);
  const [guideModal, setGuideModal] = useState<'iphone' | 'android' | null>(null);
  const [installingAndroid, setInstallingAndroid] = useState(false);

  const myLikes = dishes.filter((d) => Boolean(d.reactions?.[user.uid])).length;
  const myDishes = dishes.filter((d) => Boolean(d.bringers?.[user.uid])).length;
  const myNotes = dishes.reduce(
    (acc, d) => acc + Object.values(d.notes || {}).filter((n) => n.uid === user.uid).length,
    0
  );

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await onSyncSeed();
    } finally {
      setSyncing(false);
    }
  };

  const handleInstallAndroid = async () => {
    if (pwa.canPromptNative) {
      setInstallingAndroid(true);
      try {
        const outcome = await pwa.triggerNativeInstall();
        if (outcome === 'accepted') {
          onNotify('Installazione avviata: troverai l’app sulla schermata Home', 'success');
        } else if (outcome === 'unavailable') {
          setGuideModal('android');
        }
      } finally {
        setInstallingAndroid(false);
      }
      return;
    }
    setGuideModal('android');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="text-xs font-semibold text-[#d8b46a] mb-1.5">Account</p>
        <h1 className="text-3xl sm:text-4xl font-medium text-[#f3ecdc]">
          Profilo e impostazioni
        </h1>
      </div>

      {/* Profile card */}
      <section className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-full bg-[#d8b46a] text-[#1d1405] font-bold text-xl flex items-center justify-center overflow-hidden shrink-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profilo'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              initialOf(user.displayName || user.email)
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl font-medium text-[#f3ecdc] truncate">
              {user.displayName || 'Ospite'}
            </h2>
            <p className="text-sm text-[#98ab9f] truncate">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/15 text-sm font-medium text-[#f3ecdc] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Esci</span>
        </button>
      </section>

      {/* Install App on iPhone & Android */}
      <section className="rounded-2xl bg-[#111e18] border border-white/10 p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#d8b46a]/15 text-[#f0d79a] flex items-center justify-center shrink-0 mt-0.5">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-medium text-[#f3ecdc]">
              Installa l’app sul telefono
            </h2>
            <p className="text-sm text-[#98ab9f] mt-1 leading-relaxed">
              Aggiungi <strong className="text-[#f3ecdc] font-medium">Pranzo 6/12</strong> alla schermata Home per aprirla a schermo intero come una vera app.
            </p>
          </div>
        </div>

        {pwa.isInstalled ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-[#5fbf8a]/12 border border-[#5fbf8a]/30 px-4 py-3 text-sm font-medium text-[#8ee0b2]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>App già installata su questo dispositivo</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={installingAndroid}
              onClick={() => void handleInstallAndroid()}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                pwa.isAndroid || pwa.canPromptNative
                  ? 'bg-[#d8b46a] text-[#1d1405] hover:bg-[#f0d79a]'
                  : 'border border-[#d8b46a]/50 text-[#f0d79a] hover:bg-[#d8b46a]/12'
              }`}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {installingAndroid ? 'Apertura…' : 'Installa su Android'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGuideModal('iphone')}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                pwa.isIOS
                  ? 'bg-[#d8b46a] text-[#1d1405] hover:bg-[#f0d79a]'
                  : 'border border-[#d8b46a]/50 text-[#f0d79a] hover:bg-[#d8b46a]/12'
              }`}
            >
              <Share className="w-4 h-4 shrink-0" />
              <span>Installa su iPhone</span>
            </button>
          </div>
        )}
      </section>

      {/* Personal contribution */}
      <section className="rounded-2xl bg-[#111e18] border border-white/10 p-6">
        <h2 className="text-xl font-medium text-[#f3ecdc] mb-4">Il tuo contributo</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f0d79a] tabular-nums">{myDishes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Piatti che porti</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f3ecdc] tabular-nums">{myLikes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Voti espressi</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f3ecdc] tabular-nums">{myNotes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Note lasciate</p>
          </div>
        </div>
      </section>

      {/* Official menu sync & export */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium text-[#f3ecdc] mb-2">
              Menu ufficiale del 6 dicembre
            </h2>
            <p className="text-sm text-[#98ab9f] leading-relaxed">
              Ripristina eventuali piatti ufficiali mancanti e allinea le assegnazioni iniziali senza perdere voti o note.
            </p>
          </div>
          <button
            type="button"
            disabled={syncing}
            onClick={handleSync}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#d8b46a]/50 text-sm font-semibold text-[#f0d79a] hover:bg-[#d8b46a]/12 transition-colors cursor-pointer disabled:opacity-55"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Aggiornamento…' : 'Riallinea menu ufficiale'}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium text-[#f3ecdc] mb-2">
              Condividi sul gruppo
            </h2>
            <p className="text-sm text-[#98ab9f] leading-relaxed">
              Copia un riepilogo pulito con il menu completo, chi porta cosa e i piatti ancora scoperti pronto per WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onCopySummary()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Copia riepilogo WhatsApp</span>
          </button>
        </div>
      </section>

      {/* Guided Install Modal (iPhone / Android fallback) */}
      {guideModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideModal(null);
          }}
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#111e18] border border-white/12 p-6 shadow-2xl">
            <div className="w-10 h-1.5 rounded-full bg-white/15 mx-auto mb-4 sm:hidden" />

            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 id="install-guide-title" className="text-2xl font-medium text-[#f3ecdc]">
                {guideModal === 'iphone' ? 'Installa su iPhone' : 'Installa su Android'}
              </h3>
              <button
                type="button"
                onClick={() => setGuideModal(null)}
                aria-label="Chiudi guida"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#98ab9f] hover:text-[#f3ecdc] hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {guideModal === 'iphone' ? (
              <ol className="space-y-4 text-sm text-[#d5dfd8]">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <p className="leading-relaxed">
                    Apri questa pagina con <strong className="text-[#f3ecdc]">Safari</strong> su iPhone o iPad.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <p className="leading-relaxed">
                    Tocca il pulsante <strong className="text-[#f3ecdc] inline-flex items-center gap-1 align-middle"><Share className="w-3.5 h-3.5 text-[#f0d79a]" /> Condividi</strong> nella barra in basso.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    3
                  </span>
                  <p className="leading-relaxed">
                    Scorri il menu e seleziona <strong className="text-[#f3ecdc] inline-flex items-center gap-1 align-middle"><PlusSquare className="w-3.5 h-3.5 text-[#f0d79a]" /> Aggiungi alla schermata Home</strong>, poi conferma su <strong className="text-[#f3ecdc]">Aggiungi</strong>.
                  </p>
                </li>
              </ol>
            ) : (
              <ol className="space-y-4 text-sm text-[#d5dfd8]">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <p className="leading-relaxed">
                    Apri il sito in <strong className="text-[#f3ecdc]">Chrome</strong> (non nel browser interno di WhatsApp).
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <p className="leading-relaxed">
                    Tocca il menu <strong className="text-[#f3ecdc] inline-flex items-center gap-0.5 align-middle"><MoreVertical className="w-3.5 h-3.5 text-[#f0d79a]" /> in alto a destra</strong>.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    3
                  </span>
                  <p className="leading-relaxed">
                    Tocca <strong className="text-[#f3ecdc]">Installa app</strong> (o <strong className="text-[#f3ecdc]">Aggiungi a schermata Home</strong>) e conferma.
                  </p>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setGuideModal(null)}
              className="mt-6 w-full min-h-[46px] rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer"
            >
              Ho capito
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
